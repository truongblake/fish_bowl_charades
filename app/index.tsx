import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  insertCard,
  insertDeck,
  resetCardsTable,
  resetDecksTable,
  resetTeamsTable
} from '../database/db';
import { defaultCards, defaultCardsETCETERA, defaultCardsFictionalCharacters, defaultCardsThings } from '../database/defaultCards';
import { defaultDecks } from '../database/defaultDecks';

export default function MenuScreen() {
  const [bowlHighlighted, setBowlHighlighted] = useState(false);
  const router = useRouter();

  // Restore handler
  const handleRestore = async () => {
    Alert.alert(
      'Restore Premade Data',
      'Are you sure you want to restore all premade decks and cards? This will overwrite your current decks and cards.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetDecksTable();
              await resetCardsTable();
              await resetTeamsTable();

              // Insert all decks if not duplicates
              for (const deck of defaultDecks) {
                  await insertDeck(deck);
              }
              // Insert all cards if not duplicate
              for (const card of defaultCards) {
                  await insertCard(card);
              }
              for (const card of defaultCardsETCETERA) {
                  await insertCard(card);
              }
              for (const card of defaultCardsFictionalCharacters) {
                  await insertCard(card);
              }
              for (const card of defaultCardsThings) {
                  await insertCard(card);
              }
              Alert.alert('Restore Complete', 'Premade data has been restored.');
            } catch (err) {
              Alert.alert('Restore Failed', 'An error occurred while restoring data.');
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fishy Bowl</Text>
      <TouchableOpacity
        style={[
          styles.imagePlaceholder,
          bowlHighlighted && styles.bowlHighlighted,
        ]}
        activeOpacity={0.85}
        onPress={() => router.push('/bowl')}
        onPressIn={() => setBowlHighlighted(true)}
        onPressOut={() => setBowlHighlighted(false)}
      >
        <Text style={styles.placeholderText}>🐟</Text>
        <Text style={styles.placeholderLabel}>tap me!</Text>
      </TouchableOpacity>
      <View style={styles.menuColumn}>
        <TouchableOpacity
          style={styles.menuButtonCompact}
          onPress={() => router.push('/game')}
        >
          <Text style={styles.menuTextCompact}>Start</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuButtonCompact}
          onPress={() => router.push('/bowl')}
        >
          <Text style={styles.menuTextCompact}>Bowl</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuButtonCompact}
          onPress={() => router.push('/deck')}
        >
          <Text style={styles.menuTextCompact}>Decks</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuButtonCompact}
          onPress={() => router.push('/how-to-play')}
        >
          <Text style={styles.menuTextCompact}>How To Play</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuButtonCompact}
          onPress={() => router.push('/settings')}
        >
          <Text style={styles.menuTextCompact}>Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuButtonCompact}
          onPress={() => router.push('/team')}
        >
          <Text style={styles.menuTextCompact}>Teams</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.menuButtonCompact, { backgroundColor: '#FFD600' }]}
          onPress={handleRestore}
        >
          <Text style={[styles.menuTextCompact, { color: '#23404A' }]}>Restore</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#A1CEDC',
    
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    marginBottom: 18,
    color: '#15677A',
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  menuColumn: {
    flexDirection: 'column',
    marginTop: 18,
    marginBottom: 32,
    justifyContent: 'center',
    alignItems: 'center',
    width: '90%',
  },
  menuButtonCompact: {
    backgroundColor: '#1D3D47',
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 12,
    marginHorizontal: 4,
    marginVertical: 7,
    alignItems: 'center',
    width: '100%',
    elevation: 2,
  },
  menuTextCompact: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  imagePlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: 'transparent',
    backgroundColor: '#e0f7fa',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 18,
    elevation: 6,
    shadowColor: '#15677A',
    shadowOpacity: 0.13,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    marginBottom: 28,
  },
  placeholderText: {
    color: '#15677A',
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  placeholderLabel: {
    color: '#15677A',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 2,
    letterSpacing: 0.5,
  },
  bowlHighlighted: {
    borderColor: '#1D3D47',
    shadowOpacity: 0.4,
    elevation: 10,
    backgroundColor: '#b2ebf2',
  },
});