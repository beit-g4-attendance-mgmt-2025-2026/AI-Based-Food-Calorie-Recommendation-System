import assert from 'node:assert/strict';
import test from 'node:test';

import { checkRateLimit, resetRateLimitStore } from '@/lib/ai/rateLimit';
import { getZonedCurrentWeek } from '@/lib/utils';
import {
  calculateBMI,
  calculateBMR,
  calculateDailyCaloriesGoal,
  calculateTDEE,
  mergeIngredients,
} from '@/lib/utils/calories';
import AnalyzeAiImageSchema, {
  MAX_BASE64_IMAGE_LENGTH,
} from '@/schema/AnalyzeAiImageSchema';
import { userProfileSchema } from '@/schema/userProfileSchema';

test('calculateBMI, calculateBMR, calculateTDEE, and calculateDailyCaloriesGoal', () => {
  // 154.32 lb (~70 kg) at 175 cm -> BMI ~22.86
  assert.equal(calculateBMI(154.32, 175), 22.86);

  const bmr = calculateBMR({
    gender: 'male',
    age: 30,
    weightInLb: 154.32,
    heightInCm: 175,
  });
  assert.equal(bmr, 1649);
  assert.equal(calculateTDEE(bmr, 'moderately_active'), 2556);
  assert.equal(calculateDailyCaloriesGoal(2556, 'lose'), 2056);
  assert.equal(calculateDailyCaloriesGoal(2556, 'maintain'), 2556);
  assert.equal(calculateDailyCaloriesGoal(2556, 'gain'), 2856);

  // Extreme low-calorie profile must never drop below the 1200 kcal safety floor.
  const lowBmr = calculateBMR({
    gender: 'female',
    age: 100,
    weightInLb: 60,
    heightInCm: 100,
  });
  const lowTdee = calculateTDEE(lowBmr, 'sedentary');
  assert.equal(calculateDailyCaloriesGoal(lowTdee, 'lose'), 1200);
});

test('mergeIngredients combines duplicate names case-insensitively and rounds totals', () => {
  const merged = mergeIngredients([
    {
      id: '1',
      name: ' Chicken Breast ',
      portion: '100 g',
      nutrition: {
        weight: 100.04,
        protein: 31.12,
        carbs: 0,
        fats: 3.55,
        calories: 165.4,
      },
    },
    {
      id: '2',
      name: 'chicken breast',
      portion: '50 g',
      nutrition: {
        weight: 50,
        protein: 15.5,
        carbs: 0,
        fats: 1.8,
        calories: 82.7,
      },
    },
  ]);

  assert.equal(merged.length, 1);
  assert.equal(merged[0].name, 'Chicken Breast');
  assert.equal(merged[0].portion, '150 g');
  assert.deepEqual(merged[0].nutrition, {
    weight: 150,
    protein: 46.6,
    carbs: 0,
    fats: 5.4,
    calories: 248,
  });
});

test('userProfileSchema rejects non-numeric weight cleanly', () => {
  const invalid = userProfileSchema.safeParse({
    age: '28',
    height: '170',
    weight: 'abc',
    gender: 'male',
    activity_level: 'sedentary',
    weight_goal: 'maintain',
  });
  assert.equal(invalid.success, false);
  if (!invalid.success) {
    assert.equal(
      invalid.error.flatten().fieldErrors.weight?.[0],
      'Weight must be a valid number'
    );
  }
});

test('AnalyzeAiImageSchema enforces format and max base64 length', () => {
  const ok = AnalyzeAiImageSchema.safeParse({
    image: 'data:image/png;base64,iVBORw0KGgo=',
  });
  assert.equal(ok.success, true);

  const tooBig = AnalyzeAiImageSchema.safeParse({
    image: `data:image/jpeg;base64,${'A'.repeat(MAX_BASE64_IMAGE_LENGTH)}`,
  });
  assert.equal(tooBig.success, false);
});

test('checkRateLimit enforces per-key window and resets after expiry', () => {
  resetRateLimitStore();
  assert.equal(checkRateLimit('user:1', 2, 60_000, 1000).allowed, true);
  assert.equal(checkRateLimit('user:1', 2, 60_000, 2000).allowed, true);

  const blocked = checkRateLimit('user:1', 2, 60_000, 3000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfterSec, 58);

  // Different key is unaffected; original key recovers after window passes.
  assert.equal(checkRateLimit('user:2', 2, 60_000, 3000).allowed, true);
  assert.equal(checkRateLimit('user:1', 2, 60_000, 62_000).allowed, true);
});

test('getZonedCurrentWeek returns Monday–Sunday in the user time zone', () => {
  // 2026-12-30T03:30:00Z is Wed 2026-12-30 10:00 in Asia/Yangon (+06:30).
  const midWeek = getZonedCurrentWeek(
    new Date('2026-12-30T03:30:00.000Z'),
    'Asia/Yangon'
  );
  assert.deepEqual(
    midWeek.days.map((d) => d.label),
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  );
  assert.equal(midWeek.days[0].date, '2026-12-28');
  assert.equal(midWeek.days[6].date, '2027-01-03');
  assert.equal(midWeek.elapsedDays, 3);
  assert.equal(midWeek.yesterdayKey, '2026-12-29');
  assert.equal(midWeek.startDate.toISOString(), '2026-12-27T17:30:00.000Z');
  assert.equal(midWeek.endDate.toISOString(), '2026-12-30T17:30:00.000Z');

  // 2026-12-27T18:00:00Z is already Mon 2026-12-28 00:30 in Asia/Yangon (still Sun in UTC).
  const monday = getZonedCurrentWeek(
    new Date('2026-12-27T18:00:00.000Z'),
    'Asia/Yangon'
  );
  assert.equal(monday.days[0].date, '2026-12-28');
  assert.equal(monday.elapsedDays, 1);
  assert.equal(monday.yesterdayKey, '2026-12-27');
  assert.equal(monday.queryStartDate.toISOString(), '2026-12-26T17:30:00.000Z');

  // Sunday in UTC ends the Mon–Sun week with all 7 days elapsed.
  const sunday = getZonedCurrentWeek(
    new Date('2026-12-27T10:00:00.000Z'),
    'UTC'
  );
  assert.equal(sunday.days[0].date, '2026-12-21');
  assert.equal(sunday.days[6].date, '2026-12-27');
  assert.equal(sunday.elapsedDays, 7);
});
