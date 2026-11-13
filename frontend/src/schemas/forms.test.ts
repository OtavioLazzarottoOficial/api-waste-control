import { describe, expect, it } from 'vitest';
import { userFormZodSchema } from './userFormZodSchema';
import { mealItemFormZodSchema } from './itemMealFormZodSchema';
import { wasteFormZodSchema } from './wasteFormZodSchema';
import { mealFormZodSchema } from './mealFormZodSchema';

describe('form validation', () => {
  it('explains in Portuguese when the meal turn is not selected', () => {
    const result = mealFormZodSchema.safeParse({ date: '2026-11-13', turn: '' });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0].message).toBe('Selecione o turno da refeição: almoço ou jantar.');
    expect(mealFormZodSchema.safeParse({ date: '2026-11-13', turn: 'DINNER' }).success).toBe(true);
    expect(mealFormZodSchema.safeParse({ date: '2026-11-13', turn: 'AFTERNOON' }).success).toBe(true);
  });
  it('validates password byte length for registration', () => {
    const user = { name: 'Pessoa', email: 'user@example.com', password: 'á'.repeat(37) };
    expect(userFormZodSchema.safeParse(user).success).toBe(false);
    expect(userFormZodSchema.safeParse({ ...user, password: '123456' }).success).toBe(true);
  });
  it('rejects impossible and overprecision meal quantities', () => {
    const item = { foodId: '00000000-0000-4000-8000-000000000001', quantityServed: 3, quantityConsumed: 4 };
    expect(mealItemFormZodSchema.safeParse(item).success).toBe(false);
    expect(mealItemFormZodSchema.safeParse({ ...item, quantityServed: 4.001 }).success).toBe(false);
    expect(mealItemFormZodSchema.safeParse({ ...item, quantityServed: 4 }).success).toBe(true);
  });
  it('accepts zero waste and rejects negative quantities', () => {
    const waste = { mealItemId: '00000000-0000-4000-8000-000000000001', quantity: 0, reason: 'LEFTOVER' };
    expect(wasteFormZodSchema.safeParse(waste).success).toBe(true);
    expect(wasteFormZodSchema.safeParse({ ...waste, quantity: -1 }).success).toBe(false);
  });
});
