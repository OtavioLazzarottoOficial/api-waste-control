import { NotFoundException } from '@nestjs/common';
import { ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DeleteMealItemUseCase } from "@/domain/application/use-cases/delete-meal-item";
import { Controller, Delete, HttpCode, Param } from "@nestjs/common";


@Controller('/mealItems/:mealItemId')
@ApiTags('Meal Items')
@ApiBearerAuth('access-token')
export class DeleteMealItemController {
  constructor(private deleteMealItem: DeleteMealItemUseCase) {}

  @Delete()
  @HttpCode(204)
  async handle(@Param('mealItemId', ParseUUIDPipe) mealItemId: string) {
    const result = await this.deleteMealItem.execute({ mealItemId });
    if (result.isLeft()) throw new NotFoundException(result.value.message);
  }
}
