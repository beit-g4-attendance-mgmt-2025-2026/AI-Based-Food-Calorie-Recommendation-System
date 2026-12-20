ALTER TABLE "food_logs" ADD COLUMN "name" TEXT;

UPDATE "food_logs"
SET "name" = 'Untitled meal'
WHERE "name" IS NULL;

ALTER TABLE "food_logs" ALTER COLUMN "name" SET NOT NULL;
