import { describe, expect, it } from 'vitest';

import { createRecipePdfBuffer } from '@/lib/pdf/create-recipe-pdf';
import { calculateNutrition } from '@/lib/nutrition/calculate';

describe('createRecipePdfBuffer', () => {
  it('creates a non-empty PDF buffer for a recipe', async () => {
    const nutrition = calculateNutrition({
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

    const buffer = await createRecipePdfBuffer({
      recipe: {
        title: 'Salmon & Spinach Bowl',
        description: 'High-protein bowl with omega-3 rich salmon.',
        servings: 2,
        ingredients: [
          { id: 'spinach', name: 'Spinach', grams: 50 },
          { id: 'salmon', name: 'Salmon', grams: 120 }
        ],
        generatedAt: new Date().toISOString()
      },
      nutrition,
      watermarkText: 'Test Watermark'
    });

    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.length).toBeGreaterThan(0);
  });
});

