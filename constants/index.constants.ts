import { ActivityLevel, Gender } from '@/app/generated/prisma/enums';
import { Armchair, Dumbbell, Footprints, PersonStanding } from 'lucide-react';

const GENDERS = [
  { label: Gender.male, value: Gender.male },
  { label: Gender.female, value: Gender.female },
];

const ACTIVITY_LEVELS = [
  {
    label: 'Sedentary',
    value: ActivityLevel.lightly_active,
    icon: Armchair,
  },
  {
    label: 'Lightly Active',
    value: ActivityLevel.moderately_active,
    icon: PersonStanding,
  },
  {
    label: 'Moderately Active',
    value: ActivityLevel.sedentary,
    icon: Footprints,
  },
  { label: 'Very Active', value: ActivityLevel.very_active, icon: Dumbbell },
];

export { ACTIVITY_LEVELS, GENDERS };
