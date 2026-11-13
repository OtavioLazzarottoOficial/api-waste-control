import { Injectable } from '@nestjs/common';
import { Either, right, left } from '@/core/either';
import { WastesRepository } from '../repositories/wastes-repository';
import { PdfGenerator } from '../services/pdf-generator';
import { InvalidDatesError } from './errors/invalid-dates-error';
import { ReportTooLargeError } from './errors/report-too-large-error';
import { MAX_REPORT_RECORDS } from '../services/report-limits';

interface GenerateWasteReportUseCaseRequest {
  startDate: Date;
  endDate: Date;
}

type GenerateWasteReportUseCaseResponse = Either<
  InvalidDatesError | ReportTooLargeError,
  {
    pdf: Buffer;
  }
>;

@Injectable()
export class GenerateWasteReportUseCase {
  constructor(
    private wastesRepository: WastesRepository,
    private pdfGenerator: PdfGenerator,
  ) {}

  async execute({
    startDate,
    endDate,
  }: GenerateWasteReportUseCaseRequest): Promise<GenerateWasteReportUseCaseResponse> {
    if (!Number.isFinite(startDate.getTime()) || !Number.isFinite(endDate.getTime()) || startDate > endDate || endDate.getTime() - startDate.getTime() >= 366 * 24 * 60 * 60 * 1000) {
      return left(new InvalidDatesError());
    }

    const wastes = await this.wastesRepository.findManyWithDetailsByDateRange(
      startDate,
      new Date(endDate.getTime() + 24 * 60 * 60 * 1000),
    );

    if (wastes.length > MAX_REPORT_RECORDS) return left(new ReportTooLargeError());

    const pdf = await this.pdfGenerator.generateWasteReport(wastes, {
      startDate,
      endDate,
    });

    return right({
      pdf,
    });
  }
}
