import { UseCaseError } from '@/core/erros/use-case-error';

export class WasteMealItemChangeError extends Error implements UseCaseError {
  constructor() {
    super('Não é possível mover um desperdício para outro item da refeição.');
  }
}
