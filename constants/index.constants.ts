import { Gender } from '@/app/generated/prisma/enums';

const GENDERS = [
  { label: Gender.male, value: Gender.male },
  { label: Gender.female, value: Gender.female },
];

export { GENDERS };
