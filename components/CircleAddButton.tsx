import React from 'react';
import { StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';

type Props = {
  onPress: () => void;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

export default function CircleAddButton({ onPress, style, accessibilityLabel }: Props) {
  return (
    <TouchableOpacity
      style={[styles.fab, style]}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel || 'Add'}
      accessible
      activeOpacity={0.8}
    >
      <Text style={styles.fabText}>＋</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 36,
    backgroundColor: '#15677A',
    borderRadius: 32,
    width: 64,
    height: 64,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  fabText: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
    marginTop: -5,
  },
});
