import type {Card, CategoryId} from '../types';

export const words: Card[] = [
  {fi: 'omena', en: 'apple', category: 'food'},
  {fi: 'kirja', en: 'book', category: 'home'},
  {fi: 'koira', en: 'dog', category: 'animals'},
  {fi: 'aurinko', en: 'sun', category: 'nature'},
  {fi: 'vesi', en: 'water', category: 'food'},

  // Food and drink
  {fi: 'leipä', en: 'bread', category: 'food'},
  {fi: 'maito', en: 'milk', category: 'food'},
  {fi: 'juusto', en: 'cheese', category: 'food'},
  {fi: 'kala', en: 'fish', category: 'food'},
  {fi: 'peruna', en: 'potato', category: 'food'},
  {fi: 'kahvi', en: 'coffee', category: 'food'},
  {fi: 'tee', en: 'tea', category: 'food'},
  {fi: 'muna', en: 'egg', category: 'food'},
  {fi: 'banaani', en: 'banana', category: 'food'},
  {fi: 'porkkana', en: 'carrot', category: 'food'},

  // Animals
  {fi: 'kissa', en: 'cat', category: 'animals'},
  {fi: 'hevonen', en: 'horse', category: 'animals'},
  {fi: 'lehmä', en: 'cow', category: 'animals'},
  {fi: 'lintu', en: 'bird', category: 'animals'},
  {fi: 'karhu', en: 'bear', category: 'animals'},
  {fi: 'susi', en: 'wolf', category: 'animals'},
  {fi: 'kettu', en: 'fox', category: 'animals'},
  {fi: 'jänis', en: 'hare', category: 'animals'},
  {fi: 'hiiri', en: 'mouse', category: 'animals'},
  {fi: 'lammas', en: 'sheep', category: 'animals'},

  // Nature
  {fi: 'puu', en: 'tree', category: 'nature'},
  {fi: 'metsä', en: 'forest', category: 'nature'},
  {fi: 'järvi', en: 'lake', category: 'nature'},
  {fi: 'meri', en: 'sea', category: 'nature'},
  {fi: 'lumi', en: 'snow', category: 'nature'},
  {fi: 'sade', en: 'rain', category: 'nature'},
  {fi: 'tuuli', en: 'wind', category: 'nature'},
  {fi: 'kuu', en: 'moon', category: 'nature'},
  {fi: 'tähti', en: 'star', category: 'nature'},
  {fi: 'kivi', en: 'stone', category: 'nature'},

  // Home
  {fi: 'talo', en: 'house', category: 'home'},
  {fi: 'ovi', en: 'door', category: 'home'},
  {fi: 'ikkuna', en: 'window', category: 'home'},
  {fi: 'pöytä', en: 'table', category: 'home'},
  {fi: 'tuoli', en: 'chair', category: 'home'},
  {fi: 'sänky', en: 'bed', category: 'home'},
  {fi: 'avain', en: 'key', category: 'home'},
  {fi: 'lamppu', en: 'lamp', category: 'home'},
  {fi: 'keittiö', en: 'kitchen', category: 'home'},

  // Colours
  {fi: 'punainen', en: 'red', category: 'colours'},
  {fi: 'sininen', en: 'blue', category: 'colours'},
  {fi: 'vihreä', en: 'green', category: 'colours'},
  {fi: 'keltainen', en: 'yellow', category: 'colours'},
  {fi: 'musta', en: 'black', category: 'colours'},
  {fi: 'valkoinen', en: 'white', category: 'colours'},
  {fi: 'ruskea', en: 'brown', category: 'colours'},
  {fi: 'harmaa', en: 'grey', category: 'colours'},
];

/** The words in a category, or every word when category is null. */
export function wordsInCategory(category: CategoryId | null): Card[] {
  return category === null
    ? words
    : words.filter(word => word.category === category);
}
