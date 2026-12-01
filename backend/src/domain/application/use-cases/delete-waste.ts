import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';
import { Either, left, right } from '@/core/either';
import { Injectable } from '@nestjs/common';
import { WasteRecorder } from '../services/waste-recorder';

interface DeleteWasteUseCaseRequest {
  wasteId: string;
}

type DeleteWasteUseCaseResponse = Either<ResourceNotFoundError, {}>;

@Injectable()
export class DeleteWasteUseCase {
  constructor(private wasteRecorder: WasteRecorder) {}

  async execute({
    wasteId,
  }: DeleteWasteUseCaseRequest): Promise<DeleteWasteUseCaseResponse> {
    const result = await this.wasteRecorder.remove(wasteId);
    if (result === 'missing') return left(new ResourceNotFoundError());
    return right({});
  }
}
