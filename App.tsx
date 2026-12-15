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
import CategoryPicker from './src/components/CategoryPicker';
import {loadKnown, loadProgress, saveKnown, saveProgress} from './src/storage';
import Flashcard from './src/components/Flashcard';
import NavButtons from './src/components/NavButtons';

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  const [index, setIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [known, setKnown] = useState<string[]>([]);

  // A shuffled copy of the category's words, or null for the normal order.
  const [shuffledDeck, setShuffledDeck] = useState<Card[] | null>(null);

  const orderedDeck = useMemo(() => wordsInCategory(category), [category]);
  const deck = shuffledDeck ?? orderedDeck;

  const backgroundColor = isDarkMode ? '#111' : '#fff';

  const currentWord = deck[index];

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
    if (loaded) {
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

  const toggleKnown = () => {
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
      setIndex(Math.max(orderedDeck.indexOf(currentWord), 0));
    }
  };

  const selectCategory = (next: CategoryId | null) => {
    setCategory(next);
    setShuffledDeck(null);
    setIndex(0);
    setShowTranslation(false);
  };

  return (
    <View style={[styles.container, {backgroundColor}]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={backgroundColor}
      />

      <Text style={[styles.title, {color: isDarkMode ? '#fff' : '#000'}]}>
        Flashcards
      </Text>

      <CategoryPicker
        categories={categories}
        selected={category}
        onSelect={selectCategory}
      />

      <Flashcard
        card={currentWord}
        showTranslation={showTranslation}
        onToggleTranslation={() => setShowTranslation(!showTranslation)}
        isKnown={known.includes(currentWord.fi)}
        onToggleKnown={toggleKnown}
        isDarkMode={isDarkMode}
      />

      <NavButtons onPrev={prevWord} onNext={nextWord} />

      <Text style={styles.position}>{`${index + 1} / ${deck.length}`}</Text>

      <TouchableOpacity onPress={toggleShuffle} style={styles.shuffleButton}>
        <Text style={styles.shuffleText}>
          {shuffledDeck === null ? 'Sekoita' : 'Järjestä'}
        </Text>
      </TouchableOpacity>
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  position: {
    marginTop: 10,
    fontSize: 16,
    color: '#888',
  },
  shuffleButton: {
    marginTop: 16,
    padding: 8,
  },
  shuffleText: {
    fontSize: 16,
    color: '#4A90E2',
  },
});

export default App;
