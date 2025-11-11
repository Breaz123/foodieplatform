import { notFound } from 'next/navigation';

import DownloadRecipePdfButton from '@/components/pdf/download-recipe-pdf-button';
import RecipeBuilder from '@/components/recipes/recipe-builder';
import { calculateNutrition } from '@/lib/nutrition/calculate';
import { getSupabaseServerComponentClient } from '@/lib/supabase/server-client';

type RecipeDetailPageProps = {
  params: {
    recipe: string;
  };
};

const mapIngredient = (ingredient: {
  id: string;
  name: string;
  kcal_per_100: number;
  protein_per_100: number;
  fat_per_100: number;
  carbs_per_100: number;
  fiber_per_100: number;
  sugar_per_100: number;
  salt_per_100: number;
}) => ({
  id: ingredient.id,
  name: ingredient.name,
  nutrition: {
    kcal_per_100: Number(ingredient.kcal_per_100),
    protein_per_100: Number(ingredient.protein_per_100),
    fat_per_100: Number(ingredient.fat_per_100),
    carbs_per_100: Number(ingredient.carbs_per_100),
    fiber_per_100: Number(ingredient.fiber_per_100),
    sugar_per_100: Number(ingredient.sugar_per_100),
    salt_per_100: Number(ingredient.salt_per_100)
  }
});

export default async function RecipeDetailPage({ params }: RecipeDetailPageProps) {
  const supabase = getSupabaseServerComponentClient();

  const recipeId = params.recipe;

  const { data: recipe, error } = await supabase
    .from('recipes')
    .select(
      `
        id,
        title,
        description,
        servings,
        status,
        created_at,
        updated_at,
        recipe_ingredients (
          id,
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
    .eq('id', recipeId)
    .single();

  if (error?.code === 'PGRST116') {
    notFound();
  }

  if (!recipe || error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-brand-foreground">Recept niet beschikbaar</h1>
          <p className="mt-2 text-sm text-rose-400">
            {error ? error.message : 'Het recept kon niet worden gevonden.'}
          </p>
        </div>
        <a
          href="/(dashboard)/recipes"
          className="inline-flex items-center rounded-md border border-slate-700 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-300 transition hover:border-brand hover:text-brand"
        >
          Terug naar recepten
        </a>
      </div>
    );
  }

  const { data: ingredientData } = await supabase
    .from('ingredients')
    .select(
      'id, name, kcal_per_100, protein_per_100, fat_per_100, carbs_per_100, fiber_per_100, sugar_per_100, salt_per_100'
    )
    .order('name');

  const availableIngredients = ingredientData?.map(mapIngredient) ?? [];

  const currentIngredients = (recipe.recipe_ingredients ?? [])
    .filter((entry) => entry.ingredient !== null)
    .map((entry) => ({
      ingredientId: entry.ingredient!.id,
      grams: Number(entry.grams)
    }));

  const nutritionSummary =
    recipe.recipe_ingredients && recipe.recipe_ingredients.length > 0
      ? calculateNutrition({
          ingredients: recipe.recipe_ingredients
            .filter((entry) => entry.ingredient !== null)
            .map((entry) => ({
              id: entry.ingredient!.id,
              name: entry.ingredient!.name,
              grams: Number(entry.grams),
              nutrition: mapIngredient(entry.ingredient!).nutrition
            })),
          servings: Number(recipe.servings)
        })
      : null;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-brand-foreground">{recipe.title}</h1>
          <p className="mt-2 text-sm text-slate-400">
            Pas ingrediënten en porties aan om de voedingswaarden precies te houden.
          </p>
        </div>
        <div className="flex gap-3">
          <DownloadRecipePdfButton
            recipeId={recipe.id}
            className="inline-flex items-center rounded-md border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-brand hover:text-brand"
          >
            PDF downloaden
          </DownloadRecipePdfButton>
          <a
            href="/(dashboard)/recipes"
            className="rounded-md border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-brand hover:text-brand"
          >
            Terug
          </a>
        </div>
      </div>

      <RecipeBuilder
        mode="update"
        availableIngredients={availableIngredients}
        initialValues={{
          id: recipe.id,
          title: recipe.title ?? '',
          description: recipe.description ?? '',
          servings: Number(recipe.servings),
          status: recipe.status as 'draft' | 'published',
          ingredients: currentIngredients
        }}
      />

      {nutritionSummary ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-lg font-semibold text-brand-foreground">Huidige voedingstotalen</h2>
          <div className="mt-4 grid gap-3 text-sm text-slate-300 md:grid-cols-3">
            <div className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
              <p className="text-xs uppercase tracking-wide text-slate-500">Calorieën</p>
              <p className="mt-2 text-xl font-semibold text-brand-foreground">
                {nutritionSummary.totals.kcal} kcal
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
              <p className="text-xs uppercase tracking-wide text-slate-500">Eiwit per portie</p>
              <p className="mt-2 text-xl font-semibold text-brand-foreground">
                {nutritionSummary.perServing.protein} g
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
              <p className="text-xs uppercase tracking-wide text-slate-500">Koolhydraten per portie</p>
              <p className="mt-2 text-xl font-semibold text-brand-foreground">
                {nutritionSummary.perServing.carbs} g
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}


