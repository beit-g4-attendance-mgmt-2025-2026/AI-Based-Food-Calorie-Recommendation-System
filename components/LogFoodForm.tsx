'use client';

import { Button } from '@/components/ui/button';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  LogFoodData,
  LogFoodFormValues,
  logFoodSchema,
} from '@/schema/logFoodSchema';

import { zodResolver } from '@hookform/resolvers/zod';
import { PlusCircleIcon, XIcon } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';

const LogFoodForm = () => {
  const form = useForm<LogFoodFormValues, unknown, LogFoodData>({
    resolver: zodResolver(logFoodSchema),
    defaultValues: {
      foodName: '',
      protein: '',
      carbs: '',
      weight: '',
      fats: '',
      calories: '',
    },
  });

  function onSubmit(data: LogFoodData) {
    console.log(data);
  }
  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="gap-6 mx-auto w-full max-w-2xl space-y-6">
        <div className="grid sm:grid-cols-1 md:grid-cols-2 gap-6">
          {/* left content */}
          <div className="rounded-lg border bg-card p-4">Upload Image</div>
          {/* right content */}
          <div className="rounded-lg border bg-card p-4 space-y-6">
            <div className="flex justify-between">
              <h3 className="font-medium">Identified Ingredients</h3>
              <div className="bg-[#a1ee87] text-white rounded-2xl py-1 px-4 text-xs">
                4 ITEMS
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center bg-[#a1ee87]  rounded-2xl py-1 px-4">
                <div>
                  <h4>Organic Eggs</h4>
                  <span className="text-muted-foreground text-sm">
                    2 large . 140 kcal
                  </span>
                </div>
                <button className="cursor-pointer" type="button">
                  <XIcon className="text-muted-foreground" />
                </button>
              </div>
              <div className="flex justify-between items-center bg-[#a1ee87]  rounded-2xl py-1 px-4 ">
                <div>
                  <h4>Grilled Chicken</h4>
                  <span className="text-muted-foreground text-sm">
                    2 large . 140 kcal
                  </span>
                </div>
                <button className="cursor-pointer" type="button">
                  <XIcon className="text-muted-foreground" />
                </button>
              </div>
              <div className="flex justify-between items-center bg-[#a1ee87]  rounded-2xl py-1 px-4 ">
                <div>
                  <h4>Grilled Chicken</h4>
                  <span className="text-muted-foreground text-sm">
                    2 large . 140 kcal
                  </span>
                </div>
                <button className="cursor-pointer" type="button">
                  <PlusCircleIcon className="text-muted-foreground" />
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-card p-4 rounded-lg">
          <h1>Log Food Details</h1>
          <div className="space-y-4">
            <div className="flex flex-wrap md:flex-nowrap justify-between items-center gap-4">
              <Controller
                name="foodName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor="form-food_name"
                      className="text-muted-foreground text-xs"
                    >
                      FOOD NAME
                    </FieldLabel>
                    <Input
                      {...field}
                      id="form-food_name"
                      aria-invalid={fieldState.invalid}
                      autoComplete="off"
                      className="bg-[#EAF3E9]"
                    />
                    {fieldState.invalid && (
                      <FieldError
                        errors={[fieldState.error]}
                        className="text-xs"
                      />
                    )}
                  </Field>
                )}
              />
              <div className="flex justify-between items-center gap-4">
                <Controller
                  name="protein"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor="form-protein"
                        className="text-muted-foreground text-xs"
                      >
                        PROTEIN(G)
                      </FieldLabel>
                      <Input
                        {...field}
                        id="form-protein"
                        aria-invalid={fieldState.invalid}
                        autoComplete="off"
                        className="bg-[#EAF3E9]"
                      />
                      {fieldState.invalid && (
                        <FieldError
                          errors={[fieldState.error]}
                          className="text-xs"
                        />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  name="carbs"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor="form-carbs"
                        className="text-muted-foreground text-xs"
                      >
                        CARBS(G)
                      </FieldLabel>
                      <Input
                        {...field}
                        id="form-carbs"
                        aria-invalid={fieldState.invalid}
                        autoComplete="off"
                        className="bg-[#EAF3E9]"
                      />
                      {fieldState.invalid && (
                        <FieldError
                          errors={[fieldState.error]}
                          className="text-xs"
                        />
                      )}
                    </Field>
                  )}
                />
              </div>
            </div>
            <div className="flex flex-wrap md:flex-nowrap justify-between items-center gap-4">
              <Controller
                name="weight"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor="form-weight"
                      className="text-muted-foreground text-xs"
                    >
                      WEIGHT(GRAMS)
                    </FieldLabel>
                    <Input
                      {...field}
                      id="form-weight"
                      aria-invalid={fieldState.invalid}
                      autoComplete="off"
                      className="bg-[#EAF3E9]"
                    />
                    {fieldState.invalid && (
                      <FieldError
                        errors={[fieldState.error]}
                        className="text-xs"
                      />
                    )}
                  </Field>
                )}
              />
              <div className="flex justify-between items-center gap-4">
                <Controller
                  name="fats"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor="form-fats"
                        className="text-muted-foreground text-xs"
                      >
                        FATS(G)
                      </FieldLabel>
                      <Input
                        {...field}
                        id="form-fats"
                        aria-invalid={fieldState.invalid}
                        autoComplete="off"
                        className="bg-[#EAF3E9]"
                      />
                      {fieldState.invalid && (
                        <FieldError
                          errors={[fieldState.error]}
                          className="text-xs"
                        />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  name="calories"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor="form-calories"
                        className="text-muted-foreground text-xs"
                      >
                        CALORIES(G)
                      </FieldLabel>
                      <Input
                        {...field}
                        id="form-calories"
                        aria-invalid={fieldState.invalid}
                        autoComplete="off"
                        className="bg-[#EAF3E9]"
                      />
                      {fieldState.invalid && (
                        <FieldError
                          errors={[fieldState.error]}
                          className="text-xs"
                        />
                      )}
                    </Field>
                  )}
                />
              </div>
            </div>
          </div>
        </div>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" className="cursor-pointer">
            Cancel
          </Button>
          <Button
            type="submit"
            variant={'outline'}
            className="cursor-pointer bg-[#56da2b] text-white font-semibold hover:bg-[#a1ee87] hover:text-white"
          >
            Save Entry
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
};

export default LogFoodForm;
