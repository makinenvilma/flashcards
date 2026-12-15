import React, {useMemo, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  StatusBar,
} from 'react-native';
import {words} from './src/data/words';
import {categories} from './src/data/categories';
import type {CategoryId} from './src/types';
import CategoryPicker from './src/components/CategoryPicker';
import Flashcard from './src/components/Flashcard';
import NavButtons from './src/components/NavButtons';

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  const [index, setIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [category, setCategory] = useState<CategoryId | null>(null);

  const deck = useMemo(
    () =>
      category === null
        ? words
        : words.filter(word => word.category === category),
    [category],
  );

  const backgroundColor = isDarkMode ? '#111' : '#fff';

  const currentWord = deck[index];

  const nextWord = () => {
    setShowTranslation(false);
    setIndex((prev) => (prev + 1) % deck.length);
  };

  const prevWord = () => {
    setShowTranslation(false);
    setIndex((prev) => (prev - 1 + deck.length) % deck.length);
  };

  const selectCategory = (next: CategoryId | null) => {
    setCategory(next);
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
        isDarkMode={isDarkMode}
      />

      <NavButtons onPrev={prevWord} onNext={nextWord} />

      <Text style={styles.position}>{`${index + 1} / ${deck.length}`}</Text>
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
});

export default App;
