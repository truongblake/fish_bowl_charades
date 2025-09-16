import { deleteCardById, getAllDecks, getCardsByDeckId, insertCard, moveCardToDeck, updateCardDescription, updateCardTitle, updateDeckTitle } from '@/database/db';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import BackArrow from './../components/BackArrow';
import PopupCard from './../components/PopupCard';
import { useGameContext } from './../context/GameContext';
import styles from './../styles/deck-card.styles';

// Import modular components
import AddCardModal from './../components/AddCardModal';
import CardOptionsModal from './../components/CardOptionsModal';
import CardRow from './../components/CardRow';
import CircleAddButton from './../components/CircleAddButton';
import MoveCardModal from './../components/MoveCardModal';
import MultiSelectActionBar from './../components/MultiSelectActionBar';

export default function DeckCardsScreen() {
  const router = useRouter();
  const { id, title } = useLocalSearchParams<{ id: string; title: string }>();
  const [deckName, setDeckName] = useState(title || '');
  const [editingName, setEditingName] = useState(false);
  const [cards, setCards] = useState<{ id: number; title: string; description: string }[]>([]);
  const [popupCard, setPopupCard] = useState<any | null>(null);
  const { refreshBowl } = useGameContext(); // <-- Add this line

  // Add Card Modal State
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newCard, setNewCard] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [search, setSearch] = useState('');
  const [listRef, setListRef] = useState<FlatList | null>(null);

  // Action Modal State
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [selectedCard, setSelectedCard] = useState<{ id: number; title: string; description: string } | null>(null);

  // Move Card Modal State
  const [moveModalVisible, setMoveModalVisible] = useState(false);
  const [allDecks, setAllDecks] = useState<{ id: number; title: string }[]>([]);

  // Pressed card state
  const [pressedCardIdx, setPressedCardIdx] = useState<number | null>(null);

  // Multi-select state
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [selectedCardIds, setSelectedCardIds] = useState<number[]>([]);

  // Fetch cards from DB
  const fetchCards = async () => {
    if (!id) return;
    const fetched = await getCardsByDeckId(Number(id));
    setCards(fetched);
  };

  useEffect(() => {
    fetchCards();
  }, [id]);

  useEffect(() => {
    setDeckName(title || '');
  }, [title]);

  const openAddModal = () => {
    setNewCard('');
    setNewDesc('');
    setAddModalVisible(true);
  };

  const closeAddModal = () => {
    setAddModalVisible(false);
    setNewCard('');
    setNewDesc('');
    setSelectedCard(null); // Reset selectedCard after closing modal
  };

  const filteredCards = search
    ? cards.filter(card =>
        card.title.toLowerCase().includes(search.toLowerCase()) ||
        (card.description || '').toLowerCase().includes(search.toLowerCase())
      )
    : cards;

  // Save handler for both add and edit
  const saveAddCard = async () => {
    if (!newCard.trim()) return;
    if (selectedCard) {
      // Edit mode
      await updateCardTitle(selectedCard.id, newCard.trim());
      await updateCardDescription(selectedCard.id, newDesc.trim());
      setSelectedCard(null);
    } else {
      // Add mode
      await insertCard({
        deck_id: Number(id),
        title: newCard.trim(),
        description: newDesc.trim(),
      });
    }
    closeAddModal();
    await fetchCards();
    setTimeout(() => {
      listRef?.scrollToOffset({ offset: 0, animated: true });
    }, 200);
  };

  const removeCard = (idx: number) => {
    const card = filteredCards[idx];
    if (!card) return;
    Alert.alert(
      'Delete Card',
      'Are you sure you want to delete this card?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteCardById(card.id);
            await fetchCards();
            await refreshBowl(); // <-- Add this line to trigger rerender in Bowl
          },
        },
      ]
    );
  };

  // Replace openCardModal and closeCardModal
  const openCardModal = (card: { word: string; desc: string }) => {
    setPopupCard(card);
  };
  const closeCardModal = () => {
    setPopupCard(null);
  };

  const handleDeckNameEdit = async () => {
    if (deckName.trim() && id) {
      await updateDeckTitle(Number(id), deckName.trim());
      setEditingName(false);
    }
  };

  // Handler for long press
  const handleCardLongPress = (card: { id: number; title: string; description: string }) => {
    if (!multiSelectMode) {
      setMultiSelectMode(true);
      setSelectedCardIds([card.id]);
      setSelectedCard(card); // Set for modal actions
      setActionModalVisible(true); // Show bottom sheet/modal
    } else {
      setSelectedCardIds(prev => {
        const newIds = prev.includes(card.id)
          ? prev.filter(id => id !== card.id)
          : [...prev, card.id];
        // If nothing is selected, exit multi-select mode
        if (newIds.length === 0) {
          setMultiSelectMode(false);
          setActionModalVisible(false);
        }
        return newIds;
      });
    }
  };

  // Handler for card press
  const handleCardPress = (card: { id: number; title: string; description: string }) => {
    if (multiSelectMode) {
      setSelectedCardIds(prev => {
        const newIds = prev.includes(card.id)
          ? prev.filter(id => id !== card.id)
          : [...prev, card.id];
        // If nothing is selected, exit multi-select mode
        if (newIds.length === 0) {
          setMultiSelectMode(false);
          setActionModalVisible(false);
        }
        return newIds;
      });
    } else {
      openCardModal({ word: card.title, desc: card.description });
    }
  };

  // Handler for edit (single card)
  const handleEditCard = () => {
    setActionModalVisible(false);
    setNewCard(selectedCard?.title || '');
    setNewDesc(selectedCard?.description || '');
    setAddModalVisible(true);
    clearMultiSelect();
  };

  // Handler for move (single card)
  const handleMoveCard = () => {
    setActionModalVisible(false);
    setMoveModalVisible(true);
  };

  const clearMultiSelect = () => {
    setMultiSelectMode(false);
    setSelectedCardIds([]);
  };

  // Bulk actions
  const handleBulkDelete = async () => {
    Alert.alert(
      'Delete Cards',
      `Are you sure you want to delete ${selectedCardIds.length} card(s)?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            for (const cardId of selectedCardIds) {
              await deleteCardById(cardId);
            }
            await fetchCards();
            await refreshBowl();
            clearMultiSelect();
          },
        },
      ]
    );
  };

  const handleBulkMove = async () => {
    setMoveModalVisible(true);
  };

  const handleBulkEdit = () => {
    // Only one card selected
    const card = cards.find(c => c.id === selectedCardIds[0]);
    if (card) {
      setSelectedCard(card);
      setNewCard(card.title);
      setNewDesc(card.description);
      setAddModalVisible(true);
      clearMultiSelect();
    }
  };

  // Bulk move handler
  const handleSelectMoveDeck = async (deckId: string) => {
    const targetDeckId = Number(deckId);
    for (const cardId of selectedCardIds) {
      await moveCardToDeck(cardId, targetDeckId);
    }
    setMoveModalVisible(false);
    await fetchCards();
    clearMultiSelect();
  };

  // Fetch all decks except current when move modal opens
  useEffect(() => {
    if (moveModalVisible) {
      (async () => {
        const decks = await getAllDecks();
        setAllDecks(decks.filter((d: { id: any; }) => String(d.id) !== String(id)));
      })();
    }
  }, [moveModalVisible, id]);

  return (
    <View style={styles.container}>
      <BackArrow />
      {/* Remove mode indicator banner */}
      {/* Deck header row */}
      <View style={styles.deckHeaderRow}>
        {editingName ? (
          <TextInput
            style={styles.deckNameInput}
            value={deckName}
            onChangeText={setDeckName}
            onBlur={handleDeckNameEdit}
            autoFocus
            placeholder="Deck Name"
            placeholderTextColor="#b0bec5"
          />
        ) : (
          <TouchableOpacity
            style={styles.deckNameTouch}
            activeOpacity={0.7}
            onPress={() => setEditingName(true)}
          >
            <View style={styles.deckNameRow}>
              <Text style={styles.deckNameText}>{deckName}</Text>
              <Text style={styles.pencilIcon}> ✎</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>
      {/* Center the card count */}
      <View style={{ alignItems: 'center', marginVertical: 8 }}>
        <Text style={styles.count}>{cards.length}</Text>
      </View>
      <TextInput
        style={styles.searchBar}
        placeholder="Search..."
        value={search}
        onChangeText={setSearch}
        placeholderTextColor="#b0bec5"
      />
      <View style={styles.divider} />
      <FlatList
        ref={ref => setListRef(ref)}
        data={filteredCards}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({ item, index }) => (
          <CardRow
            item={item}
            index={index}
            isSelected={selectedCardIds.includes(item.id)}
            pressedCardIdx={pressedCardIdx}
            setPressedCardIdx={setPressedCardIdx}
            handleCardPress={handleCardPress}
            handleCardLongPress={handleCardLongPress}
            styles={styles}
          />
        )}
        contentContainerStyle={styles.cardList}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No cards in this deck.</Text>
        }
      />
      <AddCardModal
        visible={addModalVisible}
        onClose={closeAddModal}
        newCard={newCard}
        setNewCard={setNewCard}
        newDesc={newDesc}
        setNewDesc={setNewDesc}
        saveAddCard={saveAddCard}
      />
      <PopupCard card={popupCard} onClose={closeCardModal} aspect />
      <CardOptionsModal
        visible={actionModalVisible && selectedCardIds.length === 1}
        selectedCard={selectedCard ?? undefined}
        handleEditCard={handleEditCard}
        handleMoveCard={handleMoveCard}
        handleDeleteCard={() => {
          setActionModalVisible(false);
          removeCard(cards.findIndex(c => c.id === selectedCard?.id));
          clearMultiSelect();
        }}
        onClose={() => setActionModalVisible(false)}
      />
      <MoveCardModal
        visible={moveModalVisible}
        onClose={() => setMoveModalVisible(false)}
        selectedCardIds={selectedCardIds.map(String)}
        cards={cards.map(card => ({ id: String(card.id), title: card.title }))}
        allDecks={allDecks.map(deck => ({ id: String(deck.id), title: deck.title }))}
        handleSelectMoveDeck={handleSelectMoveDeck}
        styles={styles}
      />
      {/* MultiSelectActionBar always shown in multiSelectMode */}
      {multiSelectMode && (
        <MultiSelectActionBar
          multiSelectMode={multiSelectMode}
          selectedCardIds={selectedCardIds.map(String)}
          handleBulkMove={handleBulkMove}
          handleBulkDelete={handleBulkDelete}
          handleBulkEdit={handleBulkEdit}
          clearMultiSelect={clearMultiSelect}
          showAlways={true}
        />
      )}
      {/* Floating Add Button (hide in multi-select mode) */}
      {!multiSelectMode && (
        <CircleAddButton
          onPress={openAddModal}
          accessibilityLabel="Add Card"
        />
      )}
    </View>
  );
}