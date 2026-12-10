'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';

export type CurrentUser = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  gender: string | null;
  age: number | null;
  height: number | null;
  weight: number | null;
  activityLevel: string | null;
  bmi: number | null;
  dailyGoal: number | null;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      gender: true,
      age: true,
      height: true,
      weight: true,
      activityLevel: true,
      bmi: true,
      dailyGoal: true,
    },
  });
}
