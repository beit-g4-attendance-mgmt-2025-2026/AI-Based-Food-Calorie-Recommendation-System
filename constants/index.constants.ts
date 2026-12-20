import {
  ActivityLevel,
  Gender,
  MealType,
  WeightGoal,
} from '@/app/generated/prisma/enums';
import {
  Armchair,
  Coffee,
  Cookie,
  Dumbbell,
  Footprints,
  Moon,
  PersonStanding,
  Scale,
  Sun,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

const GENDERS = [
  { label: Gender.male, value: Gender.male },
  { label: Gender.female, value: Gender.female },
];

const ACTIVITY_LEVELS = [
  {
    label: 'Sedentary',
    value: ActivityLevel.sedentary,
    icon: Armchair,
  },
  {
    label: 'Lightly Active',
    value: ActivityLevel.lightly_active,
    icon: PersonStanding,
  },
  {
    label: 'Moderately Active',
    value: ActivityLevel.moderately_active,
    icon: Footprints,
  },
  { label: 'Very Active', value: ActivityLevel.very_active, icon: Dumbbell },
];

const WEIGHT_GOAL = [
  {
    label: 'Lose',
    value: WeightGoal.lose,
    icon: TrendingDown,
  },
  {
    label: 'Maintain',
    value: WeightGoal.maintain,
    icon: Scale,
  },
  {
    label: 'Gain',
    value: WeightGoal.gain,
    icon: TrendingUp,
  },
];

const MEAL_TYPES = [
  {
    label: 'Breakfast',
    value: MealType.breakfast,
    icon: Coffee,
  },
  {
    label: 'Lunch',
    value: MealType.lunch,
    icon: Sun,
  },
  {
    label: 'Dinner',
    value: MealType.dinner,
    icon: Moon,
  },
  {
    label: 'Snack',
    value: MealType.snack,
    icon: Cookie,
  },
];

export { ACTIVITY_LEVELS, GENDERS, MEAL_TYPES, WEIGHT_GOAL };
