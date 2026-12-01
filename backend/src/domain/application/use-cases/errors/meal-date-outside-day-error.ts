import { UseCaseError } from '@/core/erros/use-case-error';

export class MealDateOutsideDayError extends Error implements UseCaseError {
  constructor() {
    super('A data da refeição não corresponde ao dia escolhido do cardápio.');
  }
}
