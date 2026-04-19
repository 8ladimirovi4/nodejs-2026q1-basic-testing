const mockAxiosInstance = {
  get: jest.fn(),
};

jest.mock('lodash', () => {
  const originalModule = jest.requireActual<typeof import('lodash')>('lodash');
  return {
    ...originalModule,
    throttle: (fn: (...args: unknown[]) => unknown) => fn,
  };
});

import axios from 'axios';
import { throttledGetDataFromApi } from './index';

describe('throttledGetDataFromApi', () => {
  let createSpy: jest.SpyInstance;

  beforeEach(() => {
    createSpy = jest
      .spyOn(axios, 'create')
      .mockReturnValue(mockAxiosInstance as never);
    mockAxiosInstance.get.mockReset();
  });

  afterEach(() => {
    createSpy.mockRestore();
  });

  test('should create instance with provided base url', async () => {
    mockAxiosInstance.get.mockResolvedValue({ data: {} });
    await throttledGetDataFromApi('/todos/1');
    expect(createSpy).toHaveBeenCalledWith({
      baseURL: 'https://jsonplaceholder.typicode.com',
    });
  });

  test('should perform request to correct provided url', async () => {
    mockAxiosInstance.get.mockResolvedValue({ data: {} });
    await throttledGetDataFromApi('/users/7');
    expect(mockAxiosInstance.get).toHaveBeenCalledWith('/users/7');
  });

  test('should return response data', async () => {
    const responseData = { id: 3, title: 'test' };
    mockAxiosInstance.get.mockResolvedValue({ data: responseData });
    const result = await throttledGetDataFromApi('/posts/3');
    expect(result).toEqual(responseData);
  });
});
