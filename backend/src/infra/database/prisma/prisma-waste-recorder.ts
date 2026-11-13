import { Injectable } from '@nestjs/common';
import { ReasonType as PrismaReasonType } from '@prisma/client';
import { ReasonType } from '@/domain/enterprise/entities/waste';
import { WasteRecorder, RecordWasteResult } from '@/domain/application/services/waste-recorder';
import { PrismaService } from './prisma.service';

@Injectable()
export class PrismaWasteRecorder implements WasteRecorder {
  constructor(private readonly prisma: PrismaService) {}
  async record(mealItemId: string, quantity: number, reason: ReasonType): Promise<RecordWasteResult> {
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.mealItem.updateMany({
        where: { id: mealItemId, quantityConsumed: { gte: quantity } },
        data: { quantityConsumed: { decrement: quantity } },
      });
      if (!updated.count) return (await tx.mealItem.findUnique({ where: { id: mealItemId }, select: { id: true } })) ? 'insufficient' : 'missing';
      await tx.waste.create({ data: { mealItemId, quantity, reason: reason as PrismaReasonType } });
      return 'ok';
    });
  }
}
