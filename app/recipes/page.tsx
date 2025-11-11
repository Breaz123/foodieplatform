import Link from 'next/link';

import { getSupabaseServerComponentClient } from '@/lib/supabase/server-client';

export default async function PublicRecipesPage() {
  const supabase = getSupabaseServerComponentClient();
  const { data, error } = await supabase
    .from('recipes')
    .select('id, title, description, slug, cover_url, updated_at')
    .eq('status', 'published')
    .order('updated_at', { ascending: false });

  const recipes = data ?? [];

  return (
    <section className="space-y-10">
      <div className="max-w-3xl space-y-4">
        <p className="text-xs uppercase tracking-[0.4em] text-ink/60">Receptengalerij</p>
        <h1 className="font-display text-4xl font-semibold text-ink">
          Proef wat de community op dit moment omarmt.
        </h1>
        <p className="text-sm text-ink/75">
          Blader door influencer-proof gerechten met zachte, hartvriendelijke voedingsbalans. Elk
          gepubliceerd recept bevat een veilige PDF met watermerk voor abonnees.
        </p>
      </div>

      {error ? (
        <div className="rounded-3xl border border-rose-200/60 bg-white/80 p-6 text-sm text-rose-600 shadow-[0_18px_40px_rgba(255,102,196,0.16)]">
          Recepten laden mislukt: {error.message}
        </div>
      ) : recipes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink/20 bg-white/70 p-10 text-center text-sm text-ink/70 shadow-[0_18px_40px_rgba(164,233,245,0.18)]">
          Nog geen openbare recepten. Publiceer een recept in het dashboard om het hier te tonen.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {recipes.map((recipe) => (
            <Link
              key={recipe.id}
              href={`/recipes/${recipe.slug}`}
              className="group relative overflow-hidden rounded-3xl border border-white/70 bg-white/80 p-6 shadow-[0_24px_60px_rgba(164,233,245,0.22)] transition hover:-translate-y-1 hover:shadow-[0_32px_70px_rgba(255,102,196,0.18)]"
            >
              <span className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-brand/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="relative flex h-full flex-col justify-between gap-6">
                <div className="space-y-3">
                  <h2 className="font-display text-2xl font-semibold text-ink transition group-hover:text-brand-dark">
                    {recipe.title}
                  </h2>
                  <p className="text-sm text-ink/75">
                    {recipe.description ?? 'Heerlijk recept, goedgekeurd door creators.'}
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs text-ink/60">
                  <span className="rounded-full bg-brand/10 px-3 py-1 font-semibold text-brand-dark">
                    Verse update
                  </span>
                  <span className="uppercase tracking-wide">
                    Bijgewerkt op {new Date(recipe.updated_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

