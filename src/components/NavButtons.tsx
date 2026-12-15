import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';

interface NavButtonsProps {
  onPrev: () => void;
  onNext: () => void;
}

function NavButtons({onPrev, onNext}: NavButtonsProps): React.JSX.Element {
  return (
    <View style={styles.navButtons}>
      <TouchableOpacity onPress={onPrev} style={styles.navButton}>
        <Text style={styles.navText}>←</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onNext} style={styles.navButton}>
        <Text style={styles.navText}>→</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  navButtons: {
    flexDirection: 'row',
    gap: 20,
  },
  navButton: {
    padding: 15,
  },
  navText: {
    fontSize: 30,
    color: '#4A90E2',
  },
});

export default NavButtons;
