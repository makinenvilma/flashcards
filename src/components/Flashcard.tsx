import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import type {Card} from '../types';

interface FlashcardProps {
  card: Card;
  showTranslation: boolean;
  onToggleTranslation: () => void;
  isDarkMode: boolean;
}

function Flashcard({
  card,
  showTranslation,
  onToggleTranslation,
  isDarkMode,
}: FlashcardProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={[styles.word, {color: isDarkMode ? '#fff' : '#000'}]}>
        {card.fi}
      </Text>

      {showTranslation && (
        <Text
          style={[styles.translation, {color: isDarkMode ? '#aaa' : '#555'}]}>
          {card.en}
        </Text>
      )}

      <TouchableOpacity onPress={onToggleTranslation} style={styles.button}>
        <Text style={styles.buttonText}>
          {showTranslation ? 'Piilota käännös' : 'Näytä käännös'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  word: {
    fontSize: 40,
    marginBottom: 20,
  },
  translation: {
    fontSize: 30,
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#4A90E2',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    marginBottom: 40,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
});

export default Flashcard;
