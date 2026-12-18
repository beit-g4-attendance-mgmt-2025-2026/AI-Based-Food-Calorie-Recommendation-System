'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { PlusCircleIcon, UploadIcon, XIcon } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  logFoodSchema,
  type LogFoodData,
  type LogFoodFormValues,
} from '@/schema/logFoodSchema';

type Ingredient = {
  id: string;
  name: string;
  portion: string;
  nutrition: {
    weight: number;
    protein: number;
    carbs: number;
    fats: number;
    calories: number;
  } | null;
};

const DEMO_INGREDIENTS: Ingredient[] = [
  {
    id: 'rice',
    name: 'Cooked rice',
    portion: '150 g',
    nutrition: {
      weight: 150,
      protein: 4,
      carbs: 42.3,
      fats: 0.4,
      calories: 195,
    },
  },
  {
    id: 'chicken',
    name: 'Chicken',
    portion: '60 g',
    nutrition: {
      weight: 60,
      protein: 18.6,
      carbs: 0,
      fats: 2.2,
      calories: 99,
    },
  },
  {
    id: 'egg',
    name: 'Egg',
    portion: '1 large (50 g)',
    nutrition: {
      weight: 50,
      protein: 6.3,
      carbs: 0.4,
      fats: 4.8,
      calories: 72,
    },
  },
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const DEMO_ANALYSIS_DELAY = 800;
const EMPTY_FORM_VALUES: LogFoodFormValues = {
  foodName: '',
  protein: '',
  carbs: '',
  weight: '',
  fats: '',
  calories: '',
};

const LogFoodForm = () => {
  const form = useForm<LogFoodFormValues, unknown, LogFoodData>({
    resolver: zodResolver(logFoodSchema),
    defaultValues: EMPTY_FORM_VALUES,
  });
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [ingredientName, setIngredientName] = useState('');
  const [ingredientError, setIngredientError] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState('');
  const [analysisStatus, setAnalysisStatus] = useState<
    'idle' | 'analyzing' | 'complete'
  >('idle');
  const [feedback, setFeedback] = useState('');
  const imageInputRef = useRef<HTMLInputElement>(null);
  const analysisTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextIngredientId = useRef(0);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  useEffect(() => {
    return () => {
      if (analysisTimer.current) clearTimeout(analysisTimer.current);
    };
  }, []);

  function onSubmit(data: LogFoodData) {
    setFeedback(
      'The form is valid. This UI-only demo does not save entries yet.'
    );
    console.log(data);
  }

  function addIngredient() {
    const name = ingredientName.trim();
    if (!name) {
      setIngredientError('Enter an ingredient name first.');
      return;
    }

    setIngredients((current) => [
      ...current,
      {
        id: `manual-${nextIngredientId.current++}`,
        name,
        portion: 'Added manually',
        nutrition: null,
      },
    ]);
    setIngredientName('');
    setIngredientError('');
    setFeedback('');
  }

  function updateEstimatedNutrition(nextIngredients: Ingredient[]) {
    const estimated = nextIngredients.reduce(
      (totals, ingredient) => {
        if (!ingredient.nutrition) return totals;

        return {
          weight: totals.weight + ingredient.nutrition.weight,
          protein: totals.protein + ingredient.nutrition.protein,
          carbs: totals.carbs + ingredient.nutrition.carbs,
          fats: totals.fats + ingredient.nutrition.fats,
          calories: totals.calories + ingredient.nutrition.calories,
        };
      },
      { weight: 0, protein: 0, carbs: 0, fats: 0, calories: 0 }
    );
    const hasEstimates = nextIngredients.some(
      (ingredient) => ingredient.nutrition
    );
    const value = (amount: number) =>
      hasEstimates ? String(Number(amount.toFixed(1))) : '';

    form.setValue('weight', value(estimated.weight), { shouldDirty: true });
    form.setValue('protein', value(estimated.protein), { shouldDirty: true });
    form.setValue('carbs', value(estimated.carbs), { shouldDirty: true });
    form.setValue('fats', value(estimated.fats), { shouldDirty: true });
    form.setValue('calories', value(estimated.calories), { shouldDirty: true });
  }

  function startDemoAnalysis() {
    if (analysisTimer.current) clearTimeout(analysisTimer.current);
    setIngredients([]);
    setAnalysisStatus('analyzing');
    form.reset(EMPTY_FORM_VALUES);
    setFeedback('');

    analysisTimer.current = setTimeout(() => {
      const detectedIngredients = DEMO_INGREDIENTS.map((ingredient) => ({
        ...ingredient,
        nutrition: ingredient.nutrition ? { ...ingredient.nutrition } : null,
      }));
      setIngredients(detectedIngredients);
      form.reset({
        foodName: 'Chicken fried rice',
        weight: '260',
        protein: '28.9',
        carbs: '42.7',
        fats: '7.4',
        calories: '366',
      });
      setAnalysisStatus('complete');
      analysisTimer.current = null;
    }, DEMO_ANALYSIS_DELAY);
  }

  function clearImageSelection() {
    if (analysisTimer.current) clearTimeout(analysisTimer.current);
    analysisTimer.current = null;
    setImageFile(null);
    setImagePreviewUrl(null);
    setIngredients([]);
    setIngredientName('');
    setIngredientError('');
    setAnalysisStatus('idle');
    setImageError('');
    setFeedback('');
    nextIngredientId.current = 0;
    form.reset(EMPTY_FORM_VALUES);
    if (imageInputRef.current) imageInputRef.current.value = '';
  }

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setImageError('Choose an image file.');
      event.currentTarget.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError('Choose an image smaller than 5 MB.');
      event.currentTarget.value = '';
      return;
    }

    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
    setImageError('');
    startDemoAnalysis();
  }

  function resetForm() {
    if (analysisTimer.current) clearTimeout(analysisTimer.current);
    analysisTimer.current = null;
    form.reset(EMPTY_FORM_VALUES);
    setIngredients([]);
    setIngredientName('');
    setIngredientError('');
    setImageFile(null);
    setImagePreviewUrl(null);
    setImageError('');
    setAnalysisStatus('idle');
    setFeedback('');
    nextIngredientId.current = 0;
    if (imageInputRef.current) imageInputRef.current.value = '';
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup className="mx-auto w-full max-w-2xl gap-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section
            aria-labelledby="food-image-heading"
            className="space-y-4 rounded-lg border bg-card p-4"
          >
            <h2 id="food-image-heading" className="font-medium">
              Food Image
            </h2>
            {imagePreviewUrl ? (
              <Image
                src={imagePreviewUrl}
                alt={`Preview of ${imageFile?.name ?? 'selected food'}`}
                width={640}
                height={360}
                unoptimized
                className="h-48 w-full rounded-md object-cover"
              />
            ) : (
              <div className="flex min-h-48 items-center justify-center rounded-md border border-dashed bg-muted/30 p-6 text-center text-sm text-muted-foreground">
                Choose a food photo to preview it here. Images are only shown in
                this browser.
              </div>
            )}
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Choose a food image"
              onChange={handleImageChange}
            />
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => imageInputRef.current?.click()}
              >
                <UploadIcon aria-hidden="true" />
                {imageFile ? 'Change image' : 'Choose image'}
              </Button>
              {imageFile && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={clearImageSelection}
                  aria-label="Remove selected image"
                >
                  Remove image
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Demo mode: the selected image is not sent to an AI service.
            </p>
            {imageError && (
              <p role="alert" className="text-sm text-destructive">
                {imageError}
              </p>
            )}
          </section>

          <section
            aria-labelledby="ingredients-heading"
            className="space-y-6 rounded-lg border bg-card p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="ingredients-heading" className="font-medium">
                Identified Ingredients
              </h2>
              <span
                aria-live="polite"
                className="rounded-2xl bg-[#a1ee87] px-4 py-1 text-xs text-white"
              >
                {ingredients.length}{' '}
                {ingredients.length === 1 ? 'ITEM' : 'ITEMS'}
              </span>
            </div>

            {analysisStatus === 'analyzing' && (
              <p role="status" className="text-sm text-muted-foreground">
                Analyzing meal photo…
              </p>
            )}
            {analysisStatus === 'complete' && (
              <p role="status" className="text-sm text-muted-foreground">
                Demo result: these sample ingredients are not based on this
                photo. Nutrition values are estimates.
              </p>
            )}
            {ingredients.length > 0 ? (
              <ul className="space-y-4">
                {ingredients.map((ingredient) => (
                  <li
                    key={ingredient.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[#a1ee87] px-4 py-2"
                  >
                    <div className="min-w-0">
                      <h3 className="wrap-break-word">{ingredient.name}</h3>
                      <span className="text-sm text-muted-foreground">
                        {ingredient.portion}
                        {ingredient.nutrition
                          ? ` · ~${ingredient.nutrition.calories} kcal`
                          : ' · nutrition estimate unavailable'}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${ingredient.name}`}
                      onClick={() => {
                        const nextIngredients = ingredients.filter(
                          (item) => item.id !== ingredient.id
                        );
                        setIngredients(nextIngredients);
                        updateEstimatedNutrition(nextIngredients);
                        setFeedback('');
                      }}
                    >
                      <XIcon aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                {analysisStatus === 'idle'
                  ? 'Upload a meal photo to identify its ingredients.'
                  : analysisStatus === 'analyzing'
                    ? 'Looking for ingredients…'
                    : 'No ingredients left. Add one below if needed.'}
              </p>
            )}

            <div className="space-y-2">
              <FieldLabel htmlFor="new-ingredient">
                Add an ingredient
              </FieldLabel>
              <div className="flex gap-2">
                <Input
                  id="new-ingredient"
                  value={ingredientName}
                  disabled={analysisStatus === 'analyzing'}
                  onChange={(event) => {
                    setIngredientName(event.currentTarget.value);
                    setIngredientError('');
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      addIngredient();
                    }
                  }}
                  placeholder="e.g. Brown rice"
                  aria-invalid={Boolean(ingredientError)}
                  aria-describedby={
                    ingredientError ? 'ingredient-error' : undefined
                  }
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Add ingredient"
                  disabled={analysisStatus === 'analyzing'}
                  onClick={addIngredient}
                >
                  <PlusCircleIcon aria-hidden="true" />
                </Button>
              </div>
              {ingredientError && (
                <p
                  id="ingredient-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {ingredientError}
                </p>
              )}
            </div>
          </section>
        </div>

        <section
          aria-labelledby="food-details-heading"
          className="space-y-4 rounded-lg bg-card p-4"
        >
          <h2 id="food-details-heading" className="font-medium">
            Log Food Details
          </h2>
          <p className="text-sm text-muted-foreground">
            Nutrition is estimated from the currently listed detected
            ingredients. Review and adjust it as needed.
          </p>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Controller
                name="foodName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="form-food-name">FOOD NAME</FieldLabel>
                    <Input
                      {...field}
                      onChange={(event) => {
                        field.onChange(event);
                        setFeedback('');
                      }}
                      id="form-food-name"
                      aria-invalid={fieldState.invalid}
                      aria-describedby={
                        fieldState.error ? 'food-name-error' : undefined
                      }
                      autoComplete="off"
                      className="bg-[#EAF3E9]"
                    />
                    {fieldState.error && (
                      <FieldError
                        id="food-name-error"
                        errors={[fieldState.error]}
                        className="text-xs"
                      />
                    )}
                  </Field>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <Controller
                  name="protein"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="form-protein">
                        PROTEIN (G)
                      </FieldLabel>
                      <Input
                        {...field}
                        onChange={(event) => {
                          field.onChange(event);
                          setFeedback('');
                        }}
                        id="form-protein"
                        type="number"
                        min="0"
                        step="any"
                        inputMode="decimal"
                        aria-invalid={fieldState.invalid}
                        aria-describedby={
                          fieldState.error ? 'protein-error' : undefined
                        }
                        autoComplete="off"
                        className="bg-[#EAF3E9]"
                      />
                      {fieldState.error && (
                        <FieldError
                          id="protein-error"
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
                      <FieldLabel htmlFor="form-carbs">CARBS (G)</FieldLabel>
                      <Input
                        {...field}
                        onChange={(event) => {
                          field.onChange(event);
                          setFeedback('');
                        }}
                        id="form-carbs"
                        type="number"
                        min="0"
                        step="any"
                        inputMode="decimal"
                        aria-invalid={fieldState.invalid}
                        aria-describedby={
                          fieldState.error ? 'carbs-error' : undefined
                        }
                        autoComplete="off"
                        className="bg-[#EAF3E9]"
                      />
                      {fieldState.error && (
                        <FieldError
                          id="carbs-error"
                          errors={[fieldState.error]}
                          className="text-xs"
                        />
                      )}
                    </Field>
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Controller
                name="weight"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="form-weight">
                      WEIGHT (GRAMS)
                    </FieldLabel>
                    <Input
                      {...field}
                      onChange={(event) => {
                        field.onChange(event);
                        setFeedback('');
                      }}
                      id="form-weight"
                      type="number"
                      min="0"
                      step="any"
                      inputMode="decimal"
                      aria-invalid={fieldState.invalid}
                      aria-describedby={
                        fieldState.error ? 'weight-error' : undefined
                      }
                      autoComplete="off"
                      className="bg-[#EAF3E9]"
                    />
                    {fieldState.error && (
                      <FieldError
                        id="weight-error"
                        errors={[fieldState.error]}
                        className="text-xs"
                      />
                    )}
                  </Field>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <Controller
                  name="fats"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="form-fats">FATS (G)</FieldLabel>
                      <Input
                        {...field}
                        onChange={(event) => {
                          field.onChange(event);
                          setFeedback('');
                        }}
                        id="form-fats"
                        type="number"
                        min="0"
                        step="any"
                        inputMode="decimal"
                        aria-invalid={fieldState.invalid}
                        aria-describedby={
                          fieldState.error ? 'fats-error' : undefined
                        }
                        autoComplete="off"
                        className="bg-[#EAF3E9]"
                      />
                      {fieldState.error && (
                        <FieldError
                          id="fats-error"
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
                      <FieldLabel htmlFor="form-calories">
                        CALORIES (KCAL)
                      </FieldLabel>
                      <Input
                        {...field}
                        onChange={(event) => {
                          field.onChange(event);
                          setFeedback('');
                        }}
                        id="form-calories"
                        type="number"
                        min="0"
                        step="any"
                        inputMode="decimal"
                        aria-invalid={fieldState.invalid}
                        aria-describedby={
                          fieldState.error ? 'calories-error' : undefined
                        }
                        autoComplete="off"
                        className="bg-[#EAF3E9]"
                      />
                      {fieldState.error && (
                        <FieldError
                          id="calories-error"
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
        </section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={resetForm}>
            Cancel
          </Button>
          <Button
            type="submit"
            className="bg-[#56da2b] font-semibold text-white hover:bg-[#a1ee87] hover:text-white"
          >
            Save Entry
          </Button>
        </div>
        {feedback && (
          <p role="status" className="text-sm text-muted-foreground">
            {feedback}
          </p>
        )}
      </FieldGroup>
    </form>
  );
};

export default LogFoodForm;
