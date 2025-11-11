import IngredientForm from '@/components/ingredients/ingredient-form';

export default function NewIngredientPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-brand-foreground">Nieuw ingrediënt</h1>
        <p className="mt-2 text-sm text-slate-400">
          Leg basisvoedingswaarden per 100 g vast. Alle receptberekeningen verwijzen naar deze gegevens.
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <IngredientForm mode="create" />
      </div>
    </div>
  );
}

