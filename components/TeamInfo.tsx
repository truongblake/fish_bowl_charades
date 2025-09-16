import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface TeamInfoProps {
  round: number;
  currentTeam: 'team1' | 'team2';
  team1Queue: string[];
  team2Queue: string[];
  roundDescriptions: { [key: number]: string };
  onReady: () => void;
  isStart?: boolean;
}

export default function TeamInfo({
  round,
  currentTeam,
  team1Queue,
  team2Queue,
  roundDescriptions,
  onReady,
  isStart,
}: TeamInfoProps) {
  const teamQueue = currentTeam === 'team1' ? team1Queue : team2Queue;
  const startingTeamName = currentTeam === 'team1' ? 'Team 1' : 'Team 2';
  const startingPlayer = teamQueue && teamQueue.length > 0 ? teamQueue[(round - 1) % teamQueue.length] : null;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.instructions}>
        {isStart ? 'Get ready to start the round!' : 'Get ready to continue the round!'}
      </Text>
      <View style={styles.startInfoWrapper}>
        <View style={styles.startInfoBox}>
          <Text style={styles.startTeamText}>{startingTeamName}</Text>
            {startingPlayer ? <Text style={styles.startPlayerText}>{startingPlayer}</Text> : null}
        </View>
        <Text style={styles.startInfoLabel}>Starting Team & Player</Text>
      </View>
      {roundDescriptions[round] && (
        <Text style={styles.roundDesc}>{roundDescriptions[round]}</Text>
      )}
      <TouchableOpacity style={styles.readyBtn} onPress={onReady}>
        <Text style={styles.readyBtnText}>Ready</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  startInfoWrapper: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 18,
  },
  startInfoLabel: {
    fontSize: 15,
    color: '#78909c',
    fontWeight: '600',
    marginTop: 6,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  startInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF59D',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 22,
    gap: 12,
    minWidth: 120,
    justifyContent: 'center',
    marginBottom: 2,
    elevation: 2,
    shadowColor: '#FFD600',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  startTeamText: {
    fontSize: 18,
    color: '#15677A',
    fontWeight: 'bold',
  },
  startPlayerText: {
    fontSize: 19,
    color: '#23404A',
    fontWeight: 'bold',
  },
  instructions: {
    fontSize: 20,
    color: '#23404A',
    textAlign: 'center',
    fontWeight: '700',
    letterSpacing: 0.2,
    marginBottom: 10,
    marginTop: 2,
  },
  roundDesc: {
    fontSize: 16,
    color: '#15677A',
    textAlign: 'center',
    marginTop: 18,
    marginBottom: 18,
    fontStyle: 'italic',
    fontWeight: '600',
    opacity: 0.85,
    paddingHorizontal: 8,
  },
  readyBtn: {
    marginTop: 18,
    backgroundColor: '#43A047',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 48,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#43A047',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  readyBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 22,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
