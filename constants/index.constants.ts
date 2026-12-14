import { ActivityLevel, Gender } from '@/app/generated/prisma/enums';
import { UserIcon } from '@/components/icons/UserIcon';

const GENDERS = [
  { label: Gender.male, value: Gender.male },
  { label: Gender.female, value: Gender.female },
];

const ACTIVITY_LEVELS = [
  { label: 'Sedentary', value: ActivityLevel.lightly_active, icon: UserIcon },
  {
    label: 'Lightly Active',
    value: ActivityLevel.moderately_active,
    icon: UserIcon,
  },
  {
    label: 'Moderately Active',
    value: ActivityLevel.sedentary,
    icon: UserIcon,
  },
  { label: 'Very Active', value: ActivityLevel.very_active, icon: UserIcon },
];

export { ACTIVITY_LEVELS, GENDERS };
