jest.mock('lodash', () => {
  const actual = jest.requireActual<typeof import('lodash')>('lodash');
  return {
    ...actual,
    random: jest.fn(),
  };
});

import { random } from 'lodash';
import {
  getBankAccount,
  InsufficientFundsError,
  TransferFailedError,
  SynchronizationFailedError,
} from './index';

const mockRandom = jest.mocked(random);

describe('BankAccount', () => {
  beforeEach(() => {
    mockRandom.mockReset();
  });

  test('should create account with initial balance', () => {
    const account = getBankAccount(100);
    expect(account.getBalance()).toBe(100);
  });

  test('should throw InsufficientFundsError error when withdrawing more than balance', () => {
    const account = getBankAccount(50);
    expect(() => account.withdraw(51)).toThrow(new InsufficientFundsError(50));
    expect(account.getBalance()).toBe(50);
  });

  test('should throw error when transferring more than balance', () => {
    const from = getBankAccount(10);
    const to = getBankAccount(0);
    expect(() => from.transfer(20, to)).toThrow(InsufficientFundsError);
    expect(from.getBalance()).toBe(10);
    expect(to.getBalance()).toBe(0);
  });

  test('should throw error when transferring to the same account', () => {
    const account = getBankAccount(100);
    expect(() => account.transfer(10, account)).toThrow(TransferFailedError);
    expect(account.getBalance()).toBe(100);
  });

  test('should deposit money', () => {
    const account = getBankAccount(80);
    account.deposit(25);
    expect(account.getBalance()).toBe(105);
  });

  test('should withdraw money', () => {
    const account = getBankAccount(100);
    account.withdraw(40);
    expect(account.getBalance()).toBe(60);
  });

  test('should transfer money', () => {
    const from = getBankAccount(100);
    const to = getBankAccount(20);
    from.transfer(30, to);
    expect(from.getBalance()).toBe(70);
    expect(to.getBalance()).toBe(50);
  });

  test('fetchBalance should return number in case if request did not failed', async () => {
    mockRandom.mockReturnValueOnce(42).mockReturnValueOnce(1);
    const account = getBankAccount(0);
    await expect(account.fetchBalance()).resolves.toBe(42);
  });

  test('should set new balance if fetchBalance returned number', async () => {
    mockRandom.mockReturnValueOnce(77).mockReturnValueOnce(1);
    const account = getBankAccount(10);
    await account.synchronizeBalance();
    expect(account.getBalance()).toBe(77);
  });

  test('should throw SynchronizationFailedError if fetchBalance returned null', async () => {
    mockRandom.mockReturnValueOnce(99).mockReturnValueOnce(0);
    const account = getBankAccount(10);
    await expect(account.synchronizeBalance()).rejects.toThrow(
      SynchronizationFailedError,
    );
    expect(account.getBalance()).toBe(10);
  });
});
