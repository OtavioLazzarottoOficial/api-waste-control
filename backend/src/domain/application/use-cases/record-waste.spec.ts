import { RecordWasteUseCase } from './record-waste';
import { ReasonType } from '@/domain/enterprise/entities/waste';
import { vi } from 'vitest';

it('rejects invalid quantities before accessing persistence', async () => {
  const recorder = { record: vi.fn().mockResolvedValue('ok'), remove: vi.fn(), change: vi.fn() };
  const sut = new RecordWasteUseCase(recorder);
  expect(await sut.execute('id', 0, ReasonType.LEFTOVER)).toBe('invalid');
  expect(await sut.execute('id', 1.001, ReasonType.LEFTOVER)).toBe('invalid');
  expect(recorder.record).not.toHaveBeenCalled();
  expect(await sut.execute('id', 1.25, ReasonType.LEFTOVER)).toBe('ok');
});
