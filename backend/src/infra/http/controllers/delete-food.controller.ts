import { NotFoundException } from '@nestjs/common';
import { ParseUUIDPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DeleteFoodUseCase } from "@/domain/application/use-cases/delete-food";
import { Controller, Delete, HttpCode, Param } from "@nestjs/common";


@Controller('/foods/:foodId')
@ApiTags('Foods')
export class DeleteFoodController {
  constructor(private deleteFood: DeleteFoodUseCase) {}

  @Delete()
  @HttpCode(204)
  async handle(@Param('foodId', ParseUUIDPipe) foodId: string) {
    const result = await this.deleteFood.execute({ foodId });
    if (result.isLeft()) throw new NotFoundException(result.value.message);
  }
}
