import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';

import type { NutritionResult } from '@/lib/nutrition/calculate';

type RecipeIngredientInfo = {
  id: string;
  name: string;
  grams: number;
};

export type RecipePdfPayload = {
  recipe: {
    title: string;
    description: string | null;
    servings: number;
    ingredients: RecipeIngredientInfo[];
  };
  nutrition: NutritionResult;
  watermarkText: string;
  generatedAt: string;
};

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 12,
    fontFamily: 'Helvetica',
    backgroundColor: '#ffffff'
  },
  header: { marginBottom: 24 },
  title: { fontSize: 22, fontWeight: 700, color: '#1B4B66' },
  subtitle: { marginTop: 6, color: '#4a5568', fontSize: 12 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    color: '#1B4B66'
  },
  section: { marginBottom: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  label: { color: '#4a5568' },
  value: { fontWeight: 600, color: '#111827' },
  ingredientsList: { marginTop: 8 },
  ingredientItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  nutritionGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  nutritionCard: {
    width: '48%',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 6,
    padding: 8,
    marginBottom: 10,
    marginRight: '4%'
  },
  nutritionCardLabel: { fontSize: 10, color: '#4a5568', textTransform: 'uppercase' },
  nutritionCardValue: { marginTop: 6, fontSize: 14, fontWeight: 700, color: '#1B4B66' },
  nutritionCardServing: { fontSize: 10, color: '#64748b', marginTop: 4 },
  breakdownList: { marginTop: 10 },
  breakdownItem: { marginBottom: 6, color: '#111827' },
  footer: {
    marginTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 10,
    fontSize: 10,
    color: '#64748b'
  },
  watermark: {
    position: 'absolute',
    top: '45%',
    left: '10%',
    fontSize: 40,
    color: '#1B4B66',
    opacity: 0.08,
    transform: 'rotate(-20deg)'
  }
});

const macroCards = [
  { key: 'protein', label: 'Eiwit', unit: 'g' },
  { key: 'fat', label: 'Vet', unit: 'g' },
  { key: 'carbs', label: 'Koolhydraten', unit: 'g' },
  { key: 'fiber', label: 'Vezels', unit: 'g' },
  { key: 'sugar', label: 'Suiker', unit: 'g' },
  { key: 'salt', label: 'Zout', unit: 'g' }
] as const;

export function RecipeDocument({ recipe, nutrition, watermarkText, generatedAt }: RecipePdfPayload) {
  return (
    <Document author="Influencer Platform" title={`${recipe.title} - Recept`}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.watermark}>{watermarkText}</Text>

        <View style={styles.header}>
          <Text style={styles.title}>{recipe.title}</Text>
          {recipe.description ? <Text style={styles.subtitle}>{recipe.description}</Text> : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overzicht</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Porties</Text>
            <Text style={styles.value}>{recipe.servings}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Totale calorieën</Text>
            <Text style={styles.value}>{nutrition.totals.kcal} kcal</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ingrediënten</Text>
          <View style={styles.ingredientsList}>
            {recipe.ingredients.map((ingredient) => (
              <View key={ingredient.id} style={styles.ingredientItem}>
                <Text>{ingredient.name}</Text>
                <Text>{ingredient.grams} g</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Voeding</Text>
          <View style={styles.nutritionGrid}>
            <View style={styles.nutritionCard}>
              <Text style={styles.nutritionCardLabel}>Calorieën</Text>
              <Text style={styles.nutritionCardValue}>{nutrition.totals.kcal} kcal</Text>
              <Text style={styles.nutritionCardServing}>
                Per portie: {nutrition.perServing.kcal} kcal
              </Text>
            </View>
            {macroCards.map((card) => (
              <View key={card.key} style={styles.nutritionCard}>
                <Text style={styles.nutritionCardLabel}>{card.label}</Text>
                <Text style={styles.nutritionCardValue}>
                  {nutrition.totals[card.key]} {card.unit}
                </Text>
                <Text style={styles.nutritionCardServing}>
                  Per portie: {nutrition.perServing[card.key]} {card.unit}
                </Text>
              </View>
            ))}
          </View>
          <View style={styles.breakdownList}>
            <Text style={styles.label}>Bijdrage per ingrediënt</Text>
            {nutrition.breakdown.map((item) => (
              <Text key={item.id} style={styles.breakdownItem}>
                {item.name}: {Math.round(item.totals.kcal)} kcal ({item.grams} g)
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.footer}>
          <Text>Gegenereerd op {new Date(generatedAt).toLocaleString()}</Text>
          <Text>Watermerk: {watermarkText}</Text>
        </View>
      </Page>
    </Document>
  );
}

