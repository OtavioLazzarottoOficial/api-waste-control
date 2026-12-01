-- Cardápio semanal (RF20): associa refeições cadastradas aos dias da semana.
CREATE TABLE "weekly_menus" (
    "id" TEXT NOT NULL,
    "week_start" DATE NOT NULL,
    "title" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "user_id" TEXT NOT NULL,
    CONSTRAINT "weekly_menus_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "weekly_menu_entries" (
    "id" TEXT NOT NULL,
    "weekly_menu_id" TEXT NOT NULL,
    "meal_id" TEXT NOT NULL,
    "weekday" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "weekly_menu_entries_pkey" PRIMARY KEY ("id"),
    -- 0 = segunda-feira ... 6 = domingo
    CONSTRAINT "weekly_menu_entries_weekday_check" CHECK ("weekday" BETWEEN 0 AND 6)
);

CREATE UNIQUE INDEX "weekly_menus_week_start_key" ON "weekly_menus"("week_start");
CREATE INDEX "weekly_menu_entries_meal_id_idx" ON "weekly_menu_entries"("meal_id");
CREATE UNIQUE INDEX "weekly_menu_entries_weekly_menu_id_meal_id_key" ON "weekly_menu_entries"("weekly_menu_id", "meal_id");

ALTER TABLE "weekly_menus" ADD CONSTRAINT "weekly_menus_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "weekly_menu_entries" ADD CONSTRAINT "weekly_menu_entries_weekly_menu_id_fkey" FOREIGN KEY ("weekly_menu_id") REFERENCES "weekly_menus"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "weekly_menu_entries" ADD CONSTRAINT "weekly_menu_entries_meal_id_fkey" FOREIGN KEY ("meal_id") REFERENCES "meals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
