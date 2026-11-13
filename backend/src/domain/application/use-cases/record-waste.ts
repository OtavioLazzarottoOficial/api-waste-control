import { Injectable } from '@nestjs/common';
import { isValidQuantity } from '@/domain/enterprise/entities/quantity';
import { ReasonType } from '@/domain/enterprise/entities/waste';
import { WasteRecorder } from '../services/waste-recorder';

@Injectable()
export class RecordWasteUseCase {
  constructor(private readonly recorder: WasteRecorder) {}
  async execute(mealItemId: string, quantity: number, reason: ReasonType) {
    if (!isValidQuantity(quantity) || quantity <= 0) return 'invalid' as const;
    return this.recorder.record(mealItemId, quantity, reason);
  }
}
