import { getSupabaseServerComponentClient } from '@/lib/supabase/server-client';

export default async function DashboardHomePage() {
  const supabase = getSupabaseServerComponentClient();
  const {
    data: { session }
  } = await supabase.auth.getSession();

  const [ingredientCount, draftCount, publishedCount] = await Promise.all([
    supabase.from('ingredients').select('*', { count: 'exact', head: true }),
    supabase.from('recipes').select('*', { count: 'exact', head: true }).eq('status', 'draft'),
    supabase.from('recipes').select('*', { count: 'exact', head: true }).eq('status', 'published')
  ]);

  const metrics = [
    {
      label: 'Ingrediënten',
      metric: ingredientCount.count ?? 0,
      hint: 'Voeg je eerste ingrediënt toe om te starten.'
    },
    {
      label: 'Conceptrecepten',
      metric: draftCount.count ?? 0,
      hint: 'Conceptrecepten blijven privé.'
    },
    {
      label: 'Gepubliceerde recepten',
      metric: publishedCount.count ?? 0,
      hint: 'Deel je creaties met klanten.'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-brand-foreground">Overzicht</h1>
        <p className="mt-2 text-sm text-slate-400">
          Welkom terug {session?.user.email ?? 'influencer'} — eens kijken wat er op het vuur staat.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {metrics.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-slate-200"
          >
            <p className="text-sm uppercase tracking-wide text-slate-400">{card.label}</p>
            <p className="mt-4 text-3xl font-semibold text-brand-foreground">{card.metric}</p>
            <p className="mt-3 text-xs text-slate-500">{card.hint}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

