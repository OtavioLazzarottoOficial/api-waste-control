-- Duplicate names must be resolved explicitly before applying this migration.
BEGIN;
CREATE UNIQUE INDEX "categories_name_key" ON "categories"("name");
CREATE UNIQUE INDEX "foods_name_key" ON "foods"("name");

ALTER TABLE "mealItens" DROP CONSTRAINT "mealItens_meal_id_fkey";
ALTER TABLE "mealItens" ADD CONSTRAINT "mealItens_meal_id_fkey"
  FOREIGN KEY ("meal_id") REFERENCES "meals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "wastes" DROP CONSTRAINT "wastes_meal_item_id_fkey";
ALTER TABLE "wastes" ADD CONSTRAINT "wastes_meal_item_id_fkey"
  FOREIGN KEY ("meal_item_id") REFERENCES "mealItens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX "wastes_created_at_id_idx" ON "wastes"("created_at" DESC, "id" DESC);
COMMIT;
