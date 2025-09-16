import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function TimerBar({ percent, time }: { percent: number; time: number }) {
  return (
    <View style={styles.timerBarWrapper}>
      <View style={styles.timerBarBackground}>
        <View style={[styles.timerBarFill, { width: `${percent * 100}%` }]} />
      </View>
      <Text style={styles.timerBarText}>{Math.floor(time)}s</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  timerBarWrapper: {
    width: '70%',
    alignItems: 'center',
    marginBottom: 8,
  },
  timerBarBackground: {
    width: '100%',
    height: 16,
    backgroundColor: '#E0F7FA',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 2,
  },
  timerBarFill: {
    height: '100%',
    backgroundColor: '#43A047',
    borderRadius: 8,
    transitionProperty: 'width',
    transitionDuration: '0.2s',
  },
  timerBarText: {
    position: 'absolute',
    top: 0,
    left: '50%',
    transform: [{ translateX: -16 }],
    fontSize: 12,
    color: '#15677A',
    fontWeight: 'bold',
    textAlign: 'center',
    width: 32,
  },
});
