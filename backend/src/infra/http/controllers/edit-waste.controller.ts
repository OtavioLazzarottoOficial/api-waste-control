import { ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BadRequestException, Body, Controller, HttpCode, Param, Post, Put } from "@nestjs/common";
import z from "zod";
import { ZodValidationPipe } from "../pipes/zod-validation-pipe";
import { ReasonType as PrismaReasonType } from "@prisma/client";
import { ReasonType } from "@/domain/enterprise/entities/waste";
import { EditWasteUseCase } from "@/domain/application/use-cases/edit-waste";
import { isValidQuantity } from '@/domain/enterprise/entities/quantity';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { InsufficientQuantityError } from '@/domain/application/use-cases/errors/insufficient-quantity-error';


const editWasteBodySchema = z.object({
    mealItemId: z.uuid().optional(),
    quantity: z.number().refine(isValidQuantity).optional(),
    reason: z.enum(PrismaReasonType).optional(),
})

const BodyValidationPipe = new ZodValidationPipe(editWasteBodySchema)

type EditWasteBodySchema = z.infer<typeof editWasteBodySchema>


@Controller('/wastes/:id')
@ApiTags('Wastes')
@ApiBearerAuth('access-token')
export class EditWasteController {
    constructor(private editWaste: EditWasteUseCase) {}

    @Put()
    @HttpCode(204)
    async handle(
        @Body(BodyValidationPipe) body : EditWasteBodySchema,
        @Param('id', ParseUUIDPipe) wasteId: string
    ) {
        const 
        {
            mealItemId,
            quantity,
            reason
        } = body

        const result = await this.editWaste.execute({
            wasteId,
            mealItemId,
            quantity,
            reason: reason as unknown as ReasonType
        })

        if(result.isLeft()) {
            if (result.value instanceof ResourceNotFoundError) throw new NotFoundException(result.value.message);
            if (result.value instanceof InsufficientQuantityError) throw new ConflictException(result.value.message);
            throw new BadRequestException(result.value.message)
        }
    }
}
