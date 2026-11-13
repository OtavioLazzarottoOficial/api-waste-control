import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BadRequestException, Body, Controller, Post } from "@nestjs/common";
import z from "zod";
import { ZodValidationPipe } from "../pipes/zod-validation-pipe";
import { CreateMealItemUseCase } from "@/domain/application/use-cases/create-meal-item";
import { isValidQuantity } from '@/domain/enterprise/entities/quantity';


const createMealItemBodySchema = z.object({
    mealId: z.uuid(),
    foodId: z.uuid(),
    quantityServed: z.coerce.number().refine(isValidQuantity),
    quantityConsumed: z.coerce.number().refine(isValidQuantity),
})

const BodyValidationPipe = new ZodValidationPipe(createMealItemBodySchema)

type CreateMealItemBodySchema = z.infer<typeof createMealItemBodySchema>


@Controller('/mealItems')
@ApiTags('Meal Items')
@ApiBearerAuth('access-token')
export class CreateMealItemController {
    constructor(private createMealItem: CreateMealItemUseCase) {}

    @Post()
    async handle(@Body(BodyValidationPipe) body : CreateMealItemBodySchema) {
        const 
        {
            foodId, 
            mealId, 
            quantityConsumed, 
            quantityServed
        } = body

        const result = await this.createMealItem.execute({foodId, mealId, quantityConsumed, quantityServed})
        if (result.isLeft()) throw new BadRequestException(result.value.message);
    }
}
