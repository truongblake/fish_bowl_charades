import React from 'react';
import { Text, View } from 'react-native';
import styles from './../styles/game.styles';

type TeamScoresProps = {
  team1TotalScore: number;
  team2TotalScore: number;
};

export default function TeamScores({ team1TotalScore, team2TotalScore }: TeamScoresProps) {
  return (
    <View style={styles.teamScoreRow}>
      <View style={styles.teamScoreBox}>
        <Text style={styles.teamScoreLabel}>Team 1</Text>
        <Text style={styles.teamScoreValue}>{team1TotalScore}</Text>
      </View>
      <View style={styles.teamScoreBox}>
        <Text style={styles.teamScoreLabel}>Team 2</Text>
        <Text style={styles.teamScoreValue}>{team2TotalScore}</Text>
      </View>
    </View>
  );
}
