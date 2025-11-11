import { notFound } from 'next/navigation';

import DownloadRecipePdfButton from '@/components/pdf/download-recipe-pdf-button';
import { calculateNutrition } from '@/lib/nutrition/calculate';
import { getSupabaseServerComponentClient } from '@/lib/supabase/server-client';

type PublicRecipePageProps = {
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

export default async function PublicRecipePage({ params }: PublicRecipePageProps) {
  const supabase = getSupabaseServerComponentClient();

  const slug = params.recipe;

  const { data: recipe, error } = await supabase
    .from('recipes')
    .select(
      `
        id,
        title,
        description,
        servings,
        status,
        slug,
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
    .eq('slug', slug)
    .eq('status', 'published')
    .single();

  if (error?.code === 'PGRST116') {
    notFound();
  }

  if (!recipe || error) {
    return (
      <article className="space-y-6">
        <header className="space-y-2">
          <p className="text-xs uppercase tracking-wide text-slate-500">Recept</p>
          <h1 className="text-3xl font-semibold text-brand-foreground">Recept niet beschikbaar</h1>
          <p className="text-sm text-rose-400">
            {error ? error.message : 'Het gevraagde recept kon niet worden gevonden.'}
          </p>
        </header>
      </article>
    );
  }

  const portions =
    recipe.recipe_ingredients
      ?.filter((item) => item.ingredient !== null)
      .map((item) => ({
        id: item.ingredient!.id,
        name: item.ingredient!.name,
        grams: Number(item.grams),
        nutrition: mapIngredient(item.ingredient!).nutrition
      })) ?? [];

  const nutrition =
    portions.length > 0
      ? calculateNutrition({
          ingredients: portions,
          servings: Number(recipe.servings)
        })
      : null;

  return (
    <article className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-wide text-slate-500">Recept</p>
        <h1 className="text-3xl font-semibold text-brand-foreground">{recipe.title}</h1>
        <p className="text-sm text-slate-400">
          {recipe.description ??
            'Een verzorgd influencerrecept met gedetailleerde voedingsinfo per portie.'}
        </p>
      </header>

      {nutrition ? (
        <section className="grid gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6 md:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Totale calorieën</p>
            <p className="mt-3 text-2xl font-semibold text-brand-foreground">
              {nutrition.totals.kcal} kcal
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Eiwit per portie</p>
            <p className="mt-3 text-2xl font-semibold text-brand-foreground">
              {nutrition.perServing.protein} g
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Koolhydraten per portie</p>
            <p className="mt-3 text-2xl font-semibold text-brand-foreground">
              {nutrition.perServing.carbs} g
            </p>
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-400">
          Voedingsdata verschijnt zodra er ingrediënten aan dit recept zijn gekoppeld.
        </section>
      )}

      <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Porties</p>
            <p className="text-lg font-semibold text-brand-foreground">{recipe.servings}</p>
          </div>
          <DownloadRecipePdfButton recipeId={recipe.id} />
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Ingrediënten
          </h2>
          <ul className="mt-3 space-y-2">
            {portions.map((portion) => (
              <li key={portion.id} className="flex items-center justify-between rounded-md bg-slate-900/80 px-3 py-2">
                <span>{portion.name}</span>
                <span className="text-sm text-slate-400">{portion.grams} g</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}


