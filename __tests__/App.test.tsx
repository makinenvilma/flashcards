/**
 * @format
 */

import React from 'react';
import {Text, TouchableOpacity} from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import {words} from '../src/data/words';

function renderApp() {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  const root = renderer.root;

  const texts = () => root.findAllByType(Text).map(node => node.props.children);

  const press = (label: string) => {
    const button = root
      .findAllByType(TouchableOpacity)
      .find(node =>
        node.findAllByType(Text).some(text => text.props.children === label),
      );
    if (!button) {
      throw new Error(`No button labelled "${label}"`);
    }
    ReactTestRenderer.act(() => {
      button.props.onPress();
    });
  };

  return {texts, press};
}

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});

test('starts on the first word with the translation hidden', () => {
  const {texts} = renderApp();
  expect(texts()).toContain('omena');
  expect(texts()).not.toContain('apple');
});

test('toggles the translation on and off', () => {
  const {texts, press} = renderApp();

  press('Näytä käännös');
  expect(texts()).toContain('apple');
  expect(texts()).toContain('Piilota käännös');

  press('Piilota käännös');
  expect(texts()).not.toContain('apple');
  expect(texts()).toContain('Näytä käännös');
});

describe('navigation', () => {
  test('next arrow moves to the next word', () => {
    const {texts, press} = renderApp();
    press('→');
    expect(texts()).toContain('kirja');
  });

  test('previous arrow on the first word wraps to the last word', () => {
    const {texts, press} = renderApp();
    press('←');
    expect(texts()).toContain(words[words.length - 1].fi);
  });

  test('next arrow on the last word wraps to the first word', () => {
    const {texts, press} = renderApp();
    for (let i = 0; i < words.length; i++) {
      press('→');
    }
    expect(texts()).toContain(words[0].fi);
  });

  test('moving to another word hides the translation', () => {
    const {texts, press} = renderApp();
    press('Näytä käännös');
    press('→');
    expect(texts()).not.toContain(words[1].en);
    expect(texts()).toContain('Näytä käännös');
  });
});

describe('categories', () => {
  const animals = words.filter(word => word.category === 'animals');

  test('choosing a category starts from its first word', () => {
    const {texts, press} = renderApp();
    press('Eläimet');
    expect(texts()).toContain(animals[0].fi);
  });

  test('navigation stays inside the chosen category', () => {
    const {texts, press} = renderApp();
    press('Eläimet');
    press('←');
    expect(texts()).toContain(animals[animals.length - 1].fi);
    press('→');
    expect(texts()).toContain(animals[0].fi);
  });

  test('changing category resets the position and hides the translation', () => {
    const {texts, press} = renderApp();
    press('→');
    press('→');
    press('Näytä käännös');
    press('Värit');
    const colours = words.filter(word => word.category === 'colours');
    expect(texts()).toContain(colours[0].fi);
    expect(texts()).not.toContain(colours[0].en);
  });

  test('"Kaikki" shows the whole deck again', () => {
    const {texts, press} = renderApp();
    press('Eläimet');
    press('Kaikki');
    expect(texts()).toContain(words[0].fi);
    press('←');
    expect(texts()).toContain(words[words.length - 1].fi);
  });
});

describe('position in deck', () => {
  test('shows the position and the deck size', () => {
    const {texts, press} = renderApp();
    expect(texts()).toContain(`1 / ${words.length}`);
    press('→');
    expect(texts()).toContain(`2 / ${words.length}`);
    press('←');
    press('←');
    expect(texts()).toContain(`${words.length} / ${words.length}`);
  });

  test('counts only the words in the chosen category', () => {
    const {texts, press} = renderApp();
    press('Värit');
    const colours = words.filter(word => word.category === 'colours');
    expect(texts()).toContain(`1 / ${colours.length}`);
  });
});
