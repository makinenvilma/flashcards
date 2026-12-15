import {words} from '../src/data/words';
import {categories} from '../src/data/categories';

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

test('every word belongs to a known category', () => {
  const ids = categories.map(category => category.id);
  for (const word of words) {
    expect(ids).toContain(word.category);
  }
});

test('every category has at least one word', () => {
  for (const category of categories) {
    expect(words.some(word => word.category === category.id)).toBe(true);
  }
});
