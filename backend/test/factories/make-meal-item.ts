import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { MealItem } from '@/domain/enterprise/entities/meal-item';

export function makeMealItem(
  override: Partial<MealItem> = {},
  id?: UniqueEntityID,
) {
  const mealItem = MealItem.create(
    {
      mealId: new UniqueEntityID(),
      foodId: new UniqueEntityID(),
      quantityServed: 100,
      quantityConsumed: 50,
      ...override,
    },
    id,
  );

  return mealItem
}
