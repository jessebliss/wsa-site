-- Public plans, training types, and the intro offering get a slug.
-- Existing names fill the slug so current items work without a manual edit.

ALTER TABLE "plans" ADD COLUMN "slug" TEXT;
ALTER TABLE "training_types" ADD COLUMN "slug" TEXT;

UPDATE "plans"
SET "slug" = trim(both '-' from regexp_replace(lower("name"), '[^a-z0-9]+', '-', 'g'))
WHERE "slug" IS NULL OR "slug" = '';

UPDATE "training_types"
SET "slug" = CASE
  WHEN "offeringKey" = 'intro:qb' THEN 'intro'
  ELSE trim(both '-' from regexp_replace(lower("name"), '[^a-z0-9]+', '-', 'g'))
END
WHERE "slug" IS NULL OR "slug" = '';

UPDATE "plans"
SET "slug" = 'plan-' || substring("id" from 1 for 8)
WHERE "slug" IS NULL OR "slug" = '';

UPDATE "training_types"
SET "slug" = 'training-' || substring("id" from 1 for 8)
WHERE "slug" IS NULL OR "slug" = '';

WITH ranked AS (
  SELECT "id", "slug", row_number() OVER (PARTITION BY "slug" ORDER BY "createdAt", "id") AS n
  FROM "plans"
)
UPDATE "plans" AS plan
SET "slug" = ranked.slug || '-' || ranked.n
FROM ranked
WHERE plan.id = ranked.id AND ranked.n > 1;

WITH ranked AS (
  SELECT
    "id",
    "slug",
    row_number() OVER (
      PARTITION BY "slug"
      ORDER BY CASE WHEN "offeringKey" = 'intro:qb' THEN 0 ELSE 1 END, "createdAt", "id"
    ) AS n
  FROM "training_types"
)
UPDATE "training_types" AS kind
SET "slug" = ranked.slug || '-' || ranked.n
FROM ranked
WHERE kind.id = ranked.id AND ranked.n > 1;

ALTER TABLE "plans" ALTER COLUMN "slug" SET NOT NULL;
ALTER TABLE "training_types" ALTER COLUMN "slug" SET NOT NULL;

CREATE UNIQUE INDEX "plans_slug_key" ON "plans"("slug");
CREATE UNIQUE INDEX "training_types_slug_key" ON "training_types"("slug");
