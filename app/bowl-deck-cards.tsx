import { addCardToBowl, getCardsByDeckId, removeCardFromBowl } from '@/database/db';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import BackArrow from './../components/BackArrow';
import PopupCard from './../components/PopupCard';
import styles from './../styles/bowl-deck-cards.styles';

export default function BowlDeckCardsScreen() {
  const router = useRouter();
  const { id, title } = useLocalSearchParams<{ id: string; title: string }>();
  const [cards, setCards] = useState<{ id: number; title: string; description: string; in_bowl?: boolean | number }[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalCard, setModalCard] = useState<{ word?: string; desc?: string; title?: string; description?: string } | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchCards = async () => {
      if (id) {
        const fetched = await getCardsByDeckId(Number(id));
        // Ensure in_bowl is always integer 0 or 1
        setCards(fetched.map((card: { in_bowl: any; }) => ({
          ...card,
          in_bowl: card.in_bowl ? 1 : 0
        })));
      }
    };
    fetchCards();
  }, [id]);

  const openCardModal = (card: { word?: string; desc?: string; title?: string; description?: string }) => {
    setModalCard(card);
    setModalVisible(true);
  };

  const closeCardModal = () => {
    setModalVisible(false);
    setModalCard(null);
  };

  // Toggle in_bowl and highlight on tap
  const handleCardPress = async (card: any) => {
    if (card.in_bowl === 1) {
      await removeCardFromBowl(card.id);
    } else {
      await addCardToBowl(card.id);
    }
    // Re-fetch cards from DB and ensure in_bowl is integer
    if (id) {
      const fetched = await getCardsByDeckId(Number(id));
      setCards(fetched.map((card: { in_bowl: any; }) => ({
        ...card,
        in_bowl: card.in_bowl ? 1 : 0
      })));
    }
  };

  // Show modal on long press
  const handleCardLongPress = (card: any) => {
    openCardModal({ word: card.title, desc: card.description, ...card });
  };

  // Filtered cards by search
  const filteredCards = search
    ? cards.filter(card =>
        card.title.toLowerCase().includes(search.toLowerCase()) ||
        (card.description || '').toLowerCase().includes(search.toLowerCase())
      )
    : cards;

  return (
    <View style={styles.container}>
      <BackArrow />
      <View style={styles.deckHeaderRow}>
        <Text style={styles.deckNameText}>{title}</Text>
      </View>
      <Text style={styles.count}>{cards.length}</Text>
      <TextInput
        style={styles.searchBar}
        placeholder="Search..."
        value={search}
        onChangeText={setSearch}
        placeholderTextColor="#b0bec5"
      />
      <View style={styles.divider} />
      <FlatList
        data={filteredCards}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({ item }) => (
          <Pressable
            style={[
              styles.cardRow,
              item.in_bowl === 1 ? { backgroundColor: '#FFF59D', borderColor: '#FFD600' } : null
            ]}
            onPress={() => handleCardPress(item)}
            onLongPress={() => handleCardLongPress(item)}
          >
            <Text style={styles.cardText}>{item.title}</Text>
          </Pressable>
        )}
        contentContainerStyle={styles.cardList}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No cards in this deck.</Text>
        }
      />
      {/* Use PopupCard instead of custom Modal */}
      <PopupCard
        card={modalCard}
        onClose={closeCardModal}
        aspect={true}
      />
    </View>
  );
}