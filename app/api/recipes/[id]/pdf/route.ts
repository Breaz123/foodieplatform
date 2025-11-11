import { createHash } from 'node:crypto';

import { NextRequest, NextResponse } from 'next/server';

import { calculateNutrition } from '@/lib/nutrition/calculate';
import {
  getSupabaseRouteHandlerClient,
  getSupabaseServiceRoleClient
} from '@/lib/supabase/server-client';
import { createRecipePdfBuffer } from '@/lib/pdf/create-recipe-pdf';

type Params = {
  params: {
    id: string;
  };
};

export async function GET(request: NextRequest, { params }: Params) {
  const supabase = getSupabaseRouteHandlerClient();
  const serviceSupabase = getSupabaseServiceRoleClient();

  const { id } = params;
  const url = new URL(request.url);
  const {
    data: { session }
  } = await supabase.auth.getSession();

  const bucket = process.env.SUPABASE_BUCKET_RECIPE_PDFS;
  if (!bucket) {
    return NextResponse.json(
      { error: 'SUPABASE_BUCKET_RECIPE_PDFS is not configured' },
      { status: 500 }
    );
  }

  const watermarkText = process.env.PDF_WATERMARK_TEXT || 'Confidential';

  const { data: recipe, error } = await supabase
    .from('recipes')
    .select(
      `
        id,
        owner_id,
        title,
        description,
        status,
        slug,
        servings,
        updated_at,
        recipe_ingredients (
          grams,
          ingredient:ingredients (
            id,
            name,
            kcal_per_100,
            protein_per_100,
            fat_per_100,
            carbs_per_100,
            fiber_per_100,
            sugar_per_100,
            salt_per_100
          )
        )
      `
    )
    .eq('id', id)
    .single();

  if (error || !recipe) {
    return NextResponse.json(
      { error: error?.message ?? 'Recipe not found' },
      { status: error?.code === 'PGRST116' ? 404 : 500 }
    );
  }

  const canAccess =
    recipe.status === 'published' || (session?.user.id && session.user.id === recipe.owner_id);

  if (!canAccess) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const portions =
    recipe.recipe_ingredients
      ?.filter((entry) => entry.ingredient !== null)
      .map((entry) => ({
        id: entry.ingredient!.id,
        name: entry.ingredient!.name,
        grams: Number(entry.grams),
        nutrition: {
          kcal_per_100: Number(entry.ingredient!.kcal_per_100),
          protein_per_100: Number(entry.ingredient!.protein_per_100),
          fat_per_100: Number(entry.ingredient!.fat_per_100),
          carbs_per_100: Number(entry.ingredient!.carbs_per_100),
          fiber_per_100: Number(entry.ingredient!.fiber_per_100),
          sugar_per_100: Number(entry.ingredient!.sugar_per_100),
          salt_per_100: Number(entry.ingredient!.salt_per_100)
        }
      })) ?? [];

  const nutrition =
    portions.length > 0
      ? calculateNutrition({
          ingredients: portions,
          servings: Number(recipe.servings ?? 1)
        })
      : null;

  if (!nutrition) {
    return NextResponse.json(
      { error: 'Recipe is missing ingredients to generate nutrition data.' },
      { status: 400 }
    );
  }

  const checksumPayload = JSON.stringify({
    recipe: {
      title: recipe.title,
      description: recipe.description,
      servings: recipe.servings,
      status: recipe.status,
      updated_at: recipe.updated_at
    },
    ingredients: portions.map((portion) => ({
      id: portion.id,
      grams: portion.grams,
      nutrition: portion.nutrition
    })),
    watermarkText
  });

  const checksum = createHash('sha256').update(checksumPayload).digest('hex');
  const filePath = `${recipe.id}/${checksum}.pdf`;
  const now = new Date().toISOString();

  const { data: existingExport } = await serviceSupabase
    .from('recipe_exports')
    .select('id, pdf_url, watermark_version, checksum')
    .eq('recipe_id', recipe.id)
    .maybeSingle();

  if (
    existingExport &&
    existingExport.checksum === checksum &&
    existingExport.watermark_version === watermarkText
  ) {
    const { data: signedUrlData, error: signedError } = await serviceSupabase.storage
      .from(bucket)
      .createSignedUrl(existingExport.pdf_url, 60 * 60);

    if (signedError) {
      console.error('Failed to create signed URL for cached recipe PDF:', signedError);
    } else if (signedUrlData?.signedUrl) {
      return NextResponse.json({
        recipeId: recipe.id,
        signedUrl: signedUrlData.signedUrl,
        checksum,
        cached: true,
        requestedAt: now,
        expiresInSeconds: 3600
      });
    }
  }

  const pdfBuffer = await createRecipePdfBuffer({
    recipe: {
      title: recipe.title,
      description: recipe.description ?? null,
      servings: Number(recipe.servings),
      ingredients: portions.map((portion) => ({
        id: portion.id,
        name: portion.name,
        grams: portion.grams
      })),
      generatedAt: now
    },
    nutrition,
    watermarkText
  });

  const { error: uploadError } = await serviceSupabase.storage
    .from(bucket)
    .upload(filePath, pdfBuffer, {
      contentType: 'application/pdf',
      cacheControl: '3600',
      upsert: true
    });

  if (uploadError) {
    console.error('Failed to upload recipe PDF:', uploadError);
    return NextResponse.json({ error: 'Failed to upload recipe PDF' }, { status: 500 });
  }

  const { error: upsertError } = await serviceSupabase
    .from('recipe_exports')
    .upsert(
      {
        recipe_id: recipe.id,
        pdf_url: filePath,
        watermark_version: watermarkText,
        checksum,
        generated_at: now
      },
      { onConflict: 'recipe_id' }
    );

  if (upsertError) {
    console.error('Failed to record recipe PDF export:', upsertError);
  }

  const { data: signedUploadUrl, error: signedUploadError } = await serviceSupabase.storage
    .from(bucket)
    .createSignedUrl(filePath, 60 * 60);

  if (signedUploadError || !signedUploadUrl?.signedUrl) {
    console.error('Failed to create signed URL for recipe PDF:', signedUploadError);
    return NextResponse.json(
      { error: 'Failed to create signed URL for recipe PDF' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    recipeId: recipe.id,
    signedUrl: signedUploadUrl.signedUrl,
    checksum,
    cached: false,
    requestedAt: now,
    expiresInSeconds: 3600,
    origin: url.origin,
    requestedBy: session?.user.id ?? null
  });
}

