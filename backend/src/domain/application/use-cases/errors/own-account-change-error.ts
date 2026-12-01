import { UseCaseError } from '@/core/erros/use-case-error';

export class OwnAccountChangeError extends Error implements UseCaseError {
  constructor() {
    super('Você não pode desativar nem alterar o perfil da sua própria conta.');
  }
}
