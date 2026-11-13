import { afterEach, describe, expect, it, vi } from 'vitest';
import { AxiosError, type AxiosAdapter } from 'axios';
import { api } from './api';

describe('session error handling', () => {
  const originalAdapter = api.defaults.adapter;
  afterEach(() => { api.defaults.adapter = originalAdapter; vi.unstubAllGlobals(); });

  function setup() {
    const storage = { getItem: vi.fn(() => 'token'), removeItem: vi.fn() };
    const windowMock = { location: { href: '/dashboard' } };
    vi.stubGlobal('localStorage', storage);
    vi.stubGlobal('window', windowMock);
    api.defaults.adapter = (async (config) => {
      throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, {
        data: {}, status: 401, statusText: 'Unauthorized', headers: {}, config,
      });
    }) as AxiosAdapter;
    return { storage, windowMock };
  }

  it('keeps the login screen and token on invalid credentials', async () => {
    const { storage, windowMock } = setup();
    await expect(api.post('/sessions', {})).rejects.toThrow();
    expect(storage.removeItem).not.toHaveBeenCalled();
    expect(windowMock.location.href).toBe('/dashboard');
  });

  it('clears an expired authenticated session', async () => {
    const { storage, windowMock } = setup();
    await expect(api.get('/meals')).rejects.toThrow();
    expect(storage.removeItem).toHaveBeenCalledWith('token');
    expect(windowMock.location.href).toBe('/');
  });
});
