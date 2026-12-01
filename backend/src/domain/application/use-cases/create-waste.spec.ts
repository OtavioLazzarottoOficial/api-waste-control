import { ReasonType } from '@/domain/enterprise/entities/waste';
import { InMemoryWastesRepository } from '../../../../test/repositories/in-memory-wastes-repository';
import { InMemoryMealItensRepository } from '../../../../test/repositories/in-memory-meal-itens-repository';
import { InMemoryWasteRecorder } from '../../../../test/services/in-memory-waste-recorder';
import { makeMealItem } from '../../../../test/factories/make-meal-item';
import { CreateWasteUseCase } from './create-waste';
import { InsufficientQuantityError } from './errors/insufficient-quantity-error';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';

let wastes: InMemoryWastesRepository;
let mealItems: InMemoryMealItensRepository;
let sut: CreateWasteUseCase;

describe('Create Waste', () => {
  beforeEach(() => {
    wastes = new InMemoryWastesRepository();
    mealItems = new InMemoryMealItensRepository();
    sut = new CreateWasteUseCase(new InMemoryWasteRecorder(wastes, mealItems));
  });

  it('creates the waste and reduces the consumed quantity', async () => {
    const item = makeMealItem({ quantityServed: 5000, quantityConsumed: 5000 });
    await mealItems.create(item);

    const result = await sut.execute({
      mealItemId: item.id.toString(),
      quantity: 1200,
      reason: ReasonType.LEFTOVER,
    });

    expect(result.isRight()).toBe(true);
    expect(wastes.items).toHaveLength(1);
    expect(item.quantityConsumed).toBe(3800);
  });

  it('refuses quantities above the balance', async () => {
    const item = makeMealItem({ quantityConsumed: 500 });
    await mealItems.create(item);

    const result = await sut.execute({
      mealItemId: item.id.toString(),
      quantity: 800,
      reason: ReasonType.LEFTOVER,
    });

    expect(result.value).toBeInstanceOf(InsufficientQuantityError);
    expect(wastes.items).toHaveLength(0);
    expect(item.quantityConsumed).toBe(500);
  });

  it('returns not found for unknown items', async () => {
    const result = await sut.execute({
      mealItemId: 'missing',
      quantity: 1,
      reason: ReasonType.LEFTOVER,
    });
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it.each([-1, 0, 0.001, 100000000])(
    'rejects invalid waste quantity %s',
    async (quantity) => {
      expect(
        (
          await sut.execute({
            mealItemId: '1',
            quantity,
            reason: ReasonType.LEFTOVER,
          })
        ).isLeft(),
      ).toBe(true);
    },
  );
});
