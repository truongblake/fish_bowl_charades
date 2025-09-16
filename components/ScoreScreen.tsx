import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import styles from './../styles/game.styles';

type ScoreScreenProps = {
  startingTeamName: string;
  team1CardScore: any[]; // Replace 'any' with the actual card type if available
  team2CardScore: any[];
  team1TotalScore: number;
  team2TotalScore: number;
  currentTeam: 'team1' | 'team2';
  handleNextPlayer: () => void;
};

export default function ScoreScreen({
  startingTeamName,
  team1CardScore,
  team2CardScore,
  team1TotalScore,
  team2TotalScore,
  currentTeam,
  handleNextPlayer,
}: ScoreScreenProps) {
  return (
    <View style={styles.scoreScreenWrapper}>
      <Text style={styles.scoreScreenTitle}>Time's Up!</Text>
      <Text style={styles.scoreScreenTeam}>{startingTeamName} scored:</Text>
      <Text style={styles.scoreScreenScore}>
        {currentTeam === 'team1' ? team1CardScore.length : team2CardScore.length}
      </Text>
      <Text style={styles.scoreScreenTotal}>
        Total: {currentTeam === 'team1' ? team1TotalScore : team2TotalScore}
      </Text>
      <TouchableOpacity style={styles.nextBtn} onPress={handleNextPlayer}>
        <Text style={styles.nextBtnText}>Next</Text>
      </TouchableOpacity>
    </View>
  );
}
