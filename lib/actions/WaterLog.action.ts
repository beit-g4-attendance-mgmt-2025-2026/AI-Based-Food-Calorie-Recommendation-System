'use server';

import { auth } from '@/auth';
import GetUserAction from '@/lib/actions/user.action';
import prisma from '@/lib/prisma';
import { handleActionErrorResponse } from '@/lib/response';
import {
  getZonedDateRanges,
  getZonedDateRangesForKey,
  resolveTimeZone,
} from '@/lib/utils';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { z } from 'zod';

const addWaterSchema = z.object({
  amountMl: z.number().int().min(50).max(2000),
});

type GetWaterResult = {
  success: boolean;
  data?: { totalMl: number; entryCount: number } | null;
  message?: string;
  details?: object | null;
};

type AddWaterResult = {
  success: boolean;
  data?: { amountMl: number } | null;
  message?: string;
  details?: object | null;
};

type UndoWaterResult = {
  success: boolean;
  data?: {
    removedAmountMl: number;
    totalMl: number;
    entryCount: number;
  } | null;
  message?: string;
  details?: object | null;
};

export const GetWaterAction = cache(
  async (selectedDateKey?: string): Promise<GetWaterResult> => {
    try {
      const currentUser = await GetUserAction();

      if (!currentUser.success || !currentUser.data?.user.id) {
        return {
          success: false,
          message: currentUser.message ?? 'User is not authenticated',
          details: currentUser.details ?? null,
        };
      }

      const timeZone = resolveTimeZone((await cookies()).get('tz')?.value);
      const dateRanges = selectedDateKey
        ? getZonedDateRangesForKey(selectedDateKey, timeZone)
        : getZonedDateRanges(new Date(), timeZone);

      const summary = await prisma.waterLog.aggregate({
        where: {
          userId: currentUser.data.user.id,
          createdAt: {
            gte: dateRanges.startOfToday,
            lt: dateRanges.startOfTomorrow,
          },
        },
        _sum: { amountMl: true },
        _count: { _all: true },
      });

      return {
        success: true,
        data: {
          totalMl: summary._sum.amountMl ?? 0,
          entryCount: summary._count._all,
        },
      };
    } catch (error) {
      return handleActionErrorResponse(error);
    }
  }
);

export async function AddWaterLogAction(
  amountMl: number
): Promise<AddWaterResult> {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        message: 'User is not authenticated',
        details: null,
      };
    }

    const parsed = addWaterSchema.parse({ amountMl });

    await prisma.waterLog.create({
      data: {
        userId: session.user.id,
        amountMl: parsed.amountMl,
      },
    });

    revalidatePath('/dashboard');

    return {
      success: true,
      data: { amountMl: parsed.amountMl },
    };
  } catch (error) {
    return handleActionErrorResponse(error);
  }
}

export async function UndoLastWaterLogAction(): Promise<UndoWaterResult> {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        message: 'User is not authenticated',
        details: null,
      };
    }

    const userId = session.user.id;
    const timeZone = resolveTimeZone((await cookies()).get('tz')?.value);
    const { startOfToday, startOfTomorrow } = getZonedDateRanges(
      new Date(),
      timeZone
    );
    const todayFilter = {
      userId,
      createdAt: {
        gte: startOfToday,
        lt: startOfTomorrow,
      },
    };

    const result = await prisma.$transaction(async (transaction) => {
      const latest = await transaction.waterLog.findFirst({
        where: todayFilter,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        select: { id: true, amountMl: true },
      });

      if (!latest) return null;

      const deleted = await transaction.waterLog.deleteMany({
        where: { id: latest.id, userId },
      });

      if (deleted.count === 0) return null;

      const summary = await transaction.waterLog.aggregate({
        where: todayFilter,
        _sum: { amountMl: true },
        _count: { _all: true },
      });

      return {
        removedAmountMl: latest.amountMl,
        totalMl: summary._sum.amountMl ?? 0,
        entryCount: summary._count._all,
      };
    });

    if (!result) {
      return {
        success: false,
        message: 'No water entries logged today to undo.',
        details: null,
      };
    }

    revalidatePath('/dashboard');

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    return handleActionErrorResponse(error);
  }
}
