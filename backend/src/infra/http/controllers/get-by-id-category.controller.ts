import { ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { GetCategoryByIdUseCase } from "@/domain/application/use-cases/get-by-id-category";
import { NotFoundException, Controller, Get, Param } from "@nestjs/common";
import { CategoryPresenter } from "../presenters/category-presenter";


@Controller('/categories/:id')
@ApiTags('Categories')
@ApiBearerAuth('access-token')
export class GetByIdCategoryController {
    constructor(private getCategoryById: GetCategoryByIdUseCase) {}

    @Get()
    async handle(@Param('id', ParseUUIDPipe) id: string) {
        const result = await this.getCategoryById.execute({id})

        if(result.isLeft()) {
            throw new NotFoundException()
        }

        return { category: CategoryPresenter.toHttp(result.value.category) }
    }
}