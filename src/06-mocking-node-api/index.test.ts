jest.mock('path', () => {
  const originalModule = jest.requireActual<typeof import('path')>('path');
  return {
    ...originalModule,
    join: jest.fn((...args: string[]) => originalModule.join(...args)),
  };
});

jest.mock('fs', () => ({
  existsSync: jest.fn(),
}));

jest.mock('fs/promises', () => ({
  readFile: jest.fn(),
}));

import { existsSync } from 'fs';
import { readFile } from 'fs/promises';
import path from 'path';
import {
  readFileAsynchronously,
  doStuffByTimeout,
  doStuffByInterval,
} from './index';

const mockExistsSync = jest.mocked(existsSync);
const mockReadFile = jest.mocked(readFile);
const mockJoin = jest.mocked(path.join);

const moduleDir = path.dirname(require.resolve('./index'));

describe('doStuffByTimeout', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  test('should set timeout with provided callback and timeout', () => {
    const setTimeoutSpy = jest.spyOn(global, 'setTimeout');
    const cb = jest.fn();
    doStuffByTimeout(cb, 1000);
    expect(setTimeoutSpy).toHaveBeenCalledWith(cb, 1000);
    setTimeoutSpy.mockRestore();
  });

  test('should call callback only after timeout', () => {
    const cb = jest.fn();
    doStuffByTimeout(cb, 500);
    expect(cb).not.toHaveBeenCalled();
    jest.advanceTimersByTime(500);
    expect(cb).toHaveBeenCalledTimes(1);
    jest.advanceTimersByTime(500);
    expect(cb).toHaveBeenCalledTimes(1);
  });
});

describe('doStuffByInterval', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  test('should set interval with provided callback and timeout', () => {
    const setIntervalSpy = jest.spyOn(global, 'setInterval');
    const cb = jest.fn();
    doStuffByInterval(cb, 1000);
    expect(setIntervalSpy).toHaveBeenCalledWith(cb, 1000);
    setIntervalSpy.mockRestore();
  });

  test('should call callback multiple times after multiple intervals', () => {
    const cb = jest.fn();
    doStuffByInterval(cb, 300);
    expect(cb).not.toHaveBeenCalled();
    jest.advanceTimersByTime(300);
    expect(cb).toHaveBeenCalledTimes(1);
    jest.advanceTimersByTime(300);
    expect(cb).toHaveBeenCalledTimes(2);
    jest.advanceTimersByTime(300);
    expect(cb).toHaveBeenCalledTimes(3);
  });
});

describe('readFileAsynchronously', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should call join with pathToFile', async () => {
    mockExistsSync.mockReturnValue(false);
    await readFileAsynchronously('foo.txt');
    expect(mockJoin).toHaveBeenCalledWith(moduleDir, 'foo.txt');
  });

  test('should return null if file does not exist', async () => {
    mockExistsSync.mockReturnValue(false);
    const result = await readFileAsynchronously('missing.txt');
    expect(result).toBeNull();
    expect(mockReadFile).not.toHaveBeenCalled();
  });

  test('should return file content if file exists', async () => {
    const relativePath = 'exists.txt';
    const fullPath = path.join(moduleDir, relativePath);
    mockExistsSync.mockReturnValue(true);
    mockReadFile.mockResolvedValue(Buffer.from('file contents'));
    const result = await readFileAsynchronously(relativePath);
    expect(result).toBe('file contents');
    expect(mockReadFile).toHaveBeenCalledWith(fullPath);
  });
});
