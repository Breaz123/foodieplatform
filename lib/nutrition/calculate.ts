export type IngredientPortion = {
  id: string;
  name: string;
  grams: number;
  nutrition: {
    kcal_per_100: number;
    protein_per_100: number;
    fat_per_100: number;
    carbs_per_100: number;
    fiber_per_100: number;
    sugar_per_100: number;
    salt_per_100: number;
  };
};

export type NutritionTotals = {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  sugar: number;
  salt: number;
};

export type NutritionBreakdown = IngredientPortion & {
  totals: NutritionTotals;
};

export type NutritionResult = {
  totals: NutritionTotals;
  perServing: NutritionTotals;
  servings: number;
  breakdown: NutritionBreakdown[];
};

const emptyTotals = (): NutritionTotals => ({
  kcal: 0,
  protein: 0,
  fat: 0,
  carbs: 0,
  fiber: 0,
  sugar: 0,
  salt: 0
});

const normalizeTotals = (totals: NutritionTotals): NutritionTotals => ({
  kcal: Math.round(totals.kcal),
  protein: Number(totals.protein.toFixed(2)),
  fat: Number(totals.fat.toFixed(2)),
  carbs: Number(totals.carbs.toFixed(2)),
  fiber: Number(totals.fiber.toFixed(2)),
  sugar: Number(totals.sugar.toFixed(2)),
  salt: Number(totals.salt.toFixed(2))
});

export const calculateNutrition = ({
  ingredients,
  servings = 1
}: {
  ingredients: IngredientPortion[];
  servings?: number;
}): NutritionResult => {
  if (servings <= 0) {
    throw new Error('Servings must be a positive number');
  }

  const breakdown: NutritionBreakdown[] = ingredients.map((portion) => {
    const gramsMultiplier = portion.grams / 100;

    const totals: NutritionTotals = {
      kcal: portion.nutrition.kcal_per_100 * gramsMultiplier,
      protein: portion.nutrition.protein_per_100 * gramsMultiplier,
      fat: portion.nutrition.fat_per_100 * gramsMultiplier,
      carbs: portion.nutrition.carbs_per_100 * gramsMultiplier,
      fiber: portion.nutrition.fiber_per_100 * gramsMultiplier,
      sugar: portion.nutrition.sugar_per_100 * gramsMultiplier,
      salt: portion.nutrition.salt_per_100 * gramsMultiplier
    };

    return {
      ...portion,
      totals
    };
  });

  const totals = breakdown.reduce<NutritionTotals>(
    (acc, item) => ({
      kcal: acc.kcal + item.totals.kcal,
      protein: acc.protein + item.totals.protein,
      fat: acc.fat + item.totals.fat,
      carbs: acc.carbs + item.totals.carbs,
      fiber: acc.fiber + item.totals.fiber,
      sugar: acc.sugar + item.totals.sugar,
      salt: acc.salt + item.totals.salt
    }),
    emptyTotals()
  );

  const perServing: NutritionTotals = {
    kcal: totals.kcal / servings,
    protein: totals.protein / servings,
    fat: totals.fat / servings,
    carbs: totals.carbs / servings,
    fiber: totals.fiber / servings,
    sugar: totals.sugar / servings,
    salt: totals.salt / servings
  };

  return {
    totals: normalizeTotals(totals),
    perServing: normalizeTotals(perServing),
    servings,
    breakdown
  };
};

