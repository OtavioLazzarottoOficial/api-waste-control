import { UseCaseError } from '@/core/erros/use-case-error';

export class LastAdminError extends Error implements UseCaseError {
  constructor() {
    super('O sistema precisa manter pelo menos um administrador ativo.');
  }
}
