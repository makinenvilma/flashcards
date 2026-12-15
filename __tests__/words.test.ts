import {words} from '../src/data/words';

test('every word has a Finnish word and a translation', () => {
  for (const word of words) {
    expect(word.fi.trim()).not.toBe('');
    expect(word.en.trim()).not.toBe('');
  }
});

test('the deck has no duplicate Finnish words', () => {
  const finnish = words.map(word => word.fi);
  expect(new Set(finnish).size).toBe(finnish.length);
});
