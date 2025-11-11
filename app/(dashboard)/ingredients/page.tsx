import Link from 'next/link';

import { deleteIngredientAction } from '@/app/(dashboard)/ingredients/actions';
import { getSupabaseServerComponentClient } from '@/lib/supabase/server-client';

const formatNumber = (value: number) => Number(value.toFixed(2)).toString();

export default async function IngredientsPage() {
  const supabase = getSupabaseServerComponentClient();
  const { data, error } = await supabase
    .from('ingredients')
    .select(
      'id, name, kcal_per_100, protein_per_100, fat_per_100, carbs_per_100, fiber_per_100, sugar_per_100, salt_per_100, updated_at'
    )
    .order('updated_at', { ascending: false });

  const ingredients = data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-brand-foreground">Ingrediënten</h1>
          <p className="mt-2 text-sm text-slate-400">
            Houd de voedingswaarden per ingrediënt up-to-date.
          </p>
        </div>
        <Link
          href="/(dashboard)/ingredients/new"
          className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground transition hover:bg-brand/90"
        >
          Nieuw ingrediënt
        </Link>
      </div>
      {error ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-200">
          Ingrediënten laden mislukt: {error.message}
        </div>
      ) : ingredients.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-10 text-center text-sm text-slate-500">
          Nog geen ingrediënten. Voeg je eerste ingrediënt toe om receptinzichten te ontgrendelen.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
          <table className="min-w-full divide-y divide-slate-800 text-sm">
            <thead className="bg-slate-900/80 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 text-left">Naam</th>
                <th className="px-4 py-3 text-right">Calorieën</th>
                <th className="px-4 py-3 text-right">Eiwit</th>
                <th className="px-4 py-3 text-right">Vet</th>
                <th className="px-4 py-3 text-right">Koolhydraten</th>
                <th className="px-4 py-3 text-right">Vezels</th>
                <th className="px-4 py-3 text-right">Suiker</th>
                <th className="px-4 py-3 text-right">Zout</th>
                <th className="px-4 py-3 text-right">Acties</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {ingredients.map((ingredient) => (
                <tr key={ingredient.id} className="hover:bg-slate-900/70">
                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      <Link
                        href={`/(dashboard)/ingredients/${ingredient.id}`}
                        className="font-semibold text-slate-100 transition hover:text-brand"
                      >
                        {ingredient.name}
                      </Link>
                      <p className="text-xs text-slate-500">
                        Bijgewerkt op {new Date(ingredient.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-200">
                    {Math.round(ingredient.kcal_per_100)}
                  </td>
                  <td className="px-4 py-3 text-right">{formatNumber(ingredient.protein_per_100)}</td>
                  <td className="px-4 py-3 text-right">{formatNumber(ingredient.fat_per_100)}</td>
                  <td className="px-4 py-3 text-right">{formatNumber(ingredient.carbs_per_100)}</td>
                  <td className="px-4 py-3 text-right">{formatNumber(ingredient.fiber_per_100)}</td>
                  <td className="px-4 py-3 text-right">{formatNumber(ingredient.sugar_per_100)}</td>
                  <td className="px-4 py-3 text-right">{formatNumber(ingredient.salt_per_100)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/(dashboard)/ingredients/${ingredient.id}`}
                        className="rounded-md border border-slate-700 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-300 transition hover:border-brand hover:text-brand"
                      >
                        Bewerken
                      </Link>
                      <form action={deleteIngredientAction}>
                        <input type="hidden" name="id" value={ingredient.id} />
                        <button
                          type="submit"
                          className="rounded-md border border-rose-500/60 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-rose-300 transition hover:border-rose-400 hover:text-rose-200"
                        >
                          Verwijderen
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

