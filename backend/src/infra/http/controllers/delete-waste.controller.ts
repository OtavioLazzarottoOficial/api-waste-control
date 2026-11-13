import { NotFoundException } from '@nestjs/common';
import { ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DeleteWasteUseCase } from "@/domain/application/use-cases/delete-waste";
import { Controller, Delete, HttpCode, Param } from "@nestjs/common";


@Controller('/wastes/:wasteId')
@ApiTags('Wastes')
@ApiBearerAuth('access-token')
export class DeleteWasteController {
  constructor(private deleteWaste: DeleteWasteUseCase) {}

  @Delete()
  @HttpCode(204)
  async handle(@Param('wasteId', ParseUUIDPipe) wasteId: string) {
    const result = await this.deleteWaste.execute({ wasteId });
    if (result.isLeft()) throw new NotFoundException(result.value.message);
  }
}
