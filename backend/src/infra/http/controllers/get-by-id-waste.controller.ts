import { ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { GetWasteByIdUseCase } from "@/domain/application/use-cases/get-by-id-waste";
import { NotFoundException, Controller, Get, Param } from "@nestjs/common";
import { WastePresenter } from "../presenters/waste-presenter";

@Controller('/wastes/:id')
@ApiTags('Wastes')
@ApiBearerAuth('access-token')
export class GetByIdWasteController {
    constructor(private getWasteById: GetWasteByIdUseCase) {}

    @Get()
    async handle(@Param('id', ParseUUIDPipe) id: string) {
        const result = await this.getWasteById.execute({id})

        if(result.isLeft()) {
            throw new NotFoundException()
        }

        return { waste: WastePresenter.toHttp(result.value.waste) }
    }
}