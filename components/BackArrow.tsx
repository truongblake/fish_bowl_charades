import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function BackArrow({ style, onPress }: { style?: any; onPress?: () => void }) {
  const router = useRouter();
  return (
    <TouchableOpacity
      style={[styles.backArrow, style]}
      onPress={onPress || (() => router.back())}
      activeOpacity={0.7}
      accessibilityLabel="Go Back"
      accessible
    >
      <Ionicons name="arrow-back" size={28} color="#15677A" style={styles.arrowIcon} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  backArrow: {
    position: 'absolute',
    top: 36,
    left: 20,
    width: 48,
    height: 48,
    zIndex: 10,
    backgroundColor: '#fff',
    borderRadius: 24,
    elevation: 4,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#15677A',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    borderWidth: 1,
    borderColor: '#b2ebf2',
  },
  arrowIcon: {
    alignSelf: 'center',
  },
});
