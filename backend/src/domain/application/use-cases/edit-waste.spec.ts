import { InMemoryWastesRepository } from '../../../../test/repositories/in-memory-wastes-repository';
import { InMemoryMealItensRepository } from '../../../../test/repositories/in-memory-meal-itens-repository';
import { InMemoryWasteRecorder } from '../../../../test/services/in-memory-waste-recorder';
import { EditWasteUseCase } from './edit-waste';
import { makeWaste } from '../../../../test/factories/make-waste';
import { makeMealItem } from '../../../../test/factories/make-meal-item';
import { ReasonType, Waste } from '@/domain/enterprise/entities/waste';
import { MealItem } from '@/domain/enterprise/entities/meal-item';
import { InsufficientQuantityError } from './errors/insufficient-quantity-error';
import { WasteMealItemChangeError } from './errors/waste-meal-item-change-error';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';

let wastes: InMemoryWastesRepository;
let mealItems: InMemoryMealItensRepository;
let sut: EditWasteUseCase;
let item: MealItem;
let waste: Waste;

describe('Edit Waste', () => {
  beforeEach(async () => {
    wastes = new InMemoryWastesRepository();
    mealItems = new InMemoryMealItensRepository();
    sut = new EditWasteUseCase(
      wastes,
      new InMemoryWasteRecorder(wastes, mealItems),
    );
    item = makeMealItem({ quantityServed: 5000, quantityConsumed: 3800 });
    await mealItems.create(item);
    waste = makeWaste({
      mealItemId: item.id,
      quantity: 1200,
      reason: ReasonType.LEFTOVER,
    });
    await wastes.create(waste);
  });

  it('increases the quantity within the balance', async () => {
    const result = await sut.execute({
      wasteId: waste.id.toString(),
      quantity: 1500,
    });
    expect(result.isRight()).toBe(true);
    expect(waste.quantity).toBe(1500);
    expect(item.quantityConsumed).toBe(3500);
  });

  it('decreases the quantity and returns the difference to the item', async () => {
    await sut.execute({ wasteId: waste.id.toString(), quantity: 1000 });
    expect(waste.quantity).toBe(1000);
    expect(item.quantityConsumed).toBe(4000);
  });

  it('refuses an increase above the balance without changing anything', async () => {
    item.quantityConsumed = 100;
    const result = await sut.execute({
      wasteId: waste.id.toString(),
      quantity: 1500,
    });
    expect(result.value).toBeInstanceOf(InsufficientQuantityError);
    expect(waste.quantity).toBe(1200);
    expect(item.quantityConsumed).toBe(100);
  });

  it('changes only the reason without touching the balance', async () => {
    await sut.execute({
      wasteId: waste.id.toString(),
      reason: ReasonType.ERROR_PREPARATION,
    });
    expect(waste.reason).toBe(ReasonType.ERROR_PREPARATION);
    expect(item.quantityConsumed).toBe(3800);
  });

  it('accepts the same meal item but refuses moving to another one', async () => {
    expect(
      (
        await sut.execute({
          wasteId: waste.id.toString(),
          mealItemId: item.id.toString(),
          quantity: 1300,
        })
      ).isRight(),
    ).toBe(true);
    const result = await sut.execute({
      wasteId: waste.id.toString(),
      mealItemId: 'other-item',
      quantity: 1,
    });
    expect(result.value).toBeInstanceOf(WasteMealItemChangeError);
    expect(waste.quantity).toBe(1300);
  });

  it('rejects invalid quantities and unknown wastes', async () => {
    expect(
      (
        await sut.execute({ wasteId: waste.id.toString(), quantity: -1 })
      ).isLeft(),
    ).toBe(true);
    expect(waste.quantity).toBe(1200);
    expect(
      (await sut.execute({ wasteId: 'missing', quantity: 1 })).value,
    ).toBeInstanceOf(ResourceNotFoundError);
  });
});
