import { UseCaseError } from '@/core/erros/use-case-error';

export class InvalidWeekStartError extends Error implements UseCaseError {
  constructor() {
    super(
      'A semana deve começar em uma segunda-feira (data no formato AAAA-MM-DD).',
    );
  }
}
