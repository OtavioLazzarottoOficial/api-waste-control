import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { InMemoryWastesRepository } from '../../../../test/repositories/in-memory-wastes-repository';
import { InMemoryMealItensRepository } from '../../../../test/repositories/in-memory-meal-itens-repository';
import { InMemoryWasteRecorder } from '../../../../test/services/in-memory-waste-recorder';
import { DeleteWasteUseCase } from './delete-waste';
import { makeWaste } from '../../../../test/factories/make-waste';
import { makeMealItem } from '../../../../test/factories/make-meal-item';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';

let wastes: InMemoryWastesRepository;
let mealItems: InMemoryMealItensRepository;
let sut: DeleteWasteUseCase;

describe('Delete Waste', () => {
  beforeEach(() => {
    wastes = new InMemoryWastesRepository();
    mealItems = new InMemoryMealItensRepository();
    sut = new DeleteWasteUseCase(new InMemoryWasteRecorder(wastes, mealItems));
  });

  it('deletes the waste and restores the consumed quantity of the item', async () => {
    const item = makeMealItem({ quantityServed: 5000, quantityConsumed: 3800 });
    await mealItems.create(item);
    await wastes.create(
      makeWaste(
        { mealItemId: item.id, quantity: 1200 },
        new UniqueEntityID('waste-1'),
      ),
    );

    const result = await sut.execute({ wasteId: 'waste-1' });

    expect(result.isRight()).toBe(true);
    expect(wastes.items).toHaveLength(0);
    expect(item.quantityConsumed).toBe(5000);
  });

  it('returns not found without changing items', async () => {
    const item = makeMealItem({ quantityConsumed: 50 });
    await mealItems.create(item);

    const result = await sut.execute({ wasteId: 'missing' });

    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
    expect(item.quantityConsumed).toBe(50);
  });
});
