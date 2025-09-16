import React from 'react';
import { Text, View } from 'react-native';
import styles from './../styles/game.styles';

interface CountdownCardProps {
  countdown: number | null;
}

export default function CountdownCard({ countdown }: CountdownCardProps) {
  return (
    <View style={styles.countdownCardWrapper}>
      <Text style={styles.countdownInCard}>
        {countdown !== null && countdown > 0 ? countdown : 'Go!'}
      </Text>
    </View>
  );
}
