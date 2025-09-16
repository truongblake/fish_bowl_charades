import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';

export default function PopupCard({
  card,
  onClose,
  aspect = true,
}: {
  card: any;
  onClose: () => void;
  aspect?: boolean;
}) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.max(260, Math.min(width * 0.8, 400));

  if (!card) return null;
  return (
    <Modal
      visible={!!card}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.popupOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={[
          styles.popupCard,
          { width: cardWidth },
          aspect && styles.popupCardAspect
        ]}>
          <Text style={styles.popupTitle}>{card.title || card.word}</Text>
          <View style={styles.cardContainer}>
            <ScrollView style={styles.scrollableDesc}>
              <Text style={styles.popupDesc}>
                {card.description !== undefined
                  ? card.description || '(No description)'
                  : card.desc !== undefined
                  ? card.desc || '(No description)'
                  : '(No description)'}
              </Text>
            </ScrollView>
          </View>
          <TouchableOpacity
            style={styles.popupCloseBtn}
            onPress={onClose}
          >
            <Text style={styles.popupCloseText}>Close</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  popupOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.28)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popupCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    justifyContent: 'space-between',
    minHeight: 260,
  },
  popupCardAspect: {
    width: 260,
    aspectRatio: 2 / 3,
    justifyContent: 'space-between',
    padding: 28,
  },
  popupTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#15677A',
    marginTop: '25%',
    marginBottom: 18,
    textAlign: 'center',
  },
  popupDesc: {
    fontSize: 16,
    color: '#23404A',
    textAlign: 'center',
    marginBottom: 18,
    opacity: 0.9,
  },
  popupCloseBtn: {
    backgroundColor: '#15677A',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 10,
    marginTop: 6,
    alignSelf: 'center',
  },
  popupCloseText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  cardContainer: {
    width: '100%',
    alignItems: 'center',
  },
  scrollableDesc: {
    maxHeight: 150,
    width: '100%',
  },
});