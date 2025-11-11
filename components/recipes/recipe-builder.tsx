'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';

import { useRouter } from 'next/navigation';

import { calculateNutrition, type IngredientPortion } from '@/lib/nutrition/calculate';

import {
  createRecipeAction,
  updateRecipeAction,
  type RecipeActionResult
} from '@/app/(dashboard)/recipes/actions';

type AvailableIngredient = {
  id: string;
  name: string;
  nutrition: IngredientPortion['nutrition'];
};

type RecipeIngredientDraft = {
  ingredientId: string;
  grams: number;
};

type RecipeBuilderProps = {
  mode: 'create' | 'update';
  availableIngredients: AvailableIngredient[];
  initialValues?: {
    id?: string;
    title?: string;
    description?: string | null;
    servings?: number;
    status?: 'draft' | 'published';
    ingredients?: RecipeIngredientDraft[];
  };
};

const defaultIngredientDraft = (): RecipeIngredientDraft => ({ ingredientId: '', grams: 100 });

const mapNutrition = (
  drafts: RecipeIngredientDraft[],
  ingredientsMap: Map<string, AvailableIngredient>,
  servings: number
) => {
  const portions: IngredientPortion[] = drafts
    .map((draft) => {
      const ingredient = ingredientsMap.get(draft.ingredientId);
      if (!ingredient || !draft.grams) {
        return null;
      }
      return {
        id: ingredient.id,
        name: ingredient.name,
        grams: draft.grams,
        nutrition: ingredient.nutrition
      };
    })
    .filter((portion): portion is IngredientPortion => portion !== null);

  return portions.length > 0
    ? calculateNutrition({ ingredients: portions, servings: Math.max(servings, 1) })
    : null;
};

export default function RecipeBuilder({
  mode,
  availableIngredients,
  initialValues
}: RecipeBuilderProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [servings, setServings] = useState(initialValues?.servings ?? 1);
  const [status, setStatus] = useState<'draft' | 'published'>(initialValues?.status ?? 'draft');
  const [ingredients, setIngredients] = useState<RecipeIngredientDraft[]>(
    initialValues?.ingredients && initialValues.ingredients.length > 0
      ? initialValues.ingredients
      : [defaultIngredientDraft()]
  );
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const ingredientsMap = useMemo(
    () =>
      new Map<string, AvailableIngredient>(
        availableIngredients.map((ingredient) => [ingredient.id, ingredient])
      ),
    [availableIngredients]
  );

  const nutrition = useMemo(
    () => mapNutrition(ingredients, ingredientsMap, servings),
    [ingredients, ingredientsMap, servings]
  );

  useEffect(() => {
    setFormMessage(null);
    setErrors({});
  }, [mode]);

  const updateIngredient = (index: number, updates: Partial<RecipeIngredientDraft>) => {
    setIngredients((prev) =>
      prev.map((ingredient, i) => (i === index ? { ...ingredient, ...updates } : ingredient))
    );
  };

  const addIngredientRow = () => {
    setIngredients((prev) => [...prev, defaultIngredientDraft()]);
  };

  const removeIngredientRow = (index: number) => {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setErrors({});
    setFormMessage(null);

    const payload = {
      id: initialValues?.id,
      title,
      description,
      servings,
      status,
      ingredients: ingredients
        .filter((ingredient) => ingredient.ingredientId && ingredient.grams > 0)
        .map((ingredient) => ({
          ingredientId: ingredient.ingredientId,
          grams: ingredient.grams
        }))
    };

    startTransition(() => {
      const action = mode === 'create' ? createRecipeAction : updateRecipeAction;
      action(payload)
        .then((result: RecipeActionResult) => {
          if (result.success && result.id) {
            if (mode === 'create') {
              router.push(`/(dashboard)/recipes/${result.id}`);
              router.refresh();
            } else {
              setFormMessage(result.message ?? 'Recept bijgewerkt.');
              router.refresh();
            }
            return;
          }

          setErrors(result.errors ?? {});
          setFormMessage(result.message ?? 'Recept kon niet worden opgeslagen.');
        })
        .catch((error) => {
          console.error(error);
          setFormMessage('Onverwachte fout tijdens opslaan van recept.');
        });
    });
  };

  const ingredientOptions = availableIngredients.map((ingredient) => (
    <option key={ingredient.id} value={ingredient.id}>
      {ingredient.name}
    </option>
  ));

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="grid gap-4">
            <label className="flex flex-col space-y-2 text-sm text-slate-300">
              Titel
              <input
                className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-100 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40"
                name="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
              />
              {errors.title ? <span className="text-xs text-rose-400">{errors.title[0]}</span> : null}
            </label>

            <label className="flex flex-col space-y-2 text-sm text-slate-300">
              Omschrijving
              <textarea
                className="min-h-[140px] rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-100 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40"
                name="description"
                value={description ?? ''}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>

            <div className="flex flex-wrap gap-4">
              <label className="flex flex-col space-y-2 text-sm text-slate-300">
                Porties
                <input
                  className="w-32 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-100 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40"
                  type="number"
                  min={1}
                  value={servings}
                  onChange={(event) => setServings(Math.max(Number(event.target.value) || 1, 1))}
                  required
                />
                {errors.servings ? (
                  <span className="text-xs text-rose-400">{errors.servings[0]}</span>
                ) : null}
              </label>

              <label className="flex flex-col space-y-2 text-sm text-slate-300">
                Status
                <select
                  className="w-40 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-100 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as 'draft' | 'published')}
                >
                  <option value="draft">Concept</option>
                  <option value="published">Gepubliceerd</option>
                </select>
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-200">Ingrediënten</p>
              <button
                type="button"
                onClick={addIngredientRow}
                className="rounded-md border border-slate-700 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-300 transition hover:border-brand hover:text-brand disabled:opacity-70"
                disabled={availableIngredients.length === 0}
              >
                Ingrediënt toevoegen
              </button>
            </div>
            {availableIngredients.length === 0 ? (
              <p className="rounded-md border border-slate-800 bg-slate-900/80 p-4 text-xs text-slate-500">
                Nog geen ingrediënten beschikbaar. Maak eerst ingrediënten aan om recepten te bouwen.
              </p>
            ) : (
              <div className="space-y-3">
                {ingredients.map((ingredient, index) => (
                  <div
                    key={`${ingredient.ingredientId}-${index}`}
                    className="grid gap-3 rounded-lg border border-slate-800 bg-slate-900 p-4 sm:grid-cols-[1.6fr_1fr_auto]"
                  >
                    <label className="flex flex-col space-y-2 text-xs text-slate-300 sm:text-sm">
                      Ingrediënt
                      <select
                        className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-100 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40"
                        value={ingredient.ingredientId}
                        onChange={(event) =>
                          updateIngredient(index, { ingredientId: event.target.value })
                        }
                        required
                      >
                        <option value="">Kies ingrediënt</option>
                        {ingredientOptions}
                      </select>
                      {errors[`ingredients.${index}.ingredientId`] ? (
                        <span className="text-xs text-rose-400">
                          {errors[`ingredients.${index}.ingredientId`][0]}
                        </span>
                      ) : null}
                    </label>
                    <label className="flex flex-col space-y-2 text-xs text-slate-300 sm:text-sm">
                      Gram
                      <input
                        className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-100 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40"
                        type="number"
                        min={1}
                        value={ingredient.grams}
                        onChange={(event) =>
                          updateIngredient(index, { grams: Math.max(Number(event.target.value) || 0, 0) })
                        }
                        required
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => removeIngredientRow(index)}
                      className="self-end rounded-md border border-rose-500/60 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-rose-300 transition hover:border-rose-400 hover:text-rose-200"
                      disabled={ingredients.length === 1}
                    >
                      Verwijderen
                    </button>
                  </div>
                ))}
              </div>
            )}
            {errors.ingredients ? (
              <p className="text-xs text-rose-400">{errors.ingredients[0]}</p>
            ) : null}
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <div>
            <h2 className="text-xl font-semibold text-brand-foreground">Voorbeeld voeding</h2>
            <p className="mt-1 text-xs uppercase tracking-wide text-slate-500">
              Werkt automatisch bij terwijl je het recept bewerkt
            </p>
          </div>

          {nutrition ? (
            <div className="space-y-4 text-sm text-slate-300">
              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
                <span>Totaal calorieën</span>
                <strong className="text-brand-foreground">{nutrition.totals.kcal} kcal</strong>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Eiwit', key: 'protein', unit: 'g' },
                  { label: 'Vet', key: 'fat', unit: 'g' },
                  { label: 'Koolhydraten', key: 'carbs', unit: 'g' },
                  { label: 'Vezels', key: 'fiber', unit: 'g' },
                  { label: 'Suiker', key: 'sugar', unit: 'g' },
                  { label: 'Zout', key: 'salt', unit: 'g' }
                ].map((metric) => (
                  <div
                    key={metric.key}
                    className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-300"
                  >
                    <p className="text-xs uppercase tracking-wide text-slate-400">{metric.label}</p>
                    <p className="mt-2 text-sm font-semibold text-brand-foreground">
                      {nutrition.totals[metric.key as keyof typeof nutrition.totals]} {metric.unit}
                    </p>
                    <p className="text-xs text-slate-500">
                      per portie:{' '}
                      {nutrition.perServing[metric.key as keyof typeof nutrition.perServing]}{' '}
                      {metric.unit}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <p className="text-xs uppercase tracking-wide text-slate-500">Opbouw</p>
                <ul className="space-y-3 text-xs text-slate-400">
                  {nutrition.breakdown.map((portion) => (
                    <li key={portion.id} className="rounded-md border border-slate-800 p-3">
                      <p className="font-medium text-slate-200">{portion.name}</p>
                      <p className="mt-1 text-slate-500">
                        {portion.grams} g - {Math.round(portion.nutrition.kcal_per_100)} kcal per 100 g
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-800 p-6 text-sm text-slate-500">
              Voeg ingrediënten en portiegrootte toe om de voeding te zien.
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <a
          href="/(dashboard)/recipes"
          className="rounded-md bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
        >
          Annuleren
        </a>
        <button
          type="submit"
          className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground transition hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isPending || availableIngredients.length === 0}
        >
          {isPending ? 'Bezig met opslaan...' : mode === 'create' ? 'Concept opslaan' : 'Wijzigingen opslaan'}
        </button>
      </div>

      {formMessage ? (
        <p
          className={`text-sm ${formMessage.toLowerCase().includes('succes') ? 'text-emerald-400' : 'text-rose-400'}`}
        >
          {formMessage}
        </p>
      ) : null}
    </form>
  );
}

