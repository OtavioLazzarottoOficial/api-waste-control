import { WastesRepository } from '../repositories/wastes-repository';
import { ReasonType } from '@/domain/enterprise/entities/waste';
import { Injectable } from '@nestjs/common';
import { left, Either, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';
import { isValidQuantity } from '@/domain/enterprise/entities/quantity';
import { InvalidQuantityError } from './errors/invalid-quantity-error';
import { WasteRecorder } from '../services/waste-recorder';
import { InsufficientQuantityError } from './errors/insufficient-quantity-error';
import { WasteMealItemChangeError } from './errors/waste-meal-item-change-error';

interface EditWasteUseCaseRequest {
  wasteId: string;
  mealItemId?: string;
  quantity?: number;
  reason?: ReasonType;
}

type EditWasteUseCaseResponse = Either<
  | ResourceNotFoundError
  | InvalidQuantityError
  | InsufficientQuantityError
  | WasteMealItemChangeError,
  {}
>;

@Injectable()
export class EditWasteUseCase {
  constructor(
    private wastesRepository: WastesRepository,
    private wasteRecorder: WasteRecorder,
  ) {}

  async execute({
    wasteId,
    mealItemId,
    quantity,
    reason,
  }: EditWasteUseCaseRequest): Promise<EditWasteUseCaseResponse> {
    if (quantity !== undefined && !isValidQuantity(quantity))
      return left(new InvalidQuantityError());

    const waste = await this.wastesRepository.findById(wasteId);
    if (!waste) return left(new ResourceNotFoundError());

    // O campo é aceito apenas quando igual ao atual (o frontend o reenvia).
    if (mealItemId && mealItemId !== waste.mealItemId.toString()) {
      return left(new WasteMealItemChangeError());
    }

    const result = await this.wasteRecorder.change(wasteId, {
      quantity,
      reason,
    });
    if (result === 'missing') return left(new ResourceNotFoundError());
    if (result === 'insufficient') return left(new InsufficientQuantityError());
    return right({});
  }
}
