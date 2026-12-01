import { UseCaseError } from '@/core/erros/use-case-error';

export class MealAlreadyInMenuError extends Error implements UseCaseError {
  constructor() {
    super('Esta refeição já está no cardápio.');
  }
}
