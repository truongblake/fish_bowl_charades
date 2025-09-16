import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import styles from './../styles/game.styles';

type GameSetupCardProps = {
  cardWidth: number;
  roundTime: number;
  numPasses: number;
  numCards: number;
  onNext: () => void;
};

export default function GameSetupCard({ cardWidth, roundTime, numPasses, numCards, onNext }: GameSetupCardProps) {
  return (
    <View
      style={[
        styles.card,
        {
          width: cardWidth,
          aspectRatio: 2 / 4,
          justifyContent: 'center',
          marginTop: 100,
        },
      ]}
    >
      <View style={styles.setupCardInner}>
        <Text style={styles.setupTitle}>Game Setup</Text>
        <View style={styles.setupIconRow}>
          <Text style={styles.setupIcon}>🎲</Text>
        </View>
        <View style={styles.setupRows}>
          <View style={styles.setupRow}>
            <Text style={styles.settingLabel}>⏱️ Round Time</Text>
            <Text style={styles.settingValue}>{roundTime} sec</Text>
          </View>
          <View style={styles.setupRow}>
            <Text style={styles.settingLabel}>🔄 # Passes</Text>
            <Text style={styles.settingValue}>{numPasses}</Text>
          </View>
          <View style={styles.setupRow}>
            <Text style={styles.settingLabel}>🃏 # Cards</Text>
            <Text style={styles.settingValue}>{numCards}</Text>
          </View>
        </View>
        <View style={styles.setupDescBox}>
          <Text style={styles.setupDesc}>
            <Text style={{ fontWeight: 'bold', color: '#15677A' }}>How to Play:</Text>
            {"\n"}- Teams take turns guessing cards from the bowl.
            {"\n"}- Each round has different rules.
            {"\n"}- The team to get the most points wins.
          </Text>
        </View>
        <TouchableOpacity style={styles.nextBtn} onPress={onNext}>
          <Text style={styles.nextBtnText}>Next</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
