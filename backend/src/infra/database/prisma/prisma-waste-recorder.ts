import { Injectable } from '@nestjs/common';
import { Prisma, ReasonType as PrismaReasonType } from '@prisma/client';
import { ReasonType } from '@/domain/enterprise/entities/waste';
import {
  ChangeWasteResult,
  RecordWasteResult,
  RemoveWasteResult,
  WasteRecorder,
} from '@/domain/application/services/waste-recorder';
import { PrismaService } from './prisma.service';

type LockedWaste = { meal_item_id: string; quantity: Prisma.Decimal };

@Injectable()
export class PrismaWasteRecorder implements WasteRecorder {
  constructor(private readonly prisma: PrismaService) {}

  async record(
    mealItemId: string,
    quantity: number,
    reason: ReasonType,
  ): Promise<RecordWasteResult> {
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.mealItem.updateMany({
        where: { id: mealItemId, quantityConsumed: { gte: quantity } },
        data: { quantityConsumed: { decrement: quantity } },
      });
      if (!updated.count) {
        const exists = await tx.mealItem.findUnique({
          where: { id: mealItemId },
          select: { id: true },
        });
        return exists ? 'insufficient' : 'missing';
      }
      await tx.waste.create({
        data: { mealItemId, quantity, reason: reason as PrismaReasonType },
      });
      return 'ok';
    });
  }

  async remove(wasteId: string): Promise<RemoveWasteResult> {
    return this.prisma.$transaction(async (tx) => {
      const waste = await this.lock(tx, wasteId);
      if (!waste) return 'missing';
      await tx.waste.delete({ where: { id: wasteId } });
      await tx.mealItem.update({
        where: { id: waste.meal_item_id },
        data: { quantityConsumed: { increment: waste.quantity } },
      });
      return 'ok';
    });
  }

  async change(
    wasteId: string,
    changes: { quantity?: number; reason?: ReasonType },
  ): Promise<ChangeWasteResult> {
    return this.prisma.$transaction(async (tx) => {
      const waste = await this.lock(tx, wasteId);
      if (!waste) return 'missing';

      if (changes.quantity !== undefined) {
        const delta = new Prisma.Decimal(changes.quantity).minus(
          waste.quantity,
        );
        if (delta.greaterThan(0)) {
          const updated = await tx.mealItem.updateMany({
            where: { id: waste.meal_item_id, quantityConsumed: { gte: delta } },
            data: { quantityConsumed: { decrement: delta } },
          });
          if (!updated.count) return 'insufficient';
        } else if (delta.lessThan(0)) {
          await tx.mealItem.update({
            where: { id: waste.meal_item_id },
            data: { quantityConsumed: { increment: delta.abs() } },
          });
        }
      }

      await tx.waste.update({
        where: { id: wasteId },
        data: {
          ...(changes.quantity !== undefined
            ? { quantity: changes.quantity }
            : {}),
          ...(changes.reason
            ? { reason: changes.reason as PrismaReasonType }
            : {}),
        },
      });
      return 'ok';
    });
  }

  /** Bloqueia a linha do desperdício até o fim da transação. */
  private async lock(
    tx: Prisma.TransactionClient,
    wasteId: string,
  ): Promise<LockedWaste | null> {
    const rows = await tx.$queryRaw<LockedWaste[]>`
      SELECT "meal_item_id", "quantity" FROM "wastes" WHERE "id" = ${wasteId} FOR UPDATE`;
    return rows[0] ?? null;
  }
}
