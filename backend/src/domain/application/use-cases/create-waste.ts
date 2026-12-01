import { ReasonType } from '@/domain/enterprise/entities/waste';
import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { isValidQuantity } from '@/domain/enterprise/entities/quantity';
import { InvalidQuantityError } from './errors/invalid-quantity-error';
import { WasteRecorder } from '../services/waste-recorder';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';
import { InsufficientQuantityError } from './errors/insufficient-quantity-error';

interface CreateWasteUseCaseRequest {
  mealItemId: string;
  quantity: number;
  reason: ReasonType;
}

type CreateWasteUseCaseResponse = Either<
  InvalidQuantityError | ResourceNotFoundError | InsufficientQuantityError,
  {}
>;

/** Endpoint legado `POST /wastes`: aplica a mesma regra de saldo de `POST /wastes/record`. */
@Injectable()
export class CreateWasteUseCase {
  constructor(private wasteRecorder: WasteRecorder) {}

  async execute({
    mealItemId,
    quantity,
    reason,
  }: CreateWasteUseCaseRequest): Promise<CreateWasteUseCaseResponse> {
    if (!isValidQuantity(quantity) || quantity <= 0)
      return left(new InvalidQuantityError());
    const result = await this.wasteRecorder.record(
      mealItemId,
      quantity,
      reason,
    );
    if (result === 'missing') return left(new ResourceNotFoundError());
    if (result === 'insufficient') return left(new InsufficientQuantityError());
    return right({});
  }
}
