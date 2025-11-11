import { renderToBuffer } from '@react-pdf/renderer';

import type { NutritionResult } from '@/lib/nutrition/calculate';

import { RecipeDocument, type RecipePdfPayload } from './recipe-document';

export type RecipePdfInput = {
  recipe: RecipePdfPayload['recipe'] & {
    generatedAt: string;
  };
  nutrition: NutritionResult;
  watermarkText: string;
};

export const createRecipePdfBuffer = async ({
  recipe,
  nutrition,
  watermarkText
}: RecipePdfInput) => {
  const payload: RecipePdfPayload = {
    recipe: {
      title: recipe.title,
      description: recipe.description ?? null,
      servings: recipe.servings,
      ingredients: recipe.ingredients
    },
    nutrition,
    watermarkText,
    generatedAt: recipe.generatedAt
  };

  return renderToBuffer(<RecipeDocument {...payload} />);
};


