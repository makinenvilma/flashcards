import {shuffle} from '../src/utils/shuffle';

const items = [1, 2, 3, 4, 5, 6, 7, 8];

test('keeps every item exactly once', () => {
  const result = shuffle(items);
  expect(result).toHaveLength(items.length);
  expect([...result].sort((a, b) => a - b)).toEqual(items);
});

test('does not change the input array', () => {
  const input = [...items];
  shuffle(input);
  expect(input).toEqual(items);
});

test('uses the given random function', () => {
  // random() always 0 moves each item to the front in turn.
  expect(shuffle([1, 2, 3, 4], () => 0)).toEqual([2, 3, 4, 1]);
  // random() just below 1 swaps each item with itself.
  expect(shuffle([1, 2, 3, 4], () => 0.999)).toEqual([1, 2, 3, 4]);
});

test('handles empty and single-item lists', () => {
  expect(shuffle([])).toEqual([]);
  expect(shuffle(['a'])).toEqual(['a']);
});

test('produces every order of three items', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 500; i++) {
    seen.add(shuffle(['a', 'b', 'c']).join(''));
  }
  expect(seen.size).toBe(6);
});
