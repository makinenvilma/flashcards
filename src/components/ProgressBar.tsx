import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

interface ProgressBarProps {
  known: number;
  total: number;
}

function ProgressBar({known, total}: ProgressBarProps): React.JSX.Element {
  const ratio = total === 0 ? 0 : known / total;

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{min: 0, max: total, now: known}}>
      <Text style={styles.label}>{`Osattu ${known} / ${total}`}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, {width: `${ratio * 100}%`}]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '80%',
    maxWidth: 320,
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    color: '#888',
    marginBottom: 6,
    textAlign: 'center',
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#8884',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: '#2E9E5B',
  },
});

export default ProgressBar;
