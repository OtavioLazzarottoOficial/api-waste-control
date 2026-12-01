import { UseCaseError } from '@/core/erros/use-case-error';

export class WeeklyMenuAlreadyExistsError
  extends Error
  implements UseCaseError
{
  constructor() {
    super('Já existe um cardápio para esta semana.');
  }
}
