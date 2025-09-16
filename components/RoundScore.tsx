import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface RoundScoreProps {
  round: number;
  team1CardScore: any[];
  team2CardScore: any[];
  onNext: () => void;
  onCardPress: (card: any) => void;
}

export default function RoundScore({
  round,
  team1CardScore,
  team2CardScore,
  onNext,
  onCardPress,
}: RoundScoreProps) {
  return (
    <>
      <Text style={styles.scoreCardTitle}>Score</Text>
      <View style={styles.scoreRowsWrapper}>
        <Text style={styles.scoreRowTeamTitle}>Team 1</Text>
        <ScrollView
          style={styles.scoreRowWordsScroll}
          contentContainerStyle={styles.scoreRowWordsContainer}
          horizontal={false}
          showsVerticalScrollIndicator={true}
        >
          <View style={styles.scoreRowWords}>
            {team1CardScore.length === 0 && (
              <Text style={styles.scoreCardEmpty}>No cards</Text>
            )}
            {team1CardScore.map((card, idx) => (
              <TouchableOpacity
                key={card.id || idx}
                style={styles.scoreWordBtn}
                onPress={() => onCardPress(card)}
              >
                <Text style={styles.scoreWordText}>{card.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
        <Text style={styles.scoreRowTeamTitle}>Team 2</Text>
        <ScrollView
          style={styles.scoreRowWordsScroll}
          contentContainerStyle={styles.scoreRowWordsContainer}
          horizontal={false}
          showsVerticalScrollIndicator={true}
        >
          <View style={styles.scoreRowWords}>
            {team2CardScore.length === 0 && (
              <Text style={styles.scoreCardEmpty}>No cards</Text>
            )}
            {team2CardScore.map((card, idx) => (
              <TouchableOpacity
                key={card.id || idx}
                style={styles.scoreWordBtn}
                onPress={() => onCardPress(card)}
              >
                <Text style={styles.scoreWordText}>{card.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  scoreRowsWrapper: {
    width: '100%',
    marginBottom: 10,
    gap: 8,
  },
  scoreRowTeamTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#15677A',
    marginTop: 8,
    marginBottom: 2,
    textAlign: 'left',
  },
  scoreRowWordsScroll: {
    maxHeight: 160, // Increased height for more viewable content
    width: '100%',
    marginBottom: 2,
  },
  scoreRowWordsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    width: '100%',
    paddingBottom: 2,
  },
  scoreRowWords: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    width: '100%',
  },
  scoreWordBtn: {
    backgroundColor: '#E0F7FA',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
    marginBottom: 6,
    elevation: 1,
    maxWidth: 120,
    minWidth: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreWordText: {
    fontSize: 16, // Proportional, looks nice in card
    color: '#15677A',
    fontWeight: '600',
    textAlign: 'center',
  },
  scoreCardEmpty: {
    fontSize: 16,
    color: '#78909c',
    fontStyle: 'italic',
    opacity: 0.7,
    marginVertical: 4,
    textAlign: 'center',
  },
  buttonContainer: {
    marginTop: 8,
    alignItems: 'center',
  },
  scoreCardTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#15677A',
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
});