import {
  ActivityLevel,
  Gender,
  WeightGoal,
} from '@/app/generated/prisma/enums';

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

  return Math.round(tdee + adjustments[goal]);
}
