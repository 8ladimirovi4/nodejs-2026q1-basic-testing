import { simpleCalculator, Action } from './index';

describe('simpleCalculator', () => {
  test.each([
    { a: 2, b: 3, action: Action.Add, expected: 5 },
    { a: 1, b: 2, action: Action.Add, expected: 3 },
    { a: 10, b: 4, action: Action.Subtract, expected: 6 },
    { a: 6, b: 7, action: Action.Multiply, expected: 42 },
    { a: 20, b: 5, action: Action.Divide, expected: 4 },
    { a: 2, b: 4, action: Action.Exponentiate, expected: 16 },
  ])(
    'should return $expected for $a $action $b',
    ({ a, b, action, expected }) => {
      expect(simpleCalculator({ a, b, action })).toBe(expected);
    },
  );

  test.each([
    { a: 1, b: 2, action: '%' },
    { a: 3, b: 4, action: 'invalid' },
  ])(
    'should return null for invalid action (a=$a, b=$b, action=$action)',
    ({ a, b, action }) => {
      expect(simpleCalculator({ a, b, action })).toBeNull();
    },
  );

  test.each([
    { a: '1', b: 2, action: Action.Add },
    { a: 1, b: '2', action: Action.Add },
    { a: null, b: 2, action: Action.Add },
    { a: 1, b: undefined, action: Action.Add },
  ])('should return null for invalid arguments', ({ a, b, action }) => {
    expect(simpleCalculator({ a, b, action })).toBeNull();
  });
});
