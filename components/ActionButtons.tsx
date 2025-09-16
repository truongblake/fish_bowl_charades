import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function ActionButtons({
  onCorrect,
  onIncorrect,
  passesLeft,
}: {
  onCorrect: () => void;
  onIncorrect: () => void;
  passesLeft: number;
}) {
  return (
    <View style={styles.actionRow}>
      <TouchableOpacity
        style={[
          styles.actionBtn,
          styles.incorrectBtn,
          passesLeft === 0 && styles.actionBtnDisabled
        ]}
        onPress={onIncorrect}
        disabled={passesLeft === 0}
        activeOpacity={0.7}
      >
        <Text style={[
          styles.actionBtnText,
          passesLeft === 0 && styles.actionBtnTextDisabled
        ]}>✗</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.actionBtn, styles.correctBtn]}
        onPress={onCorrect}
        activeOpacity={0.7}
      >
        <Text style={styles.actionBtnText}>✓</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 12,
    width: '80%',
    alignSelf: 'center',
    gap: 48, // further apart
  },
  actionBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    backgroundColor: '#fff',
    borderWidth: 3,
    borderColor: '#E0F7FA',
    marginHorizontal: 12,
  },
  correctBtn: {
    backgroundColor: '#43A047',
    borderColor: '#43A047',
  },
  incorrectBtn: {
    backgroundColor: '#FF5252',
    borderColor: '#FF5252',
  },
  actionBtnDisabled: {
    backgroundColor: '#e0e0e0',
    borderColor: '#bdbdbd',
  },
  actionBtnText: {
    fontSize: 44,
    color: '#fff',
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.18)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  actionBtnTextDisabled: {
    color: '#bdbdbd',
    textShadowColor: 'transparent',
  },
});
