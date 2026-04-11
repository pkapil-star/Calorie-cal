export interface ValidationResult {
  valid: boolean;
  error: string | null;
}

export const validateFoodEntry = (
  name: string,
  calories: string,
  quantity: string,
): ValidationResult => {
  if (!name.trim()) {
    return { valid: false, error: "Food name is required" };
  }

  if (name.trim().length < 2) {
    return { valid: false, error: "Food name must be at least 2 characters" };
  }

  const caloriesNum = Number(calories);
  if (!calories || isNaN(caloriesNum) || caloriesNum <= 0) {
    return { valid: false, error: "Enter a valid calorie amount" };
  }

  if (caloriesNum > 10000) {
    return { valid: false, error: "Calories seem too high. Max is 10,000" };
  }

  const quantityNum = Number(quantity);
  if (!quantity || isNaN(quantityNum) || quantityNum <= 0) {
    return { valid: false, error: "Enter a valid quantity" };
  }

  if (quantityNum > 100) {
    return { valid: false, error: "Quantity seems too high. Max is 100" };
  }

  return { valid: true, error: null };
};
