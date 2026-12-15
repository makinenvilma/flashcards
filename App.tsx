import React, {useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  StatusBar,
} from 'react-native';
import {wordsInCategory} from './src/data/words';
import {categories} from './src/data/categories';
import type {Card, CategoryId} from './src/types';
import {shuffle} from './src/utils/shuffle';
import {useSwipe} from './src/hooks/useSwipe';
import CategoryPicker from './src/components/CategoryPicker';
import {loadKnown, loadProgress, saveKnown, saveProgress} from './src/storage';
import Flashcard from './src/components/Flashcard';
import NavButtons from './src/components/NavButtons';
import ProgressBar from './src/components/ProgressBar';

/** The cards whose Finnish word is not in `hidden`, or all cards if null. */
function withoutWords(cards: Card[], hidden: string[] | null): Card[] {
  return hidden === null
    ? cards
    : cards.filter(card => !hidden.includes(card.fi));
}

/** The position of `card` in `cards`, or 0 if it is missing. */
function indexOrStart(cards: Card[], card: Card | undefined): number {
  return card ? Math.max(cards.indexOf(card), 0) : 0;
}

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  const [index, setIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [known, setKnown] = useState<string[]>([]);
  const [reversed, setReversed] = useState(false);

  // A shuffled copy of the category's words, or null for the normal order.
  const [shuffledDeck, setShuffledDeck] = useState<Card[] | null>(null);

  // In "only unknown" mode, the words that were known when the mode was
  // turned on. Taken as a snapshot so a card does not vanish when it is
  // marked as known; null when the mode is off.
  const [hiddenKnown, setHiddenKnown] = useState<string[] | null>(null);

  const orderedDeck = useMemo(() => wordsInCategory(category), [category]);
  const baseDeck = shuffledDeck ?? orderedDeck;
  const deck = useMemo(
    () => withoutWords(baseDeck, hiddenKnown),
    [baseDeck, hiddenKnown],
  );

  const backgroundColor = isDarkMode ? '#111' : '#fff';

  // Undefined only when "only unknown" mode leaves the deck empty.
  const currentWord: Card | undefined = deck[index];

  // Restore the saved category, card and known words once, when the app starts.
  useEffect(() => {
    let cancelled = false;
    Promise.all([loadProgress(), loadKnown()]).then(([saved, savedKnown]) => {
      if (cancelled) {
        return;
      }
      setKnown(savedKnown);
      if (saved) {
        const savedCategory = categories.some(c => c.id === saved.category)
          ? saved.category
          : null;
        const savedIndex = wordsInCategory(savedCategory).findIndex(
          word => word.fi === saved.word,
        );
        setCategory(savedCategory);
        setIndex(Math.max(savedIndex, 0));
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Save after every change, but not before the saved state has been read.
  useEffect(() => {
    if (loaded && currentWord) {
      saveProgress({category, word: currentWord.fi});
    }
  }, [loaded, category, currentWord]);

  useEffect(() => {
    if (loaded) {
      saveKnown(known);
    }
  }, [loaded, known]);

  const nextWord = () => {
    setShowTranslation(false);
    setIndex(prev => (prev + 1) % deck.length);
  };

  const prevWord = () => {
    setShowTranslation(false);
    setIndex(prev => (prev - 1 + deck.length) % deck.length);
  };

  // Swiping left moves forward, like turning a page.
  const swipeHandlers = useSwipe(nextWord, prevWord);

  const toggleKnown = () => {
    if (!currentWord) {
      return;
    }
    const word = currentWord.fi;
    setKnown(prev =>
      prev.includes(word) ? prev.filter(w => w !== word) : [...prev, word],
    );
  };

  const toggleShuffle = () => {
    setShowTranslation(false);
    if (shuffledDeck === null) {
      setShuffledDeck(shuffle(orderedDeck));
      setIndex(0);
    } else {
      // Back to the normal order, staying on the same word.
      setShuffledDeck(null);
      setIndex(
        indexOrStart(withoutWords(orderedDeck, hiddenKnown), currentWord),
      );
    }
  };

  const toggleOnlyUnknown = () => {
    setShowTranslation(false);
    if (hiddenKnown === null) {
      const hidden = [...known];
      setHiddenKnown(hidden);
      setIndex(indexOrStart(withoutWords(baseDeck, hidden), currentWord));
    } else {
      setHiddenKnown(null);
      setIndex(indexOrStart(baseDeck, currentWord));
    }
  };

  const selectCategory = (next: CategoryId | null) => {
    setCategory(next);
    setShuffledDeck(null);
    // Keep the mode on, but take a fresh snapshot of the known words.
    setHiddenKnown(prev => (prev === null ? null : [...known]));
    setIndex(0);
    setShowTranslation(false);
  };

  return (
    <View style={[styles.container, {backgroundColor}]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={backgroundColor}
      />

      <Text
        style={[styles.title, isDarkMode ? styles.textDark : styles.textLight]}>
        Flashcards
      </Text>

      <CategoryPicker
        categories={categories}
        selected={category}
        onSelect={selectCategory}
      />

      <ProgressBar
        known={orderedDeck.filter(card => known.includes(card.fi)).length}
        total={orderedDeck.length}
      />

      {currentWord ? (
        <>
          <View {...swipeHandlers}>
            <Flashcard
              card={currentWord}
              reversed={reversed}
              showTranslation={showTranslation}
              onToggleTranslation={() => setShowTranslation(!showTranslation)}
              isKnown={known.includes(currentWord.fi)}
              onToggleKnown={toggleKnown}
              isDarkMode={isDarkMode}
            />
          </View>

          <NavButtons onPrev={prevWord} onNext={nextWord} />

          <Text style={styles.position}>{`${index + 1} / ${deck.length}`}</Text>
        </>
      ) : (
        <Text style={styles.allKnown}>Kaikki tämän pakan sanat on osattu!</Text>
      )}

      <View style={styles.options}>
        <TouchableOpacity
          onPress={() => {
            setReversed(!reversed);
            setShowTranslation(false);
          }}
          style={styles.optionButton}>
          <Text style={styles.optionText}>
            {reversed ? 'Englanti → suomi' : 'Suomi → englanti'}
          </Text>
        </TouchableOpacity>
        {currentWord && (
          <TouchableOpacity onPress={toggleShuffle} style={styles.optionButton}>
            <Text style={styles.optionText}>
              {shuffledDeck === null ? 'Sekoita' : 'Järjestä'}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={toggleOnlyUnknown}
          style={styles.optionButton}>
          <Text style={styles.optionText}>
            {hiddenKnown === null ? 'Vain osaamattomat' : 'Näytä myös osatut'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  textLight: {
    color: '#000',
  },
  textDark: {
    color: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  position: {
    marginTop: 10,
    fontSize: 16,
    color: '#888',
  },
  allKnown: {
    fontSize: 18,
    color: '#2E9E5B',
    textAlign: 'center',
    marginVertical: 40,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
    marginTop: 16,
  },
  optionButton: {
    padding: 8,
  },
  optionText: {
    fontSize: 16,
    color: '#4A90E2',
  },
});

export default App;
