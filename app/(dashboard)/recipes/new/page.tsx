import RecipeBuilder from '@/components/recipes/recipe-builder';
import { getSupabaseServerComponentClient } from '@/lib/supabase/server-client';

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

export default async function NewRecipePage() {
  const supabase = getSupabaseServerComponentClient();
  const { data: ingredientData, error } = await supabase
    .from('ingredients')
    .select(
      'id, name, kcal_per_100, protein_per_100, fat_per_100, carbs_per_100, fiber_per_100, sugar_per_100, salt_per_100'
    )
    .order('name');

  const availableIngredients = ingredientData?.map(mapIngredient) ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-brand-foreground">Nieuw recept</h1>
          <p className="mt-2 text-sm text-slate-400">
            Werk je recept uit, kies ingrediënten en bekijk de voedingsanalyse live.
          </p>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-200">
          Ingrediënten laden mislukt: {error.message}
        </div>
      ) : (
        <RecipeBuilder mode="create" availableIngredients={availableIngredients} />
      )}
    </div>
  );
}

