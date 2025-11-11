import { describe, expect, it } from 'vitest';

import { calculateNutrition } from '@/lib/nutrition/calculate';

describe('calculateNutrition', () => {
  it('aggregates totals and per serving values', () => {
    const result = calculateNutrition({
      ingredients: [
        {
          id: 'spinach',
          name: 'Spinach',
          grams: 50,
          nutrition: {
            kcal_per_100: 23,
            protein_per_100: 2.9,
            fat_per_100: 0.4,
            carbs_per_100: 3.6,
            fiber_per_100: 2.2,
            sugar_per_100: 0.4,
            salt_per_100: 0.1
          }
        },
        {
          id: 'salmon',
          name: 'Salmon',
          grams: 120,
          nutrition: {
            kcal_per_100: 208,
            protein_per_100: 20,
            fat_per_100: 13,
            carbs_per_100: 0,
            fiber_per_100: 0,
            sugar_per_100: 0,
            salt_per_100: 0.08
          }
        }
      ],
      servings: 2
    });

    expect(result.totals.kcal).toBe(273);
    expect(result.totals.protein).toBeCloseTo(25.48, 2);
    expect(result.perServing.kcal).toBe(136);
    expect(result.perServing.protein).toBeCloseTo(12.74, 2);
  });

  it('throws when servings less than or equal to zero', () => {
    expect(() =>
      calculateNutrition({
        ingredients: [],
        servings: 0
      })
    ).toThrow(/Servings must be a positive number/);
  });
});

