import { ReasonType } from '@/domain/enterprise/entities/waste';

export type RecordWasteResult = 'ok' | 'missing' | 'insufficient';
export type RemoveWasteResult = 'ok' | 'missing';
export type ChangeWasteResult = 'ok' | 'missing' | 'insufficient';

/**
 * Mantém o saldo de `quantityConsumed` do item da refeição coerente com os
 * desperdícios registrados. Cada operação deve ser atômica.
 */
export abstract class WasteRecorder {
  /** Cria o desperdício e reduz o consumido do item na mesma quantidade. */
  abstract record(
    mealItemId: string,
    quantity: number,
    reason: ReasonType,
  ): Promise<RecordWasteResult>;

  /** Exclui o desperdício e devolve a quantidade ao consumido do item. */
  abstract remove(wasteId: string): Promise<RemoveWasteResult>;

  /** Altera quantidade e/ou motivo, ajustando o consumido pela diferença. */
  abstract change(
    wasteId: string,
    changes: { quantity?: number; reason?: ReasonType },
  ): Promise<ChangeWasteResult>;
}
