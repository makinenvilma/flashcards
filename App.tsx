import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  StatusBar,
} from 'react-native';
import {words} from './src/data/words';
import Flashcard from './src/components/Flashcard';
import NavButtons from './src/components/NavButtons';

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  const [index, setIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);

  const backgroundStyle = {
    flex: 1,
    backgroundColor: isDarkMode ? '#111' : '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  };

  const currentWord = words[index];

  const nextWord = () => {
    setShowTranslation(false);
    setIndex((prev) => (prev + 1) % words.length);
  };

  const prevWord = () => {
    setShowTranslation(false);
    setIndex((prev) => (prev - 1 + words.length) % words.length);
  };

  return (
    <View style={backgroundStyle}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={backgroundStyle.backgroundColor}
      />

      <Text style={[styles.title, {color: isDarkMode ? '#fff' : '#000'}]}>
        Flashcards
      </Text>

      <Flashcard
        card={currentWord}
        showTranslation={showTranslation}
        onToggleTranslation={() => setShowTranslation(!showTranslation)}
        isDarkMode={isDarkMode}
      />

      <NavButtons onPrev={prevWord} onNext={nextWord} />
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
  },
});

export default App;
