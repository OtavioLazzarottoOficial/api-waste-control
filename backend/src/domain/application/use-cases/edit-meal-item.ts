import { MealItensRepository } from '../repositories/meal-item-repository';
import { UniqueEntityID } from '../../../core/entities/unique-entity-id';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';
import { Injectable } from '@nestjs/common';
import { isValidQuantity } from '@/domain/enterprise/entities/quantity';
import { InvalidQuantityError } from './errors/invalid-quantity-error';
import { QuantityConsumedLessThanQuantityServedError } from './errors/quantity-consumed-less-than-quantity-consumed';

interface EditMealItemUseCaseRequest {
  mealItemId: string;
  mealId?: string;
  foodId?: string;
  quantityServed?: number;
  quantityConsumed?: number;
}

type EditMealItemUseCaseResponse = Either<ResourceNotFoundError | InvalidQuantityError | QuantityConsumedLessThanQuantityServedError, {}>;

@Injectable()
export class EditMealItemUseCase {
  constructor(private mealItensRepository: MealItensRepository) {}

  async execute({
    mealItemId,
    mealId,
    foodId,
    quantityServed,
    quantityConsumed,
  }: EditMealItemUseCaseRequest): Promise<EditMealItemUseCaseResponse> {
    const mealItem = await this.mealItensRepository.findById(mealItemId);

    if (!mealItem) {
      return left(new ResourceNotFoundError());
    }

    const served = quantityServed ?? mealItem.quantityServed;
    const consumed = quantityConsumed ?? mealItem.quantityConsumed;
    if (!isValidQuantity(served) || !isValidQuantity(consumed)) return left(new InvalidQuantityError());
    if (consumed > served) return left(new QuantityConsumedLessThanQuantityServedError());

    if (mealId) {
      mealItem.mealId = new UniqueEntityID(mealId);
    }

    if (foodId) {
      mealItem.foodId = new UniqueEntityID(foodId);
    }

    if (quantityServed !== undefined) {
      mealItem.quantityServed = quantityServed;
    }

    if (quantityConsumed !== undefined) {
      mealItem.quantityConsumed = quantityConsumed;
    }

    await this.mealItensRepository.save(mealItem);

    return right({});
  }
}
