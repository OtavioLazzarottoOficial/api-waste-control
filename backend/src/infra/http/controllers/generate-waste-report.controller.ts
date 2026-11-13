import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import {
  BadRequestException,
  Controller,
  Get,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import z from 'zod';
import { ZodValidationPipe } from '../pipes/zod-validation-pipe';
import { GenerateWasteReportUseCase } from '@/domain/application/use-cases/generate-waste-report';
import { RequireRoles } from '@/infra/auth/roles.guard';
import { Roles } from '@/domain/enterprise/entities/user';

const generateWasteReportQuerySchema = z.object({
  startDate: z.iso.date().transform((date) => new Date(`${date}T00:00:00.000Z`)),
  endDate: z.iso.date().transform((date) => new Date(`${date}T00:00:00.000Z`)),
});

type GenerateWasteReportQuerySchema = z.infer<
  typeof generateWasteReportQuerySchema
>;

const queryValidationPipe = new ZodValidationPipe(
  generateWasteReportQuerySchema,
);

@Controller('/wastes')
@ApiTags('Wastes')
@ApiBearerAuth('access-token')
export class GenerateWasteReportController {
  constructor(private generateWasteReport: GenerateWasteReportUseCase) {}

  @Get('/report')
  @RequireRoles(Roles.ADMIN)
  async handle(
    @Query(queryValidationPipe) query: GenerateWasteReportQuerySchema,
    @Res() res: Response,
  ) {
    const { startDate, endDate } = query;

    const result = await this.generateWasteReport.execute({
      startDate,
      endDate,
    });

    if (result.isLeft()) {
      throw new BadRequestException(result.value.message);
    }

    const { pdf } = result.value;

    const formattedStart = startDate.toISOString().split('T')[0];
    const formattedEnd = endDate.toISOString().split('T')[0];

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="relatorio-desperdicio-${formattedStart}-a-${formattedEnd}.pdf"`,
    );

    res.send(pdf);
  }
}
