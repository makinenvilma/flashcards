/**
 * @format
 */

import React from 'react';
import {Text, TouchableOpacity} from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';
import {words} from '../src/data/words';
import {FLIP_DURATION} from '../src/components/Flashcard';

beforeEach(async () => {
  await AsyncStorage.clear();
});

// Renders App and waits for the saved progress to load.
async function renderApp() {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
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

  // Taps the card, which turns it over to show or hide the translation.
  const flip = () => {
    const card = root.findAll(
      node =>
        node.props.testID === 'flashcard' &&
        typeof node.props.onPress === 'function',
    )[0];
    ReactTestRenderer.act(() => {
      card.props.onPress();
    });
  };

  // Lets the flip animation finish.
  const finishFlip = async () => {
    await ReactTestRenderer.act(async () => {
      await new Promise(resolve => setTimeout(resolve, FLIP_DURATION + 200));
    });
  };

  const unmount = () => {
    ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  };

  return {texts, press, flip, finishFlip, unmount};
}

test('renders correctly', async () => {
  await renderApp();
});

test('starts on the first word with the translation hidden', async () => {
  const {texts} = await renderApp();
  expect(texts()).toContain('omena');
  expect(texts()).not.toContain('apple');
});

test('tapping the card turns it over and back', async () => {
  const {texts, flip, finishFlip} = await renderApp();

  flip();
  expect(texts()).toContain('apple');

  flip();
  await finishFlip();
  expect(texts()).not.toContain('apple');
});

describe('navigation', () => {
  test('next arrow moves to the next word', async () => {
    const {texts, press} = await renderApp();
    press('→');
    expect(texts()).toContain('kirja');
  });

  test('previous arrow on the first word wraps to the last word', async () => {
    const {texts, press} = await renderApp();
    press('←');
    expect(texts()).toContain(words[words.length - 1].fi);
  });

  test('next arrow on the last word wraps to the first word', async () => {
    const {texts, press} = await renderApp();
    for (let i = 0; i < words.length; i++) {
      press('→');
    }
    expect(texts()).toContain(words[0].fi);
  });

  test('moving to another word hides the translation', async () => {
    const {texts, press, flip} = await renderApp();
    flip();
    press('→');
    expect(texts()).not.toContain(words[1].en);
  });
});

describe('categories', () => {
  const animals = words.filter(word => word.category === 'animals');

  test('choosing a category starts from its first word', async () => {
    const {texts, press} = await renderApp();
    press('Eläimet');
    expect(texts()).toContain(animals[0].fi);
  });

  test('navigation stays inside the chosen category', async () => {
    const {texts, press} = await renderApp();
    press('Eläimet');
    press('←');
    expect(texts()).toContain(animals[animals.length - 1].fi);
    press('→');
    expect(texts()).toContain(animals[0].fi);
  });

  test('changing category resets the position and hides the translation', async () => {
    const {texts, press, flip} = await renderApp();
    press('→');
    press('→');
    flip();
    press('Värit');
    const colours = words.filter(word => word.category === 'colours');
    expect(texts()).toContain(colours[0].fi);
    expect(texts()).not.toContain(colours[0].en);
  });

  test('"Kaikki" shows the whole deck again', async () => {
    const {texts, press} = await renderApp();
    press('Eläimet');
    press('Kaikki');
    expect(texts()).toContain(words[0].fi);
    press('←');
    expect(texts()).toContain(words[words.length - 1].fi);
  });
});

describe('position in deck', () => {
  test('shows the position and the deck size', async () => {
    const {texts, press} = await renderApp();
    expect(texts()).toContain(`1 / ${words.length}`);
    press('→');
    expect(texts()).toContain(`2 / ${words.length}`);
    press('←');
    press('←');
    expect(texts()).toContain(`${words.length} / ${words.length}`);
  });

  test('counts only the words in the chosen category', async () => {
    const {texts, press} = await renderApp();
    press('Värit');
    const colours = words.filter(word => word.category === 'colours');
    expect(texts()).toContain(`1 / ${colours.length}`);
  });
});

describe('shuffle', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('shuffling starts from the first card of the new order', async () => {
    // With random() always 0 the shuffle moves the first word to the end.
    jest.spyOn(Math, 'random').mockReturnValue(0);
    const {texts, press} = await renderApp();
    press('→');
    press('Sekoita');
    expect(texts()).toContain(words[1].fi);
    expect(texts()).toContain(`1 / ${words.length}`);
    press('←');
    expect(texts()).toContain(words[0].fi);
  });

  test('"Järjestä" returns to the normal order on the same word', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0);
    const {texts, press} = await renderApp();
    press('Sekoita');
    press('→');
    press('Järjestä');
    expect(texts()).toContain(words[2].fi);
    expect(texts()).toContain(`3 / ${words.length}`);
    expect(texts()).toContain('Sekoita');
  });

  test('shuffling keeps to the chosen category', async () => {
    const animals = words
      .filter(word => word.category === 'animals')
      .map(word => word.fi);
    const {texts, press} = await renderApp();
    press('Eläimet');
    press('Sekoita');
    expect(texts()).toContain(`1 / ${animals.length}`);

    const seen = new Set<string>();
    for (let i = 0; i < animals.length; i++) {
      const shown = texts().find(text => animals.includes(text));
      expect(shown).toBeDefined();
      seen.add(shown);
      press('→');
    }
    expect(seen.size).toBe(animals.length);
  });

  test('changing category turns shuffle off', async () => {
    const {texts, press} = await renderApp();
    press('Sekoita');
    press('Värit');
    expect(texts()).toContain('Sekoita');
  });
});

describe('known words', () => {
  test('marking a word as known applies only to that word', async () => {
    const {texts, press} = await renderApp();
    press('Osaan tämän');
    expect(texts()).toContain('✓ Osattu');
    press('→');
    expect(texts()).toContain('Osaan tämän');
    press('←');
    expect(texts()).toContain('✓ Osattu');
  });

  test('pressing again removes the mark', async () => {
    const {texts, press} = await renderApp();
    press('Osaan tämän');
    press('✓ Osattu');
    expect(texts()).toContain('Osaan tämän');
  });
});

describe('direction', () => {
  test('switching direction shows the English word first', async () => {
    const {texts, press, flip} = await renderApp();
    press('Suomi → englanti');
    expect(texts()).toContain(words[0].en);
    expect(texts()).not.toContain(words[0].fi);
    flip();
    expect(texts()).toContain(words[0].fi);
  });

  test('switching direction hides the answer', async () => {
    const {texts, press, flip} = await renderApp();
    flip();
    press('Suomi → englanti');
    expect(texts()).not.toContain(words[0].fi);
    press('Englanti → suomi');
    expect(texts()).toContain(words[0].fi);
    expect(texts()).not.toContain(words[0].en);
  });
});

describe('progress', () => {
  test('counts the known words in the whole deck', async () => {
    const {texts, press} = await renderApp();
    expect(texts()).toContain(`Osattu 0 / ${words.length}`);
    press('Osaan tämän');
    press('→');
    press('Osaan tämän');
    expect(texts()).toContain(`Osattu 2 / ${words.length}`);
    press('✓ Osattu');
    expect(texts()).toContain(`Osattu 1 / ${words.length}`);
  });

  test('counts only the chosen category', async () => {
    const animals = words.filter(word => word.category === 'animals');
    const {texts, press} = await renderApp();
    press('Osaan tämän'); // omena, not an animal
    press('Eläimet');
    expect(texts()).toContain(`Osattu 0 / ${animals.length}`);
    press('Osaan tämän');
    expect(texts()).toContain(`Osattu 1 / ${animals.length}`);
  });
});

describe('only unknown words', () => {
  test('leaves out the words marked as known', async () => {
    const {texts, press} = await renderApp();
    press('Osaan tämän');
    press('Vain osaamattomat');
    expect(texts()).toContain(words[1].fi);
    expect(texts()).toContain(`1 / ${words.length - 1}`);
  });

  test('a card marked as known stays until the mode is turned off', async () => {
    const {texts, press} = await renderApp();
    press('Vain osaamattomat');
    press('Osaan tämän');
    expect(texts()).toContain(words[0].fi);
    expect(texts()).toContain(`1 / ${words.length}`);

    press('Näytä myös osatut');
    press('Vain osaamattomat');
    expect(texts()).toContain(`1 / ${words.length - 1}`);
  });

  test('shows a message when every word in the deck is known', async () => {
    const colours = words.filter(word => word.category === 'colours');
    const {texts, press} = await renderApp();
    press('Värit');
    for (let i = 0; i < colours.length; i++) {
      press('Osaan tämän');
      press('→');
    }
    press('Vain osaamattomat');
    expect(texts()).toContain('Kaikki tämän pakan sanat on osattu!');
    expect(texts()).not.toContain('Sekoita');

    press('Näytä myös osatut');
    expect(texts()).toContain(colours[0].fi);
  });

  test('changing category keeps the mode on', async () => {
    const {texts, press} = await renderApp();
    press('Vain osaamattomat');
    press('Eläimet');
    expect(texts()).toContain('Näytä myös osatut');
  });
});

describe('saved progress', () => {
  test('reopening the app returns to the same card', async () => {
    const first = await renderApp();
    first.press('→');
    first.press('→');
    first.unmount();

    const {texts} = await renderApp();
    expect(texts()).toContain(words[2].fi);
    expect(texts()).toContain(`3 / ${words.length}`);
  });

  test('reopening the app restores the chosen category', async () => {
    const animals = words.filter(word => word.category === 'animals');
    const first = await renderApp();
    first.press('Eläimet');
    first.press('→');
    first.unmount();

    const {texts} = await renderApp();
    expect(texts()).toContain(animals[1].fi);
    expect(texts()).toContain(`2 / ${animals.length}`);
  });

  test('reopening the app keeps the known words', async () => {
    const first = await renderApp();
    first.press('Osaan tämän');
    first.unmount();

    const {texts} = await renderApp();
    expect(texts()).toContain(words[0].fi);
    expect(texts()).toContain('✓ Osattu');
  });

  test('ignores unreadable known words', async () => {
    await AsyncStorage.setItem('flashcards/known', '{"not": "a list"}');
    const {texts} = await renderApp();
    expect(texts()).toContain('Osaan tämän');
  });

  test('starts from the beginning if the saved data is unreadable', async () => {
    await AsyncStorage.setItem('flashcards/progress', 'not json');
    const {texts} = await renderApp();
    expect(texts()).toContain(words[0].fi);
  });

  test('starts from the beginning if the saved word no longer exists', async () => {
    await AsyncStorage.setItem(
      'flashcards/progress',
      JSON.stringify({category: 'animals', word: 'lohikäärme'}),
    );
    const animals = words.filter(word => word.category === 'animals');
    const {texts} = await renderApp();
    expect(texts()).toContain(animals[0].fi);
  });
});
