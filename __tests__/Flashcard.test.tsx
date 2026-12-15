/**
 * @format
 */

import React from 'react';
import {Text} from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import Flashcard from '../src/components/Flashcard';
import type {Card} from '../src/types';

const card: Card = {fi: 'koira', en: 'dog', category: 'animals'};

function renderFlashcard(showTranslation: boolean) {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <Flashcard
        card={card}
        showTranslation={showTranslation}
        onToggleTranslation={() => {}}
        isDarkMode={false}
      />,
    );
  });
  return renderer.root
    .findAllByType(Text)
    .map(node => node.props.children);
}

test('shows the Finnish word', () => {
  expect(renderFlashcard(false)).toContain('koira');
});

test('hides the translation by default', () => {
  expect(renderFlashcard(false)).not.toContain('dog');
});

test('shows the translation when showTranslation is true', () => {
  expect(renderFlashcard(true)).toContain('dog');
});
