'use client';

import { Button } from '@/components/ui/button';
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ACTIVITY_LEVELS,
  GENDERS,
  WEIGHT_GOAL,
} from '@/constants/index.constants';
import SaveUserProfile from '@/lib/actions/SaveUserProfile.action';
import { CurrentUser } from '@/lib/actions/user.action';
import {
  UserProfileData,
  UserProfileFormValues,
  userProfileSchema,
} from '@/schema/userProfileSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

export function ProfileForm({ user }: { user?: CurrentUser }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const form = useForm<UserProfileFormValues, unknown, UserProfileData>({
    resolver: zodResolver(userProfileSchema),
    defaultValues: {
      age: user?.age?.toString() ?? '',
      height: user?.height?.toString() ?? '',
      weight: user?.weight?.toString() ?? '',
      gender: user?.gender ?? 'male',
      activity_level: user?.activityLevel ?? 'lightly_active',
      weight_goal: user?.weightGoal ?? 'maintain',
    },
  });

  function onSubmit(data: UserProfileData) {
    setServerError(null);

    startTransition(async () => {
      const result = await SaveUserProfile({
        age: String(data.age),
        height: String(data.height),
        weight: String(data.weight),
        gender: data.gender,
        activity_level: data.activity_level,
        weight_goal: data.weight_goal,
      });

      if (!user) {
        if (result.success) {
          toast.success('Profile updated successfully');
          router.push('/dashboard');
          return;
        }
      } else {
        if (result.success) {
          toast.success('Profile updated successfully');
          router.push('/profile');
          return;
        }
      }

      const details = result.details as Record<string, string[]> | null;

      Object.entries(details ?? {}).forEach(([field, messages]) => {
        if (messages?.[0]) {
          form.setError(field as keyof UserProfileFormValues, {
            type: 'server',
            message: messages[0],
          });
        }
      });

      setServerError(result.message ?? 'Unable to save your profile');
    });
  }
  function handleCancel() {
    form.reset({
      age: user?.age?.toString() ?? '',
      height: user?.height?.toString() ?? '',
      weight: user?.weight?.toString() ?? '',
      gender: user?.gender ?? 'male',
      activity_level: user?.activityLevel ?? 'lightly_active',
      weight_goal: user?.weightGoal ?? 'maintain',
    });

    setServerError(null);
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="w-full">
      <FieldGroup>
        <div className="w-full  grid md:grid-cols-2 grid-cols-1 gap-4">
          <Controller
            name="age"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="form-age">Age</FieldLabel>
                <Input
                  {...field}
                  id="form-age"
                  aria-invalid={fieldState.invalid}
                  placeholder="Enter your age"
                  autoComplete="off"
                  className="bg-[#EAF3E9]"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name="height"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="form-height">Height(cm)</FieldLabel>
                <Input
                  {...field}
                  id="form-height"
                  aria-invalid={fieldState.invalid}
                  placeholder="Enter your height"
                  autoComplete="off"
                  className="bg-[#EAF3E9]"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name="weight"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="form-weight">Weight(lb)</FieldLabel>
                <Input
                  {...field}
                  id="form-weight"
                  aria-invalid={fieldState.invalid}
                  placeholder="Enter your weight"
                  autoComplete="off"
                  className="bg-[#EAF3E9]"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name="gender"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldContent>
                  <FieldLabel htmlFor="form-rhf-select-gender">
                    Gender
                  </FieldLabel>

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </FieldContent>
                <Select
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger
                    id="form-rhf-select-gender"
                    aria-invalid={fieldState.invalid}
                    aria-labelledby="gender-label"
                    className="min-w-30 bg-[#EAF3E9] uppercase cursor-pointerx"
                  >
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent position="item-aligned">
                    <SelectSeparator />
                    {GENDERS.map((gender) => (
                      <SelectItem
                        key={gender.value}
                        value={gender.value}
                        className="uppercase cursor-pointer"
                      >
                        {gender.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
        </div>
        <div className="flex gap-2 ">
          <Controller
            name="activity_level"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Activity Level</FieldLabel>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
                  {ACTIVITY_LEVELS.map((activity_lvl) => {
                    const Icon = activity_lvl.icon;
                    const isSelected = field.value === activity_lvl.value;

                    return (
                      <button
                        key={activity_lvl.value}
                        type="button"
                        onClick={() => field.onChange(activity_lvl.value)}
                        aria-pressed={isSelected}
                        className={`flex flex-col w-full min-w-0 items-center justify-between gap-2 rounded-2xl border p-1  cursor-pointer transition-colors text-xs ${
                          isSelected
                            ? 'border-[#56da2b] bg-[#EAF3E9] text-[#56da2b]'
                            : 'border-input hover:bg-accent'
                        }`}
                      >
                        <Icon size={20} />
                        <span>{activity_lvl.label}</span>
                      </button>
                    );
                  })}
                </div>

                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>
        {/* weight goal  */}
        <div className="flex gap-2 ">
          <Controller
            name="weight_goal"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Goal</FieldLabel>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
                  {WEIGHT_GOAL.map((weight_goal) => {
                    const Icon = weight_goal.icon;
                    const isSelected = field.value === weight_goal.value;

                    return (
                      <button
                        key={weight_goal.value}
                        type="button"
                        onClick={() => field.onChange(weight_goal.value)}
                        aria-pressed={isSelected}
                        className={`flex flex-col w-full min-w-0 items-center justify-between gap-2 rounded-2xl border p-1  cursor-pointer transition-colors text-xs ${
                          isSelected
                            ? 'border-[#56da2b] bg-[#EAF3E9] text-[#56da2b]'
                            : 'border-input hover:bg-accent'
                        }`}
                      >
                        <Icon size={20} />
                        <span>{weight_goal.label}</span>
                      </button>
                    );
                  })}
                </div>

                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>

        <Field orientation="horizontal">
          {serverError ? (
            <p role="alert" className="text-sm text-destructive">
              {serverError}
            </p>
          ) : null}
          <Button
            onClick={handleCancel}
            type="button"
            variant="outline"
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant={'outline'}
            disabled={isPending}
            className="cursor-pointer bg-[#56da2b] text-white font-semibold hover:bg-[#a1ee87] hover:text-white"
          >
            {isPending ? 'Saving...' : 'Save Profile Settings'}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
