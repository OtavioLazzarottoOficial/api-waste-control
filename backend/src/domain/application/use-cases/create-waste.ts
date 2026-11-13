import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ReasonType, Waste } from '@/domain/enterprise/entities/waste';
import { WastesRepository } from '../repositories/wastes-repository';
import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { isValidQuantity } from '@/domain/enterprise/entities/quantity';
import { InvalidQuantityError } from './errors/invalid-quantity-error';

interface CreateWasteUseCaseRequest {
  mealItemId: string;
  quantity: number;
  reason: ReasonType;
}

type CreateWasteUseCaseResponse = Either<
  InvalidQuantityError,
  {
    waste: Waste;
  }
>;

@Injectable()
export class CreateWasteUseCase {
  constructor(private wastesRepository: WastesRepository) {}

  async execute({
    mealItemId,
    quantity,
    reason,
  }: CreateWasteUseCaseRequest): Promise<CreateWasteUseCaseResponse> {
    if (!isValidQuantity(quantity)) return left(new InvalidQuantityError());
    const waste = Waste.create({
      quantity,
      mealItemId: new UniqueEntityID(mealItemId),
      reason,
    });

    await this.wastesRepository.create(waste);

    return right({
      waste,
    });
  }
}
