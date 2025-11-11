import { notFound } from 'next/navigation';

import IngredientForm from '@/components/ingredients/ingredient-form';
import { getSupabaseServerComponentClient } from '@/lib/supabase/server-client';

type IngredientDetailPageProps = {
  params: {
    id: string;
  };
};

export default async function IngredientDetailPage({ params }: IngredientDetailPageProps) {
  const supabase = getSupabaseServerComponentClient();
  const { data, error } = await supabase
    .from('ingredients')
    .select(
      'id, name, description, kcal_per_100, protein_per_100, fat_per_100, carbs_per_100, fiber_per_100, sugar_per_100, salt_per_100, created_at, updated_at'
    )
    .eq('id', params.id)
    .single();

  if (error?.code === 'PGRST116') {
    notFound();
  }

  if (!data || error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-brand-foreground">Ingrediënt niet beschikbaar</h1>
          <p className="mt-2 text-sm text-rose-400">
            {error ? error.message : 'Het ingrediënt kon niet worden gevonden.'}
          </p>
        </div>
        <a
          href="/(dashboard)/ingredients"
          className="inline-flex items-center rounded-md border border-slate-700 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-300 transition hover:border-brand hover:text-brand"
        >
          Terug naar ingrediënten
        </a>
      </div>
    );
  }

  const metadata = [
    { label: 'Aangemaakt', value: new Date(data.created_at).toLocaleString() },
    { label: 'Bijgewerkt', value: new Date(data.updated_at).toLocaleString() }
  ];

  const nutrientPairs = [
    { label: 'Calorieën', value: `${Math.round(data.kcal_per_100)} kcal` },
    { label: 'Eiwit', value: `${data.protein_per_100.toFixed(2)} g` },
    { label: 'Vet', value: `${data.fat_per_100.toFixed(2)} g` },
    { label: 'Koolhydraten', value: `${data.carbs_per_100.toFixed(2)} g` },
    { label: 'Vezels', value: `${data.fiber_per_100.toFixed(2)} g` },
    { label: 'Suiker', value: `${data.sugar_per_100.toFixed(2)} g` },
    { label: 'Zout', value: `${data.salt_per_100.toFixed(2)} g` }
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-brand-foreground">{data.name}</h1>
          <p className="mt-2 text-sm text-slate-400">
            Werk de voedingswaarden bij om receptberekeningen nauwkeurig te houden.
          </p>
        </div>
        <a
          href="/(dashboard)/ingredients"
          className="rounded-md border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-brand hover:text-brand"
        >
          Terug
        </a>
      </div>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-lg font-semibold text-brand-foreground">Ingrediëntdetails</h2>
          <p className="mt-1 text-xs uppercase tracking-wide text-slate-500">
            Werk de basisvoedingswaarden per 100 g bij
          </p>
          <div className="mt-6">
            <IngredientForm
              mode="update"
              initialValues={{
                id: data.id,
                name: data.name,
                description: data.description,
                kcal_per_100: Number(data.kcal_per_100),
                protein_per_100: Number(data.protein_per_100),
                fat_per_100: Number(data.fat_per_100),
                carbs_per_100: Number(data.carbs_per_100),
                fiber_per_100: Number(data.fiber_per_100),
                sugar_per_100: Number(data.sugar_per_100),
                salt_per_100: Number(data.salt_per_100)
              }}
            />
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Voedingsoverzicht
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              {nutrientPairs.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2"
                >
                  <span className="text-slate-400">{item.label}</span>
                  <span className="font-semibold text-slate-100">{item.value}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-xs text-slate-400">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Metadata
            </h3>
            <dl className="mt-3 space-y-2">
              {metadata.map((item) => (
                <div key={item.label} className="flex justify-between gap-3">
                  <dt className="text-slate-500">{item.label}</dt>
                  <dd className="text-right text-slate-300">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </section>
    </div>
  );
}

