import Link from 'next/link';

import { getSupabaseServerComponentClient } from '@/lib/supabase/server-client';

export default async function DashboardRecipesPage() {
  const supabase = getSupabaseServerComponentClient();
  const { data, error } = await supabase
    .from('recipes')
    .select('id, title, status, servings, updated_at, created_at')
    .order('updated_at', { ascending: false });

  const recipes = data ?? [];

  const statusLabels: Record<'draft' | 'published', string> = {
    draft: 'Concept',
    published: 'Gepubliceerd'
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-brand-foreground">Recepten</h1>
          <p className="mt-2 text-sm text-slate-400">
            Maak, test en publiceer recepten met automatische voedingsinzichten.
          </p>
        </div>
        <Link
          href="/(dashboard)/recipes/new"
          className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground transition hover:bg-brand/90"
        >
          Nieuw recept
        </Link>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-200">
          Kon recepten niet laden: {error.message}
        </div>
      ) : recipes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-10 text-center text-sm text-slate-500">
          Nog geen recepten. Maak een recept om je bibliotheek te vullen.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
          <table className="min-w-full divide-y divide-slate-800 text-sm">
            <thead className="bg-slate-900/80 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 text-left">Titel</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Porties</th>
                <th className="px-4 py-3 text-left">Bijgewerkt</th>
                <th className="px-4 py-3 text-right">Acties</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {recipes.map((recipe) => (
                <tr key={recipe.id} className="hover:bg-slate-900/70">
                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      <Link
                        href={`/(dashboard)/recipes/${recipe.id}`}
                        className="font-semibold text-slate-100 transition hover:text-brand"
                      >
                        {recipe.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        Aangemaakt {new Date(recipe.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-left">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${
                        recipe.status === 'published'
                          ? 'bg-emerald-500/10 text-emerald-300'
                          : 'bg-slate-500/10 text-slate-300'
                      }`}
                    >
                      {statusLabels[recipe.status as 'draft' | 'published'] ?? recipe.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">{recipe.servings}</td>
                  <td className="px-4 py-3 text-left">
                    {new Date(recipe.updated_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/(dashboard)/recipes/${recipe.id}`}
                      className="rounded-md border border-slate-700 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-300 transition hover:border-brand hover:text-brand"
                    >
                      Bewerken
                    </Link>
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

