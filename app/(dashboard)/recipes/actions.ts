'use server';

import { revalidatePath } from 'next/cache';

import { z } from 'zod';

import { getSupabaseServerActionClient } from '@/lib/supabase/server-client';

const ingredientInputSchema = z.object({
  ingredientId: z.string().uuid({ message: 'Ingrediënt is verplicht.' }),
  grams: z.coerce.number().positive({ message: 'Gram moet groter dan nul zijn.' })
});

const baseRecipeSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(1, 'Titel is verplicht'),
  description: z.string().trim().optional(),
  servings: z.coerce.number().int().positive({ message: 'Porties moeten groter dan nul zijn.' }),
  status: z.enum(['draft', 'published']).default('draft'),
  ingredients: z
    .array(ingredientInputSchema)
    .min(1, 'Voeg ten minste één ingrediënt toe om voeding te berekenen.')
});

type RecipeInput = z.infer<typeof baseRecipeSchema>;

export type RecipeActionResult = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  id?: string;
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[\s\W-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);

const getSessionContext = async () => {
  const supabase = getSupabaseServerActionClient();
  const {
    data: { session }
  } = await supabase.auth.getSession();

  if (!session?.user) {
    return { supabase, userId: null as string | null, error: 'Authenticatie vereist.' as const };
  }

  return { supabase, userId: session.user.id, error: null as const };
};

const ensureOwnedIngredients = async (
  supabase: ReturnType<typeof getSupabaseServerActionClient>,
  userId: string,
  ingredientIds: string[]
) => {
  const { data, error } = await supabase
    .from('ingredients')
    .select('id')
    .in('id', ingredientIds)
    .eq('owner_id', userId);

  if (error) {
    return { success: false, message: error.message };
  }

  const foundIds = new Set(data?.map((item) => item.id));
  const missing = ingredientIds.filter((id) => !foundIds.has(id));

  if (missing.length > 0) {
    return { success: false, message: 'Een of meer ingrediënten zijn niet langer beschikbaar.' };
  }

  return { success: true };
};

const generateSlug = (title: string) => `${slugify(title)}-${Math.random().toString(36).slice(2, 7)}`;

export async function createRecipeAction(payload: RecipeInput): Promise<RecipeActionResult> {
  const parsed = baseRecipeSchema.safeParse(payload);

  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors,
      message: 'Corrigeer de gemarkeerde velden.'
    };
  }

  const { supabase, userId, error } = await getSessionContext();
  if (error || !userId) {
    return { success: false, message: error ?? 'Authenticatie vereist.' };
  }

  const { ingredients, ...recipeData } = parsed.data;
  const description =
    recipeData.description && recipeData.description.trim().length > 0
      ? recipeData.description.trim()
      : null;

  const ownershipCheck = await ensureOwnedIngredients(
    supabase,
    userId,
    ingredients.map((item) => item.ingredientId)
  );

  if (!ownershipCheck.success) {
    return { success: false, message: ownershipCheck.message };
  }

  const slug = generateSlug(recipeData.title);

  const { data: recipeInsert, error: recipeError } = await supabase
    .from('recipes')
    .insert({
      owner_id: userId,
      title: recipeData.title,
      description,
      servings: recipeData.servings,
      status: recipeData.status,
      slug
    })
    .select('id')
    .single();

  if (recipeError || !recipeInsert) {
    return {
      success: false,
      message: recipeError?.message ?? 'Recept kon niet worden aangemaakt.'
    };
  }

  const recipeId = recipeInsert.id;

  const recipeIngredientsPayload = ingredients.map((item) => ({
    recipe_id: recipeId,
    ingredient_id: item.ingredientId,
    grams: item.grams
  }));

  const { error: ingredientsError } = await supabase
    .from('recipe_ingredients')
    .insert(recipeIngredientsPayload);

  if (ingredientsError) {
    await supabase.from('recipes').delete().eq('id', recipeId);
    return {
      success: false,
      message: ingredientsError.message ?? 'Ingrediënten konden niet worden gekoppeld.'
    };
  }

  revalidatePath('/(dashboard)/recipes');
  revalidatePath(`/(dashboard)/recipes/${recipeId}`);

  return { success: true, id: recipeId };
}

export async function updateRecipeAction(payload: RecipeInput): Promise<RecipeActionResult> {
  const parsed = baseRecipeSchema.extend({ id: z.string().uuid() }).safeParse(payload);

  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors,
      message: 'Corrigeer de gemarkeerde velden.'
    };
  }

  const { supabase, userId, error } = await getSessionContext();
  if (error || !userId) {
    return { success: false, message: error ?? 'Authenticatie vereist.' };
  }

  const { id, ingredients, ...recipeData } = parsed.data;
  const description =
    recipeData.description && recipeData.description.trim().length > 0
      ? recipeData.description.trim()
      : null;

  const ownershipCheck = await ensureOwnedIngredients(
    supabase,
    userId,
    ingredients.map((item) => item.ingredientId)
  );

  if (!ownershipCheck.success) {
    return { success: false, message: ownershipCheck.message };
  }

  const { error: recipeUpdateError } = await supabase
    .from('recipes')
    .update({
      title: recipeData.title,
      description,
      servings: recipeData.servings,
      status: recipeData.status
    })
    .eq('id', id);

  if (recipeUpdateError) {
    return {
      success: false,
      message: recipeUpdateError.message ?? 'Recept kon niet worden bijgewerkt.'
    };
  }

  const { error: deleteExistingError } = await supabase
    .from('recipe_ingredients')
    .delete()
    .eq('recipe_id', id);

  if (deleteExistingError) {
    return {
      success: false,
      message: deleteExistingError.message ?? 'Receptingrediënten konden niet worden bijgewerkt.'
    };
  }

  if (ingredients.length > 0) {
    const { error: insertIngredientsError } = await supabase
      .from('recipe_ingredients')
      .insert(
        ingredients.map((item) => ({
          recipe_id: id,
          ingredient_id: item.ingredientId,
          grams: item.grams
        }))
      );

    if (insertIngredientsError) {
      return {
        success: false,
        message: insertIngredientsError.message ?? 'Ingrediënten konden niet worden bijgewerkt.'
      };
    }
  }

  revalidatePath('/(dashboard)/recipes');
  revalidatePath(`/(dashboard)/recipes/${id}`);

  return { success: true, id, message: 'Recept succesvol bijgewerkt.' };
}

