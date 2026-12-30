import {
  ActivityLevel,
  Gender,
  WeightGoal,
} from '@/app/generated/prisma/enums';
import type { AnalyzeAiImageOutput } from '@/schema/AnalyzeAiImageSchema';

// Convert pounds to kilograms
export function convertLbToKg(weightInLb: number): number {
  return weightInLb / 2.20462;
}

// Calculate BMI
export function calculateBMI(weightInLb: number, heightInCm: number): number {
  const weightInKg = convertLbToKg(weightInLb);
  const heightInMeters = heightInCm / 100;

  return Number((weightInKg / heightInMeters ** 2).toFixed(2));
}

// Calculate BMR using Mifflin-St Jeor Equation
export function calculateBMR({
  gender,
  age,
  weightInLb,
  heightInCm,
}: {
  gender: Gender;
  age: number;
  weightInLb: number;
  heightInCm: number;
}): number {
  const weightInKg = convertLbToKg(weightInLb);

  const bmr =
    10 * weightInKg +
    6.25 * heightInCm -
    5 * age +
    (gender === 'male' ? 5 : -161);

  return Math.round(bmr);
}

// Calculate TDEE
export function calculateTDEE(
  bmr: number,
  activityLevel: ActivityLevel
): number {
  const activityFactors: Record<ActivityLevel, number> = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725,
  };

  return Math.round(bmr * activityFactors[activityLevel]);
}

// Calculate Daily Calories Goal
export function calculateDailyCaloriesGoal(
  tdee: number,
  goal: WeightGoal
): number {
  const adjustments: Record<WeightGoal, number> = {
    lose: -500,
    maintain: 0,
    gain: 300,
  };

  return Math.max(1200, Math.round(tdee + adjustments[goal]));
}

export const DAILY_WATER_TARGET_ML = 2500;

export function calculateMacroGoals(dailyGoal: number) {
  return {
    protein: Math.round((dailyGoal * 0.3) / 4),
    carbs: Math.round((dailyGoal * 0.4) / 4),
    fats: Math.round((dailyGoal * 0.3) / 9),
  };
}

export function mergeIngredients(
  ingredients: AnalyzeAiImageOutput['ingredients']
) {
  const grouped = new Map<
    string,
    AnalyzeAiImageOutput['ingredients'][number]
  >();

  for (const ingredient of ingredients) {
    const name = ingredient.name.trim();
    const key = name.toLowerCase();
    const existing = grouped.get(key);

    if (!existing) {
      grouped.set(key, {
        ...ingredient,
        name,
        nutrition: { ...ingredient.nutrition },
      });
      continue;
    }

    existing.nutrition.weight += ingredient.nutrition.weight;
    existing.nutrition.protein += ingredient.nutrition.protein;
    existing.nutrition.carbs += ingredient.nutrition.carbs;
    existing.nutrition.fats += ingredient.nutrition.fats;
    existing.nutrition.calories += ingredient.nutrition.calories;
  }

  const round1 = (value: number) => Math.round(value * 10) / 10;

  return Array.from(grouped.values()).map((ingredient) => {
    const weight = round1(ingredient.nutrition.weight);
    return {
      ...ingredient,
      nutrition: {
        weight,
        protein: round1(ingredient.nutrition.protein),
        carbs: round1(ingredient.nutrition.carbs),
        fats: round1(ingredient.nutrition.fats),
        calories: Math.round(ingredient.nutrition.calories),
      },
      portion: `${weight} g`,
    };
  });
}
