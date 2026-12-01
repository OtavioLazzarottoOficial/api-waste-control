import { UseCaseError } from '@/core/erros/use-case-error';

export class InsufficientQuantityError extends Error implements UseCaseError {
  constructor() {
    super(
      'A quantidade desperdiçada excede a quantidade consumida disponível.',
    );
  }
}
