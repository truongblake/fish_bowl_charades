import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import styles from './../styles/game.styles';

type NextButtonProps = {
  onPress: () => void;
};

export default function NextButton({ onPress }: NextButtonProps) {
  return (
    <View style={{ marginTop: 18, alignItems: 'center' }}>
      <TouchableOpacity
        style={styles.nextBtn}
        onPress={onPress}
      >
        <Text style={styles.nextBtnText}>Next</Text>
      </TouchableOpacity>
    </View>
  );
}
