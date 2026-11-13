import { ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Param,
  Put,
} from '@nestjs/common';
import z from 'zod';
import { ZodValidationPipe } from '../pipes/zod-validation-pipe';
import { EditMealItemUseCase } from '@/domain/application/use-cases/edit-meal-item';
import { isValidQuantity } from '@/domain/enterprise/entities/quantity';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';
import { NotFoundException } from '@nestjs/common';

const editMealItemBodySchema = z.object({
  mealId: z.uuid().optional(),
  foodId: z.uuid().optional(),
  quantityServed: z.coerce.number().refine(isValidQuantity).optional(),
  quantityConsumed: z.coerce.number().refine(isValidQuantity).optional(),
});

const BodyValidationPipe = new ZodValidationPipe(editMealItemBodySchema);

type EditMealItemBodySchema = z.infer<typeof editMealItemBodySchema>;

@Controller('/mealItems/:id')
@ApiTags('Meal Items')
@ApiBearerAuth('access-token')
export class EditMealItemController {
  constructor(private editMealItem: EditMealItemUseCase) {}

  @Put()
  @HttpCode(204)
  async handle(
    @Body(BodyValidationPipe) body: EditMealItemBodySchema,
    @Param('id', ParseUUIDPipe) mealItemId: string,
  ) {
    const { foodId, mealId, quantityConsumed, quantityServed } = body;

    const result = await this.editMealItem.execute({
      foodId,
      mealId,
      quantityConsumed,
      quantityServed,
      mealItemId,
    });

    if (result.isLeft()) {
      if (result.value instanceof ResourceNotFoundError) throw new NotFoundException(result.value.message);
      throw new BadRequestException(result.value.message);
    }
  }
}
