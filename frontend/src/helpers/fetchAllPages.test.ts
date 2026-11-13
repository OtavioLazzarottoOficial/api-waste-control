import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fetchAllPages } from './fetchAllPages';
import { api } from './api';

vi.mock('./api', () => ({ api: { get: vi.fn() } }));

describe('fetchAllPages', () => {
  beforeEach(() => vi.resetAllMocks());
  it('loads subsequent pages and combines the results', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({ data: { items: Array.from({ length: 20 }, (_, id) => ({ id })) } })
      .mockResolvedValueOnce({ data: { items: [{ id: 20 }] } });
    const items = await fetchAllPages<{ id: number }>('/items', 'items');
    expect(items).toHaveLength(21);
    expect(api.get).toHaveBeenNthCalledWith(2, '/items', { params: { page: 2 } });
  });
  it('propagates request failures rather than returning an empty list', async () => {
    vi.mocked(api.get).mockRejectedValue(new Error('offline'));
    await expect(fetchAllPages('/items', 'items')).rejects.toThrow('offline');
  });
});
