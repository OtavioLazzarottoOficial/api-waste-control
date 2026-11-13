import { UseCaseError } from '@/core/erros/use-case-error';

export class InvalidDatesError extends Error implements UseCaseError {
  constructor() {
    super('O período deve ser válido e não pode exceder 366 dias.');
  }
}
