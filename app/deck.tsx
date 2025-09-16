import { deleteDeckById, getAllDecks, insertDeck, updateDeckFavorite } from '@/database/db'; // update imports
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import BackArrow from '../components/BackArrow';
import CircleAddButton from '../components/CircleAddButton';
import styles from './../styles/deck.styles';

type Deck = {
  is_favorite: unknown;
  created_at: string | number | Date;
  id: string;
  title: string;
  // add other properties if needed
};

export default function DeckScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [favorite, setFavorite] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newDeckName, setNewDeckName] = useState('');
  const [decks, setDecks] = useState<Deck[]>([]);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deckToDelete, setDeckToDelete] = useState<Deck | null>(null);
  const [deckCardCounts, setDeckCardCounts] = useState<{ [id: string]: number }>({});
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [sortOption, setSortOption] = useState<'name' | 'count' | 'recent' | 'favorite'>('recent');

  // Fetch decks and card counts from DB
  const fetchDecksAndCounts = useCallback(async () => {
    const decks = await getAllDecks();
    setDecks(decks);
    const counts: { [id: string]: number } = {};
    decks.forEach((deck: { id: string | number; number_of_cards: number; }) => {
      counts[deck.id] = deck.number_of_cards || 0;
    });
    setDeckCardCounts(counts);
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      fetchDecksAndCounts();
    }, [fetchDecksAndCounts])
  );

  // Sorting and filtering logic
  const sortedDecks = useMemo(() => {
    let arr = [...decks];
    if (sortOption === 'favorite') {
      arr = arr.filter(d => d.is_favorite); // Only favorites
    }
    if (sortOption === 'name') {
      arr.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortOption === 'count') {
      arr.sort((a, b) => (deckCardCounts[b.id] || 0) - (deckCardCounts[a.id] || 0));
    } else if (sortOption === 'recent') {
      arr.sort((a, b) => {
        // If created_at exists, sort by it, else fallback to id
        if (a.created_at && b.created_at) {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return Number(b.id) - Number(a.id);
      });
    }
    return arr;
  }, [decks, deckCardCounts, sortOption]);

  const filteredCategories = useMemo(() => {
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
      pathname: '/deck-cards',
      params: { id: deck.id, title: deck.title },
    });
  };

  const handleAddDeck = async () => {
    if (!newDeckName.trim()) return;
    try {
      await insertDeck({ title: newDeckName.trim() });
      setNewDeckName('');
      setAddModalVisible(false);
      await fetchDecksAndCounts();
    } catch (error) {
      Alert.alert('Error', 'Failed to add deck.');
    }
  };

  const handleDeckLongPress = (deck: any) => {
    setDeckToDelete(deck);
    setDeleteModalVisible(true);
  };

  const confirmDeleteDeck = async () => {
    if (!deckToDelete) return;
    try {
      await deleteDeckById(deckToDelete.id);
      setDeleteModalVisible(false);
      setDeckToDelete(null);
      await fetchDecksAndCounts();
    } catch (error) {
      Alert.alert('Error', 'Failed to delete deck.');
    }
  };

  const handleToggleFavorite = async (deck: any) => {
    try {
      const newFavorite = deck.is_favorite ? 0 : 1;
      await updateDeckFavorite(deck.id, newFavorite);
      // Update local state for instant feedback
      setDecks(prev =>
        prev.map(d =>
          d.id === deck.id ? { ...d, is_favorite: newFavorite } : d
        )
      );
    } catch (e) {
      Alert.alert('Error', 'Failed to update favorite.');
    }
  };

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.categoryBox}
      activeOpacity={0.8}
      onPress={() => handleDeckPress(item)}
      onLongPress={() => handleDeckLongPress(item)}
    >
      <View style={styles.categoryIcon}>
        <Text style={styles.iconText}>{item.title[0]}</Text>
      </View>
      <Text style={styles.categoryText}>{item.title}</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{deckCardCounts[item.id] || 0}</Text>
      </View>
      {/* Favorite Star */}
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
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <BackArrow />
      <Text style={styles.title}>Decks</Text>
      <Text style={styles.subtitle}>Browse, search, and manage your decks below.</Text>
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
        {/* Dropdown Filter Button */}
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
          data={filteredCategories}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        />
        {/* Floating Add Deck Button */}
        <CircleAddButton
          onPress={() => setAddModalVisible(true)}
          accessibilityLabel="Add Deck"
        />
        {/* Add Deck Modal */}
        {addModalVisible && (
          <Modal
            visible={addModalVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setAddModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalCardEnhanced}>
                <Text style={styles.modalTitleEnhanced}>Add New Deck</Text>
                <TextInput
                  style={styles.modalInputEnhanced}
                  placeholder="Deck Name"
                  value={newDeckName}
                  onChangeText={setNewDeckName}
                  autoFocus
                  placeholderTextColor="#b0bec5"
                  onSubmitEditing={handleAddDeck}
                  maxLength={32}
                  returnKeyType="done"
                />
                <View style={styles.modalBtnRowEnhanced}>
                  <TouchableOpacity style={styles.cancelBtnEnhanced} onPress={() => setAddModalVisible(false)}>
                    <Text style={styles.cancelBtnTextEnhanced}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.saveBtnEnhanced} onPress={handleAddDeck}>
                    <Text style={styles.saveBtnTextEnhanced}>Save</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        )}
        {/* Delete Deck Bottom Sheet Modal */}
        <Modal
          visible={deleteModalVisible && !!deckToDelete}
          transparent
          animationType="slide"
          onRequestClose={() => setDeleteModalVisible(false)}
        >
          <TouchableOpacity
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.25)',
              justifyContent: 'flex-end',
            }}
            activeOpacity={1}
            onPress={() => setDeleteModalVisible(false)}
          >
            <View
              style={{
                backgroundColor: '#fff',
                borderTopLeftRadius: 18,
                borderTopRightRadius: 18,
                padding: 24,
                alignItems: 'center',
                elevation: 12,
                shadowColor: '#000',
                shadowOpacity: 0.18,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: -4 },
              }}
              onStartShouldSetResponder={() => true}
              onTouchEnd={e => e.stopPropagation()}
            >
              <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#15677A', marginBottom: 8 }}>
                Deck Options
              </Text>
              <Text style={{ fontSize: 16, color: '#23404A', marginBottom: 18, textAlign: 'center' }}>
                What would you like to do with <Text style={{ fontWeight: 'bold' }}>"{deckToDelete?.title}"</Text>?
              </Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginBottom: 12 }}>
                <TouchableOpacity
                  style={{
                    flex: 1,
                    backgroundColor: '#FF5252',
                    borderRadius: 12,
                    paddingVertical: 16,
                    marginHorizontal: 8,
                    alignItems: 'center',
                    flexDirection: 'row',
                    justifyContent: 'center',
                    elevation: 2,
                  }}
                  onPress={confirmDeleteDeck}
                >
                  <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Delete</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={{
                  backgroundColor: '#ececec',
                  borderRadius: 12,
                  paddingVertical: 16,
                  width: '100%',
                  alignItems: 'center',
                  marginTop: 4,
                  elevation: 1,
                }}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={{ color: '#23404A', fontWeight: 'bold', fontSize: 16 }}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      </View>
    </View>
  );
}