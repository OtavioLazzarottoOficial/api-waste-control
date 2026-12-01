import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  ChangeWasteResult,
  RecordWasteResult,
  RemoveWasteResult,
  WasteRecorder,
} from '@/domain/application/services/waste-recorder';
import { ReasonType, Waste } from '@/domain/enterprise/entities/waste';
import { InMemoryMealItensRepository } from '../repositories/in-memory-meal-itens-repository';
import { InMemoryWastesRepository } from '../repositories/in-memory-wastes-repository';

const cents = (value: number) => Math.round(value * 100);

export class InMemoryWasteRecorder implements WasteRecorder {
  constructor(
    private readonly wastes: InMemoryWastesRepository,
    private readonly mealItems: InMemoryMealItensRepository,
  ) {}

  async record(
    mealItemId: string,
    quantity: number,
    reason: ReasonType,
  ): Promise<RecordWasteResult> {
    const item = await this.mealItems.findById(mealItemId);
    if (!item) return 'missing';
    if (cents(item.quantityConsumed) < cents(quantity)) return 'insufficient';
    item.quantityConsumed =
      (cents(item.quantityConsumed) - cents(quantity)) / 100;
    await this.wastes.create(
      Waste.create({
        mealItemId: new UniqueEntityID(mealItemId),
        quantity,
        reason,
      }),
    );
    return 'ok';
  }

  async remove(wasteId: string): Promise<RemoveWasteResult> {
    const waste = await this.wastes.findById(wasteId);
    if (!waste) return 'missing';
    const item = await this.mealItems.findById(waste.mealItemId.toString());
    if (item)
      item.quantityConsumed =
        (cents(item.quantityConsumed) + cents(waste.quantity)) / 100;
    await this.wastes.delete(waste);
    return 'ok';
  }

  async change(
    wasteId: string,
    changes: { quantity?: number; reason?: ReasonType },
  ): Promise<ChangeWasteResult> {
    const waste = await this.wastes.findById(wasteId);
    if (!waste) return 'missing';
    if (changes.quantity !== undefined) {
      const item = await this.mealItems.findById(waste.mealItemId.toString());
      const delta = cents(changes.quantity) - cents(waste.quantity);
      if (item) {
        if (delta > cents(item.quantityConsumed)) return 'insufficient';
        item.quantityConsumed = (cents(item.quantityConsumed) - delta) / 100;
      }
      waste.quantity = changes.quantity;
    }
    if (changes.reason) waste.reason = changes.reason;
    await this.wastes.save(waste);
    return 'ok';
  }
}
