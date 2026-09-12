import { FoodItem } from '@/types';

/**
 * OpenFoodFacts API — free, no API key needed.
 * When running locally with network access, this will search real food data.
 * Falls back to local sample data if the API is unreachable.
 */

const API_BASE = 'https://world.openfoodfacts.org';

// Common foods for offline/fallback use
const COMMON_FOODS: FoodItem[] = [
  { id: 'cf_1', name: 'Banana', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, servingSize: '1 medium (118g)', source: 'api' },
  { id: 'cf_2', name: 'Chicken Breast (grilled)', calories: 165, protein: 31, carbs: 0, fat: 3.6, servingSize: '100g', source: 'api' },
  { id: 'cf_3', name: 'White Rice (cooked)', calories: 206, protein: 4.3, carbs: 45, fat: 0.4, servingSize: '1 cup (158g)', source: 'api' },
  { id: 'cf_4', name: 'Whole Wheat Roti', calories: 120, protein: 3.5, carbs: 20, fat: 3.7, servingSize: '1 roti (40g)', source: 'api' },
  { id: 'cf_5', name: 'Dal (Toor)', calories: 198, protein: 13, carbs: 34, fat: 1, servingSize: '1 cup (200g)', source: 'api' },
  { id: 'cf_6', name: 'Paneer', calories: 265, protein: 18, carbs: 1.2, fat: 21, servingSize: '100g', source: 'api' },
  { id: 'cf_7', name: 'Egg (boiled)', calories: 78, protein: 6, carbs: 0.6, fat: 5.3, servingSize: '1 large (50g)', source: 'api' },
  { id: 'cf_8', name: 'Apple', calories: 95, protein: 0.5, carbs: 25, fat: 0.3, servingSize: '1 medium (182g)', source: 'api' },
  { id: 'cf_9', name: 'Chole (Chickpea Curry)', calories: 210, protein: 10, carbs: 30, fat: 6, servingSize: '1 cup (200g)', source: 'api' },
  { id: 'cf_10', name: 'Milk (whole)', calories: 149, protein: 8, carbs: 12, fat: 8, servingSize: '1 cup (244ml)', source: 'api' },
  { id: 'cf_11', name: 'Aloo Gobi', calories: 160, protein: 4, carbs: 22, fat: 7, servingSize: '1 cup (200g)', source: 'api' },
  { id: 'cf_12', name: 'Rajma (Kidney Bean Curry)', calories: 220, protein: 12, carbs: 35, fat: 4, servingSize: '1 cup (200g)', source: 'api' },
  { id: 'cf_13', name: 'Yogurt (plain)', calories: 100, protein: 5, carbs: 11, fat: 4, servingSize: '1 cup (200g)', source: 'api' },
  { id: 'cf_14', name: 'Samosa', calories: 262, protein: 4, carbs: 28, fat: 15, servingSize: '1 piece (100g)', source: 'api' },
  { id: 'cf_15', name: 'Oats (cooked)', calories: 154, protein: 6, carbs: 27, fat: 2.6, servingSize: '1 cup (234g)', source: 'api' },
  { id: 'cf_16', name: 'Paratha (plain)', calories: 180, protein: 4, carbs: 24, fat: 8, servingSize: '1 paratha (60g)', source: 'api' },
  { id: 'cf_17', name: 'Chicken Biryani', calories: 290, protein: 16, carbs: 38, fat: 9, servingSize: '1 cup (250g)', source: 'api' },
  { id: 'cf_18', name: 'Palak Paneer', calories: 230, protein: 14, carbs: 8, fat: 16, servingSize: '1 cup (200g)', source: 'api' },
  { id: 'cf_19', name: 'Tea with Milk & Sugar', calories: 50, protein: 1, carbs: 8, fat: 1.5, servingSize: '1 cup (150ml)', source: 'api' },
  { id: 'cf_20', name: 'Lassi (sweet)', calories: 170, protein: 5, carbs: 28, fat: 4, servingSize: '1 glass (250ml)', source: 'api' },
];

export async function searchFoods(query: string): Promise<FoodItem[]> {
  // Try API first
  try {
    const resp = await fetch(
      `${API_BASE}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=10`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (resp.ok) {
      const data = await resp.json();
      const products = data.products || [];
      return products
        .filter((p: any) => p.product_name && p.nutriments)
        .map((p: any, i: number) => ({
          id: `api_${p._id || i}_${Date.now()}`,
          name: p.product_name,
          calories: Math.round(p.nutriments['energy-kcal_100g'] || p.nutriments['energy-kcal'] || 0),
          protein: Math.round(p.nutriments.proteins_100g || 0),
          carbs: Math.round(p.nutriments.carbohydrates_100g || 0),
          fat: Math.round(p.nutriments.fat_100g || 0),
          servingSize: p.serving_size || '100g',
          source: 'api' as const,
        }));
    }
  } catch {
    // API unavailable — fall through to local search
  }

  // Fallback: local fuzzy search
  const q = query.toLowerCase();
  return COMMON_FOODS.filter((f) => f.name.toLowerCase().includes(q));
}

export function getCommonFoods(): FoodItem[] {
  return COMMON_FOODS;
}
