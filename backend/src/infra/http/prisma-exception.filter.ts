import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Response } from 'express';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const errors: Record<string, [number, string]> = {
      P2002: [409, 'Já existe um registro com esses dados.'],
      P2003: [409, 'Operação impedida por um registro relacionado ou referência inválida.'],
      P2025: [404, 'Registro não encontrado.'],
    };
    const [statusCode, message] = errors[exception.code] ?? [500, 'Erro interno do servidor.'];
    response.status(statusCode).json({ statusCode, message });
  }
}
