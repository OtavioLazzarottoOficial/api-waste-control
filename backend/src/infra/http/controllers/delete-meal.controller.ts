import { NotFoundException } from '@nestjs/common';
import { ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DeleteMealUseCase } from "@/domain/application/use-cases/delete-meal";
import { Controller, Delete, HttpCode, Param } from "@nestjs/common";


@Controller('/meals/:mealId')
@ApiTags('Meals')
@ApiBearerAuth('access-token')
export class DeleteMealController {
  constructor(private deleteMeal: DeleteMealUseCase) {}

  @Delete()
  @HttpCode(204)
  async handle(@Param('mealId', ParseUUIDPipe) mealId: string) {
    const result = await this.deleteMeal.execute({ mealId });
    if (result.isLeft()) throw new NotFoundException(result.value.message);
  }
}
