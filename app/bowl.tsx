import { getAllDecks, removeDeckFromBowl } from '@/database/db';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import BackArrow from './../components/BackArrow';
import { useGameContext } from './../context/GameContext';
import styles from './../styles/bowl.styles';

export default function BowlScreen() {
  const router = useRouter();
  const { refreshBowl } = useGameContext();
  const [allDecks, setAllDecks] = useState<any[]>([]);
  const [deckCardCounts, setDeckCardCounts] = useState<{ [id: string]: number }>({});

  // Fetch all decks and card counts from DB on focus
  const fetchDecksAndCounts = useCallback(async () => {
    const decks = await getAllDecks();
    setAllDecks(decks);
    const counts: { [id: string]: number } = {};
    decks.forEach((deck: { id: string | number; number_of_cards_in_bowl: number; }) => {
      counts[deck.id] = deck.number_of_cards_in_bowl || 0;
    });
    setDeckCardCounts(counts);
    await refreshBowl();
  }, [refreshBowl]);

  useFocusEffect(
    useCallback(() => {
      fetchDecksAndCounts();
    }, [fetchDecksAndCounts])
  );

  const removeDeck = async (deckId: string) => {
    const deck = allDecks.find(d => String(d.id) === String(deckId));
    if (deck) {
      // Remove deck from bowl using new function
      await removeDeckFromBowl(deck.id);

      setAllDecks(prev =>
        prev.map(d =>
          String(d.id) === String(deckId)
            ? { ...d, in_bowl: 0, number_of_cards_in_bowl: 0 }
            : d
        )
      );
      setDeckCardCounts(prev => ({
        ...prev,
        [deckId]: 0
      }));
      await refreshBowl();
    }
  };

  // Calculate total cards in the bowl
  const totalCards = allDecks
    .filter(deck => deck.in_bowl === 1)
    .reduce((sum, deck) => sum + (deckCardCounts[deck.id] || 0), 0);

  return (
    <View style={styles.container}>
      <BackArrow />
      <View style={styles.headerRow}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Bowl</Text>
          <View style={styles.cardCountBadge}>
            <Text style={styles.cardCountText}>{totalCards}</Text>
            <Text style={styles.cardCountLabel}>cards</Text>
          </View>
        </View>
      </View>
      {/* Plus Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() =>
          router.push({
            pathname: '/bowl-add',
            params: {
              bowlIds: allDecks.filter(d => d.in_bowl === 1).map(d => d.id).join(',')
            }
          })
        }
        accessibilityLabel="Add Deck"
        accessible
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
      {/* Decks in Bowl */}
      <FlatList
        data={allDecks.filter(d => d.in_bowl === 1)}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <View style={[styles.deckRow]}>
            <View style={[
              styles.deckBox,
              { borderColor: '#FFD600', backgroundColor: '#FFF59D' }
            ]}>
              <Text style={styles.deckText}>{item.title}</Text>
              <View style={styles.deckCardCount}>
                <Text style={styles.deckCardCountText}>
                  {deckCardCounts[item.id] === undefined ? '...' : `${deckCardCounts[item.id]} cards`}
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.removeBtn} onPress={() => removeDeck(item.id)}>
              <Text style={styles.removeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={styles.deckList}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No decks in the bowl.</Text>
        }
      />
      {/* Removed Add Deck Modal */}
    </View>
  );
}