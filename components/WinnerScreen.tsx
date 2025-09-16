import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
// import PrimaryButton from '../components/PrimaryButton';
// TODO: Update the import path below if PrimaryButton is located elsewhere
import PrimaryButton from '../components/PrimaryButton';

interface WinnerScreenProps {
  team1totalScore: number;
  team2totalScore: number;
  onMainMenu: () => void;
  onCardPress: (card: any) => void;
}

function getWinnerText(team1totalScore: number, team2totalScore: number) {
  if (team1totalScore > team2totalScore) return '🏆 Team 1 Wins!';
  if (team2totalScore > team1totalScore) return '🏆 Team 2 Wins!';
  return '🤝 It\'s a Tie!';
}

export default function WinnerScreen({
  team1totalScore,
  team2totalScore,
  onMainMenu,
  onCardPress,
}: WinnerScreenProps) {
  return (
    <View style={styles.centeredWrapper}>
      <Text style={styles.scoreCardTitle}>Game Over</Text>
      <Text style={styles.winnerText}>{getWinnerText(team1totalScore, team2totalScore)}</Text>
      <View style={styles.buttonContainer}>
        <PrimaryButton title="Main Menu" onPress={onMainMenu} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centeredWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  scoreCardTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#15677A',
    textAlign: 'center',
    marginBottom: 18,
    letterSpacing: 0.5,
  },
  winnerText: {
    fontSize: 28,
    color: '#43A047',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 18,
    marginBottom: 18,
    letterSpacing: 0.5,
  },
  buttonContainer: {
    marginTop: 8,
    alignItems: 'center',
  },
});
