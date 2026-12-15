export type CategoryId = 'food' | 'animals' | 'nature' | 'home' | 'colours';

export interface Category {
  id: CategoryId;
  /** Finnish name shown in the category picker. */
  name: string;
}

export interface Card {
  /** The Finnish word shown on the front of the card. */
  fi: string;
  /** The English translation revealed on request. */
  en: string;
  category: CategoryId;
}
