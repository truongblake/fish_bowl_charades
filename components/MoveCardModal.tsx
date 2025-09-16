import React from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';

type MoveCardModalProps = {
  visible: boolean;
  onClose: () => void;
  selectedCardIds: string[];
  cards: { id: string; title: string }[];
  allDecks: { id: string; title: string }[];
  handleSelectMoveDeck: (deckId: string) => void;
  styles: any;
};

export default function MoveCardModal({
  visible,
  onClose,
  selectedCardIds,
  cards,
  allDecks,
  handleSelectMoveDeck,
  styles,
}: MoveCardModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        activeOpacity={1}
        style={styles.modalOverlayAbsolute}
        onPress={onClose}
      />
      <View style={styles.modalCardMove}>
        <Text style={[styles.modalTitle, styles.modalTitleMove]}>
          Move Card{selectedCardIds.length > 1 ? 's' : ''}
        </Text>
        <Text style={styles.modalDescMove}>
          Select a deck to move {selectedCardIds.length > 1 ? `${selectedCardIds.length} cards` : `"${cards.find(c => c.id === selectedCardIds[0])?.title}"`} to:
        </Text>
        <ScrollView
          style={styles.moveScrollView}
          contentContainerStyle={styles.moveScrollContent}
          showsVerticalScrollIndicator={false}
        >
          {allDecks.length === 0 ? (
            <Text style={styles.moveNoDecksText}>No other decks available.</Text>
          ) : (
            <View style={styles.moveGrid}>
              {allDecks.map(deck => (
                <TouchableOpacity
                  key={deck.id}
                  style={styles.moveGridBtn}
                  onPress={() => handleSelectMoveDeck(deck.id)}
                >
                  <Text style={styles.moveGridBtnText}>{deck.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
        <TouchableOpacity
          style={styles.moveCancelBtn}
          onPress={onClose}
        >
          <Text style={styles.moveCancelBtnText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}
