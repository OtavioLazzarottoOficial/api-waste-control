import { ReasonType } from '@/domain/enterprise/entities/waste';
export type RecordWasteResult = 'ok' | 'missing' | 'insufficient';
export abstract class WasteRecorder {
  abstract record(mealItemId: string, quantity: number, reason: ReasonType): Promise<RecordWasteResult>;
}
