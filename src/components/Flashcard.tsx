import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import type {Card} from '../types';

interface FlashcardProps {
  card: Card;
  /** Show the English word first and the Finnish word as the answer. */
  reversed?: boolean;
  showTranslation: boolean;
  onToggleTranslation: () => void;
  isKnown: boolean;
  onToggleKnown: () => void;
  isDarkMode: boolean;
}

function Flashcard({
  card,
  reversed = false,
  showTranslation,
  onToggleTranslation,
  isKnown,
  onToggleKnown,
  isDarkMode,
}: FlashcardProps): React.JSX.Element {
  const front = reversed ? card.en : card.fi;
  const back = reversed ? card.fi : card.en;

  return (
    <View style={styles.container}>
      <Text
        style={[styles.word, isDarkMode ? styles.wordDark : styles.wordLight]}>
        {front}
      </Text>

      {showTranslation && (
        <Text
          style={[
            styles.translation,
            isDarkMode ? styles.translationDark : styles.translationLight,
          ]}>
          {back}
        </Text>
      )}

      <TouchableOpacity onPress={onToggleTranslation} style={styles.button}>
        <Text style={styles.buttonText}>
          {showTranslation ? 'Piilota käännös' : 'Näytä käännös'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onToggleKnown}
        style={[styles.knownButton, isKnown && styles.knownButtonActive]}
        accessibilityRole="button"
        accessibilityState={{selected: isKnown}}>
        <Text style={[styles.knownText, isKnown && styles.knownTextActive]}>
          {isKnown ? '✓ Osattu' : 'Osaan tämän'}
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
  wordLight: {
    color: '#000',
  },
  wordDark: {
    color: '#fff',
  },
  translation: {
    fontSize: 30,
    marginBottom: 20,
  },
  translationLight: {
    color: '#555',
  },
  translationDark: {
    color: '#aaa',
  },
  button: {
    backgroundColor: '#4A90E2',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    marginBottom: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  knownButton: {
    borderWidth: 1,
    borderColor: '#2E9E5B',
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 25,
    marginBottom: 40,
  },
  knownButtonActive: {
    backgroundColor: '#2E9E5B',
  },
  knownText: {
    color: '#2E9E5B',
    fontSize: 16,
  },
  knownTextActive: {
    color: '#fff',
  },
});

export default Flashcard;
