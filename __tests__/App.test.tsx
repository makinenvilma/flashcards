/**
 * @format
 */

import React from 'react';
import {Text, TouchableOpacity} from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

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
