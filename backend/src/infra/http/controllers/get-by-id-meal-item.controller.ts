import { ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { GetMealItemByIdUseCase } from '@/domain/application/use-cases/get-by-id-meal-item';
import { NotFoundException, Controller, Get, Param } from '@nestjs/common';
import { MealItemPresenter } from '../presenters/mealItem-presenter';

@Controller('/mealItems/:id')
@ApiTags('Meal Items')
@ApiBearerAuth('access-token')
export class GetByIdMealItemController {
  constructor(private getMealItemById: GetMealItemByIdUseCase) {}

  @Get()
  async handle(@Param('id', ParseUUIDPipe) id: string) {
    const result = await this.getMealItemById.execute({ id });

    if (result.isLeft()) {
      throw new NotFoundException();
    }

    return { mealItem: MealItemPresenter.toHttp(result.value.mealItem) };
  }
}
