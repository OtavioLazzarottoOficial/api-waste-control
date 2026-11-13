import { BadRequestException, Body, ConflictException, Controller, HttpCode, NotFoundException, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ReasonType as PrismaReasonType } from '@prisma/client';
import { z } from 'zod';
import { ReasonType } from '@/domain/enterprise/entities/waste';
import { RecordWasteUseCase } from '@/domain/application/use-cases/record-waste';
import { ZodValidationPipe } from '../pipes/zod-validation-pipe';

const schema = z.object({ mealItemId: z.uuid(), quantity: z.number(), reason: z.enum(PrismaReasonType) });
@Controller('/wastes')
@ApiTags('Wastes')
@ApiBearerAuth('access-token')
export class RecordWasteController {
  constructor(private readonly recordWaste: RecordWasteUseCase) {}
  @Post('record')
  @HttpCode(201)
  async handle(@Body(new ZodValidationPipe(schema)) body: z.infer<typeof schema>) {
    const result = await this.recordWaste.execute(body.mealItemId, body.quantity, body.reason as ReasonType);
    if (result === 'invalid') throw new BadRequestException('Informe uma quantidade positiva com até duas casas decimais.');
    if (result === 'missing') throw new NotFoundException('Item da refeição não encontrado.');
    if (result === 'insufficient') throw new ConflictException('A quantidade desperdiçada excede a quantidade consumida disponível.');
  }
}
