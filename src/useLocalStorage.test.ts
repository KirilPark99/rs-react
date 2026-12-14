import { act, renderHook, waitFor } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

const key = 'test-counter';
const isNumber = (value: unknown): value is number => typeof value === 'number';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

it.each(['{', '"not a number"'])('использует начальное значение для записи %s', (stored) => {
  localStorage.setItem(key, stored);
  const { result } = renderHook(() => useLocalStorage(key, 0, isNumber));
  expect(result.current[0]).toBe(0);
});

it('оставляет состояние доступным, если запись в хранилище не удалась', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Storage is full', 'QuotaExceededError');
  });
  const { result } = renderHook(() => useLocalStorage(key, 0, isNumber));
  act(() => result.current[1](1));
  expect(result.current[0]).toBe(1);
  await waitFor(() => expect(result.current[2]).toBe(true));
});
