'use server';

import { revalidatePath } from 'next/cache';

import { z } from 'zod';

import { getSupabaseServerActionClient } from '@/lib/supabase/server-client';

const nutrientSchema = z.object({
  kcal_per_100: z.coerce.number().nonnegative({ message: 'Calorieën moeten nul of meer zijn.' }),
  protein_per_100: z.coerce.number().nonnegative({ message: 'Eiwit moet nul of meer zijn.' }),
  fat_per_100: z.coerce.number().nonnegative({ message: 'Vet moet nul of meer zijn.' }),
  carbs_per_100: z.coerce.number().nonnegative({ message: 'Koolhydraten moeten nul of meer zijn.' }),
  fiber_per_100: z.coerce.number().nonnegative({ message: 'Vezels moeten nul of meer zijn.' }),
  sugar_per_100: z.coerce.number().nonnegative({ message: 'Suiker moet nul of meer zijn.' }),
  salt_per_100: z.coerce.number().nonnegative({ message: 'Zout moet nul of meer zijn.' })
});

const ingredientSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, 'Naam is verplicht'),
  description: z.string().trim().optional(),
  ...nutrientSchema.shape
});

export type IngredientFormState = {
  status: 'idle' | 'success' | 'error';
  errors: Record<string, string[]>;
  message?: string;
  id?: string;
};

export const initialIngredientFormState: IngredientFormState = {
  status: 'idle',
  errors: {}
};

const buildSupabasePayload = (
  data: z.infer<typeof ingredientSchema>,
  ownerId: string
) => ({
  owner_id: ownerId,
  name: data.name,
  description: data.description ?? null,
  kcal_per_100: data.kcal_per_100,
  protein_per_100: data.protein_per_100,
  fat_per_100: data.fat_per_100,
  carbs_per_100: data.carbs_per_100,
  fiber_per_100: data.fiber_per_100,
  sugar_per_100: data.sugar_per_100,
  salt_per_100: data.salt_per_100
});

const parseFormData = (formData: FormData) =>
  ingredientSchema.safeParse({
    id: formData.get('id')?.toString(),
    name: formData.get('name'),
    description: formData.get('description'),
    kcal_per_100: formData.get('kcal_per_100'),
    protein_per_100: formData.get('protein_per_100'),
    fat_per_100: formData.get('fat_per_100'),
    carbs_per_100: formData.get('carbs_per_100'),
    fiber_per_100: formData.get('fiber_per_100'),
    sugar_per_100: formData.get('sugar_per_100'),
    salt_per_100: formData.get('salt_per_100')
  });

const ensureSessionUser = async () => {
  const supabase = getSupabaseServerActionClient();
  const {
    data: { session }
  } = await supabase.auth.getSession();

  if (!session?.user) {
    return { supabase, error: 'Authenticatie vereist.' as const, userId: null };
  }

  return { supabase, userId: session.user.id, error: null as const };
};

const flattenErrors = (issue: z.ZodError) => issue.flatten().fieldErrors;

export async function createIngredientAction(
  _prevState: IngredientFormState,
  formData: FormData
): Promise<IngredientFormState> {
  const parsed = parseFormData(formData);

  if (!parsed.success) {
    return {
      status: 'error',
      errors: flattenErrors(parsed.error),
      message: 'Corrigeer de gemarkeerde velden.'
    };
  }

  const { supabase, userId, error } = await ensureSessionUser();
  if (error || !userId) {
    return {
      status: 'error',
      errors: { form: [error ?? 'Authenticatie vereist.'] },
      message: 'Authenticatie vereist.'
    };
  }

  const payload = buildSupabasePayload(parsed.data, userId);
  const { data, error: insertError } = await supabase
    .from('ingredients')
    .insert(payload)
    .select('id')
    .single();

  if (insertError) {
    return {
      status: 'error',
      errors: { form: [insertError.message] },
      message: 'Ingrediënt kon niet worden opgeslagen. Probeer het opnieuw.'
    };
  }

  revalidatePath('/(dashboard)/ingredients');

  return {
    status: 'success',
    errors: {},
    id: data.id
  };
}

export async function updateIngredientAction(
  _prevState: IngredientFormState,
  formData: FormData
): Promise<IngredientFormState> {
  const parsed = parseFormData(formData);

  if (!parsed.success || !parsed.data.id) {
    const fieldErrors = parsed.success
      ? { form: ['Ontbrekende ingrediëntidentificatie.'] }
      : flattenErrors(parsed.error);

    return {
      status: 'error',
      errors: fieldErrors,
      message: 'Ingrediënt kon niet worden bijgewerkt.'
    };
  }

  const { supabase, userId, error } = await ensureSessionUser();
  if (error || !userId) {
    return {
      status: 'error',
      errors: { form: [error ?? 'Authenticatie vereist.'] },
      message: 'Authenticatie vereist.'
    };
  }

  const payload = buildSupabasePayload(parsed.data, userId);
  const { error: updateError } = await supabase
    .from('ingredients')
    .update(payload)
    .eq('id', parsed.data.id);

  if (updateError) {
    return {
      status: 'error',
      errors: { form: [updateError.message] },
      message: 'Ingrediënt kon niet worden bijgewerkt.'
    };
  }

  revalidatePath('/(dashboard)/ingredients');
  revalidatePath(`/(dashboard)/ingredients/${parsed.data.id}`);

  return {
    status: 'success',
    errors: {},
    id: parsed.data.id,
    message: 'Ingrediënt bijgewerkt.'
  };
}

export async function deleteIngredientAction(formData: FormData) {
  const id = formData.get('id')?.toString();
  if (!id) {
    throw new Error('Ingrediënt-ID is vereist.');
  }

  const { supabase, userId, error } = await ensureSessionUser();
  if (error || !userId) {
    throw new Error(error ?? 'Authenticatie vereist.');
  }

  const { error: deleteError } = await supabase.from('ingredients').delete().eq('id', id);
  if (deleteError) {
    throw new Error(deleteError.message);
  }

  revalidatePath('/(dashboard)/ingredients');
  revalidatePath(`/(dashboard)/ingredients/${id}`);
}

