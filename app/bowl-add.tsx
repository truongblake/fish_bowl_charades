import { addDeckToBowl, getAllDecks, removeDeckFromBowl, updateDeckFavorite, updateDeckInBowlStatus, updateDeckNumberOfCardsInBowl } from '@/database/db';
import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import BackArrow from './../components/BackArrow';
import styles from './../styles/bowl-add.styles';

export default function BowlAddScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [decks, setDecks] = useState<any[]>([]);
  const [deckCardCounts, setDeckCardCounts] = useState<{ [id: string]: number }>({});
  const [search, setSearch] = useState('');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [sortOption, setSortOption] = useState<'name' | 'count' | 'recent' | 'favorite'>('recent');

  // Fetch decks/cards logic as a function
  const fetchDecksAndCounts = useCallback(async () => {
    const fetchedDecks = await getAllDecks();
    setDecks(fetchedDecks);
    const counts: { [id: string]: number } = {};
    for (const deck of fetchedDecks) {
      counts[deck.id] = deck.number_of_cards || 0;
    }
    setDeckCardCounts(counts);
  }, []);

  // Fetch on focus
  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchData = async () => {
        await fetchDecksAndCounts();
      };
      fetchData();
      return () => { isActive = false; };
    }, [fetchDecksAndCounts])
  );

  // Sorting and filtering logic
  const sortedDecks = useMemo(() => {
    let arr = decks;
    if (sortOption === 'favorite') {
      arr = arr.filter(d => d.is_favorite);
    }
    if (sortOption === 'name') {
      arr = [...arr].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortOption === 'count') {
      arr = [...arr].sort((a, b) => (deckCardCounts[b.id] || 0) - (deckCardCounts[a.id] || 0));
    } else if (sortOption === 'recent') {
      arr = [...arr].sort((a, b) => {
        if (a.created_at && b.created_at) {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return Number(b.id) - Number(a.id);
      });
    }
    return arr;
  }, [decks, deckCardCounts, sortOption]);

  const filteredDecks = useMemo(() => {
    let filtered = sortedDecks;
    if (search.trim()) {
      try {
        const regex = new RegExp(search, 'i');
        filtered = filtered.filter(cat => regex.test(cat.title));
      } catch {
        filtered = [];
      }
    }
    return filtered;
  }, [search, sortedDecks]);

  const handleDeckPress = (deck: any) => {
    router.push({
      pathname: '/bowl-deck-cards',
      params: { id: deck.id, title: deck.title },
    });
  };

  const handleDeckLongPress = async (deck: any) => {
    const newInBowl = deck.in_bowl ? 0 : 1;
    // Optimistically update UI immediately
    setDecks(prev =>
      prev.map(d =>
        d.id === deck.id ? { ...d, in_bowl: newInBowl } : d
      )
    );
    // Add/remove deck to/from bowl using new functions
    if (newInBowl) {
      await addDeckToBowl(deck.id);
    } else {
      await removeDeckFromBowl(deck.id);
    }
    // Update deck's number_of_cards_in_bowl property
    await updateDeckNumberOfCardsInBowl(deck.id, newInBowl ? deckCardCounts[deck.id] || 0 : 0);
    // Ensure deck's in_bowl property is correct after batch update
    await updateDeckInBowlStatus(deck.id);
    // Optionally re-fetch from DB to ensure sync (uncomment if needed)
    // await fetchDecksAndCounts();
  };

  // Add: toggle favorite
  const handleToggleFavorite = async (deck: any) => {
    try {
      const newFavorite = deck.is_favorite ? 0 : 1;
      setDecks(prev =>
        prev.map(d =>
          d.id === deck.id ? { ...d, is_favorite: newFavorite } : d
        )
      );
      await updateDeckFavorite(deck.id, newFavorite);
      // Optionally re-fetch from DB to ensure sync (uncomment if needed)
      // await fetchDecksAndCounts();
    } catch (e) {
      // Optionally show error
    }
  };

  const renderItem = ({ item }: any) => {
    const inBowl = !!item.in_bowl;
    return (
      <TouchableOpacity
        style={[
          styles.categoryBox,
          inBowl && styles.categoryBoxSelected
        ]}
        activeOpacity={0.8}
        onPress={() => handleDeckLongPress(item)}
        onLongPress={() => handleDeckPress(item)}
      >
        <View style={styles.categoryIcon}>
          <Text style={styles.iconText}>{item.title[0]}</Text>
        </View>
        <Text style={styles.categoryText}>{item.title}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{deckCardCounts[item.id] || 0}</Text>
        </View>
        {/* Interactable Favorite Star */}
        <TouchableOpacity
          style={styles.deckStarBtn}
          onPress={e => {
            e.stopPropagation?.();
            handleToggleFavorite(item);
          }}
          activeOpacity={0.7}
        >
          <Text style={[styles.deckStar, item.is_favorite ? styles.deckStarActive : null]}>
            {item.is_favorite ? '★' : '☆'}
          </Text>
        </TouchableOpacity>
        {inBowl && (
          <Text style={styles.inBowlLabel}>In Bowl</Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <BackArrow />
      <Text style={styles.title}>Add Decks to Bowl</Text>
      <Text style={styles.subtitle}>Tap and hold to add/remove from bowl.</Text>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchBar}
          placeholder="Search decks..."
          placeholderTextColor="#b0bec5"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={styles.clearBtn}>✕</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.filterBtn}
          onPress={() => setFilterModalVisible(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.filterBtnText}>
            {sortOption === 'name' && 'Name'}
            {sortOption === 'count' && 'Card Count'}
            {sortOption === 'recent' && 'Recently Added'}
            {sortOption === 'favorite' && 'Favorites'}
            {' ▼'}
          </Text>
        </TouchableOpacity>
      </View>
      {/* Filter Modal */}
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={() => setFilterModalVisible(false)}
        >
          <View style={styles.filterModalCard}>
            <Text style={styles.filterModalTitle}>Sort Decks By</Text>
            <TouchableOpacity
              style={styles.filterOption}
              onPress={() => {
                setSortOption('name');
                setFilterModalVisible(false);
              }}
            >
              <Text style={sortOption === 'name' ? styles.filterOptionSelected : styles.filterOptionText}>Name</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.filterOption}
              onPress={() => {
                setSortOption('count');
                setFilterModalVisible(false);
              }}
            >
              <Text style={sortOption === 'count' ? styles.filterOptionSelected : styles.filterOptionText}>Card Count</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.filterOption}
              onPress={() => {
                setSortOption('recent');
                setFilterModalVisible(false);
              }}
            >
              <Text style={sortOption === 'recent' ? styles.filterOptionSelected : styles.filterOptionText}>Recently Added</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.filterOption}
              onPress={() => {
                setSortOption('favorite');
                setFilterModalVisible(false);
              }}
            >
              <Text style={sortOption === 'favorite' ? styles.filterOptionSelected : styles.filterOptionText}>Favorites</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
      <View style={styles.divider} />
      <View style={styles.gridWrapper}>
        <FlatList
          data={filteredDecks}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No decks found.</Text>
          }
        />
      </View>
    </View>
  );
}
