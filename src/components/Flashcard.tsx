import React, {useEffect, useRef, useState} from 'react';
import {
  Animated,
  Easing,
  Pressable,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import type {Card} from '../types';

/** How long one flip of the card takes, in milliseconds. */
export const FLIP_DURATION = 400;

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

  // 0 shows the front, 1 the back.
  const flip = useRef(new Animated.Value(showTranslation ? 1 : 0)).current;

  // The answer stays in the tree while the card turns back over, so the back
  // is not blank during the animation. Otherwise only when it is shown.
  const [backMounted, setBackMounted] = useState(showTranslation);

  const shownFront = useRef(front);

  useEffect(() => {
    if (shownFront.current !== front) {
      // A new card: show its front at once, without turning the old one over.
      shownFront.current = front;
      flip.stopAnimation();
      flip.setValue(showTranslation ? 1 : 0);
      setBackMounted(showTranslation);
      return;
    }

    if (showTranslation) {
      setBackMounted(true);
    }
    const animation = Animated.timing(flip, {
      toValue: showTranslation ? 1 : 0,
      duration: FLIP_DURATION,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    });
    animation.start(({finished}) => {
      if (finished && !showTranslation) {
        setBackMounted(false);
      }
    });
    return () => animation.stop();
  }, [flip, front, showTranslation]);

  const frontRotation = flip.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });
  const backRotation = flip.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  const faceStyle = [
    styles.face,
    isDarkMode ? styles.faceDark : styles.faceLight,
  ];

  return (
    <View style={styles.container}>
      <Pressable
        testID="flashcard"
        onPress={onToggleTranslation}
        accessibilityRole="button"
        accessibilityLabel={showTranslation ? `${front}, ${back}` : front}
        accessibilityHint={
          showTranslation ? 'Piilota käännös' : 'Näytä käännös'
        }
        accessibilityState={{expanded: showTranslation}}
        style={styles.card}>
        <Animated.View
          style={[
            faceStyle,
            {transform: [{perspective: 1000}, {rotateY: frontRotation}]},
          ]}>
          <Text
            style={[
              styles.word,
              isDarkMode ? styles.wordDark : styles.wordLight,
            ]}>
            {front}
          </Text>
        </Animated.View>

        <Animated.View
          style={[
            faceStyle,
            styles.back,
            {transform: [{perspective: 1000}, {rotateY: backRotation}]},
          ]}>
          {backMounted && (
            <Text
              style={[
                styles.translation,
                isDarkMode ? styles.translationDark : styles.translationLight,
              ]}>
              {back}
            </Text>
          )}
        </Animated.View>
      </Pressable>

      <Text style={styles.hint}>
        {showTranslation ? 'Napauta kääntääksesi takaisin' : 'Napauta korttia'}
      </Text>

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
  card: {
    width: 280,
    height: 180,
    marginBottom: 12,
  },
  face: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    padding: 16,
    backfaceVisibility: 'hidden',
    borderWidth: 1,
  },
  faceLight: {
    backgroundColor: '#fff',
    borderColor: '#E2E2E2',
  },
  faceDark: {
    backgroundColor: '#111',
    borderColor: '#333',
  },
  back: {
    borderColor: '#4A90E2',
  },
  word: {
    fontSize: 40,
    textAlign: 'center',
  },
  wordLight: {
    color: '#000',
  },
  wordDark: {
    color: '#fff',
  },
  translation: {
    fontSize: 36,
    textAlign: 'center',
  },
  translationLight: {
    color: '#4A90E2',
  },
  translationDark: {
    color: '#7FB2F0',
  },
  hint: {
    fontSize: 14,
    color: '#888',
    marginBottom: 16,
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
