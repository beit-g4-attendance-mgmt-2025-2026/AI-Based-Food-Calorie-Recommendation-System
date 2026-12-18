type ProfileFields = {
  gender: string | null;
  age: number | null;
  height: number | null;
  weight: number | null;
  activityLevel: string | null;
  weightGoal: string | null;
};

export function isProfileComplete(user: ProfileFields) {
  return Boolean(
    user.gender &&
      user.age !== null &&
      user.height !== null &&
      user.weight !== null &&
      user.activityLevel &&
      user.weightGoal,
  );
}
