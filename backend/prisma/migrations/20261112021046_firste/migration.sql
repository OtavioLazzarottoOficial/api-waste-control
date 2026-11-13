/*
  Warnings:

  - You are about to alter the column `quantity` on the `wastes` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to drop the `users ` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "meals" DROP CONSTRAINT "meals_user_id_fkey";

-- DropForeignKey
ALTER TABLE "wastes" DROP CONSTRAINT "wastes_meal_item_id_fkey";

-- AlterTable
ALTER TABLE "wastes" ALTER COLUMN "quantity" SET DATA TYPE DECIMAL(10,2);

-- DropTable
DROP TABLE "users ";

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "roles" "RolesType" NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "meals" ADD CONSTRAINT "meals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wastes" ADD CONSTRAINT "wastes_meal_item_id_fkey" FOREIGN KEY ("meal_item_id") REFERENCES "mealItens"("id") ON DELETE CASCADE ON UPDATE CASCADE;
