import { PrismaClient } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { initialCatalog, seedInitialCatalog } from './initial-catalog';

describe('initial catalog', () => {
  it('contains 15 categories with 10 distinct foods each', () => {
    const categories = Object.values(initialCatalog);
    const foods = categories.flat();
    expect(categories).toHaveLength(15);
    expect(categories.every((items) => items.length === 10)).toBe(true);
    expect(new Set(foods).size).toBe(150);
  });

  it('inserts the catalog once and preserves it on subsequent starts', async () => {
    const tx = {
      $executeRaw: vi.fn().mockResolvedValueOnce(1).mockResolvedValueOnce(1)
        .mockResolvedValueOnce(1).mockResolvedValueOnce(0),
      category: {
        createMany: vi.fn().mockResolvedValue({ count: 1 }),
        findFirstOrThrow: vi.fn().mockResolvedValue({ id: 'category-id' }),
      },
      food: { createMany: vi.fn().mockResolvedValue({ count: 10 }) },
    };
    const prisma = {
      $transaction: vi.fn(async (callback) => callback(tx)),
    } as unknown as PrismaClient;
    await seedInitialCatalog(prisma);
    await seedInitialCatalog(prisma);
    expect(tx.category.createMany).toHaveBeenCalledTimes(15);
    expect(tx.food.createMany).toHaveBeenCalledTimes(15);
    expect(tx.food.createMany).toHaveBeenCalledWith(expect.objectContaining({ skipDuplicates: true }));
  });
});
