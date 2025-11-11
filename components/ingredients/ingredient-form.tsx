'use client';

import { useEffect, useMemo } from 'react';

import { useRouter } from 'next/navigation';

import { useFormState, useFormStatus } from 'react-dom';

import type {
  IngredientFormState
} from '@/app/(dashboard)/ingredients/actions';
import {
  createIngredientAction,
  initialIngredientFormState,
  updateIngredientAction
} from '@/app/(dashboard)/ingredients/actions';

const nutrientFields = [
  { name: 'kcal_per_100', label: 'Calorieën (kcal)', step: '1' },
  { name: 'protein_per_100', label: 'Eiwit (g)', step: '0.1' },
  { name: 'fat_per_100', label: 'Vet (g)', step: '0.1' },
  { name: 'carbs_per_100', label: 'Koolhydraten (g)', step: '0.1' },
  { name: 'fiber_per_100', label: 'Vezels (g)', step: '0.1' },
  { name: 'sugar_per_100', label: 'Suiker (g)', step: '0.1' },
  { name: 'salt_per_100', label: 'Zout (g)', step: '0.01' }
];

type IngredientValues = {
  id?: string;
  name?: string;
  description?: string | null;
  kcal_per_100?: number;
  protein_per_100?: number;
  fat_per_100?: number;
  carbs_per_100?: number;
  fiber_per_100?: number;
  sugar_per_100?: number;
  salt_per_100?: number;
};

type IngredientFormMode = 'create' | 'update';

type IngredientFormProps = {
  mode: IngredientFormMode;
  initialValues?: IngredientValues;
  onSuccessRedirect?: (state: IngredientFormState) => void;
};

const actionForMode = (mode: IngredientFormMode) =>
  mode === 'create' ? createIngredientAction : updateIngredientAction;

const SubmitButton = ({ label }: { label: string }) => {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground transition hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-70"
      disabled={pending}
    >
      {pending ? 'Bezig met opslaan...' : label}
    </button>
  );
};

const getError = (errors: Record<string, string[]>, field: string) =>
  errors[field]?.[0] ?? null;

export default function IngredientForm({
  mode,
  initialValues,
  onSuccessRedirect
}: IngredientFormProps) {
  const router = useRouter();
  const [state, formAction] = useFormState(actionForMode(mode), initialIngredientFormState);

  useEffect(() => {
    if (state.status === 'success') {
      onSuccessRedirect?.(state);
      if (mode === 'create' && state.id) {
        router.push(`/(dashboard)/ingredients/${state.id}`);
        router.refresh();
      }
    }
  }, [state, router, mode, onSuccessRedirect]);

  const fieldErrors = useMemo(() => state.errors ?? {}, [state.errors]);

  const submitLabel = mode === 'create' ? 'Ingrediënt opslaan' : 'Wijzigingen opslaan';

  return (
    <form action={formAction} className="space-y-6">
      {mode === 'update' && initialValues?.id ? (
        <input type="hidden" name="id" value={initialValues.id} />
      ) : null}
      <div className="grid gap-6 md:grid-cols-2">
        <label className="flex flex-col space-y-2 text-sm text-slate-300 md:col-span-2">
          Naam
          <input
            className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-100 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40"
            name="name"
            defaultValue={initialValues?.name ?? ''}
            required
          />
          {getError(fieldErrors, 'name') ? (
            <span className="text-xs text-rose-400">{getError(fieldErrors, 'name')}</span>
          ) : null}
        </label>
        <label className="flex flex-col space-y-2 text-sm text-slate-300 md:col-span-2">
          Omschrijving
          <textarea
            className="min-h-[120px] rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-100 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40"
            name="description"
            defaultValue={initialValues?.description ?? ''}
          />
        </label>
        {nutrientFields.map((field) => (
          <label key={field.name} className="flex flex-col space-y-2 text-sm text-slate-300">
            {field.label}
            <input
              className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-100 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40"
              name={field.name}
              type="number"
              min="0"
              step={field.step}
              defaultValue={
                initialValues?.[field.name as keyof IngredientValues] ?? ''
              }
              required
            />
            {getError(fieldErrors, field.name) ? (
              <span className="text-xs text-rose-400">{getError(fieldErrors, field.name)}</span>
            ) : null}
          </label>
        ))}
      </div>
      <div className="flex items-center justify-end gap-3">
        <a
          href="/(dashboard)/ingredients"
          className="rounded-md bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
        >
          Annuleren
        </a>
        <SubmitButton label={submitLabel} />
      </div>
      {state.status === 'error' && state.message ? (
        <p className="text-sm text-rose-400">{state.message}</p>
      ) : null}
      {state.status === 'success' && mode === 'update' && state.message ? (
        <p className="text-sm text-emerald-400">{state.message}</p>
      ) : null}
    </form>
  );
}

