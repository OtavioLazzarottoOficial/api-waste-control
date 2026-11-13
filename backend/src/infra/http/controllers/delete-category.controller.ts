import { NotFoundException } from '@nestjs/common';
import { ParseUUIDPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DeleteCategoryUseCase } from '@/domain/application/use-cases/delete-category';
import { Controller, Delete, HttpCode, Param } from '@nestjs/common';

@Controller('/categories/:categoryId')
@ApiTags('Categories')
export class DeleteCategoryController {
  constructor(private deleteCategory: DeleteCategoryUseCase) {}

  @Delete()
  @HttpCode(204)
  async handle(@Param('categoryId', ParseUUIDPipe) categoryId: string) {
    const result = await this.deleteCategory.execute({ categoryId });
    if (result.isLeft()) throw new NotFoundException(result.value.message);
  }
}
