import React from 'react';
import {ScrollView, Text, StyleSheet, TouchableOpacity} from 'react-native';
import type {Category, CategoryId} from '../types';

interface CategoryPickerProps {
  categories: Category[];
  /** The selected category, or null for all words. */
  selected: CategoryId | null;
  onSelect: (category: CategoryId | null) => void;
}

const ALL_LABEL = 'Kaikki';

function CategoryPicker({
  categories,
  selected,
  onSelect,
}: CategoryPickerProps): React.JSX.Element {
  const options: {id: CategoryId | null; name: string}[] = [
    {id: null, name: ALL_LABEL},
    ...categories,
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}>
      {options.map(option => {
        const isSelected = option.id === selected;
        return (
          <TouchableOpacity
            key={option.id ?? 'all'}
            onPress={() => onSelect(option.id)}
            style={[styles.chip, isSelected && styles.chipSelected]}
            accessibilityRole="button"
            accessibilityState={{selected: isSelected}}>
            <Text
              style={[styles.chipText, isSelected && styles.chipTextSelected]}>
              {option.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
    marginBottom: 30,
  },
  row: {
    gap: 8,
    paddingHorizontal: 4,
  },
  chip: {
    borderWidth: 1,
    borderColor: '#4A90E2',
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  chipSelected: {
    backgroundColor: '#4A90E2',
  },
  chipText: {
    color: '#4A90E2',
    fontSize: 14,
  },
  chipTextSelected: {
    color: '#fff',
  },
});

export default CategoryPicker;
