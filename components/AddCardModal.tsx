import React from 'react';
import { Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

type AddCardModalProps = {
  visible: boolean;
  onClose: () => void;
  newCard: string;
  setNewCard: (text: string) => void;
  newDesc: string;
  setNewDesc: (text: string) => void;
  saveAddCard: () => void;
};

export default function AddCardModal({
  visible,
  onClose,
  newCard,
  setNewCard,
  newDesc,
  setNewDesc,
  saveAddCard,
}: AddCardModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.modalCardAspect}>
            <Text style={styles.modalTitle}>Add Card</Text>
            <TextInput
              style={styles.input}
              placeholder="Card Title"
              value={newCard}
              onChangeText={setNewCard}
              returnKeyType="next"
              placeholderTextColor="#b0bec5"
            />
            <TextInput
              style={styles.inputDescTall}
              placeholder="Description"
              value={newDesc}
              onChangeText={setNewDesc}
              returnKeyType="done"
              multiline
              placeholderTextColor="#b0bec5"
            />
            <View style={styles.modalBtnRow}>
              <TouchableOpacity style={styles.saveBtn} onPress={saveAddCard}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 0,
    minWidth: 260,
    maxWidth: 340,
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#15677A',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  modalCardAspect: {
    width: 260,
    aspectRatio: 2 / 3,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#15677A',
    marginBottom: 18,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    backgroundColor: '#F0F4F8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    color: '#1D3D47',
    borderWidth: 1,
    borderColor: '#b2ebf2',
    marginBottom: 12,
  },
  inputDescTall: {
    width: '100%',
    backgroundColor: '#F0F4F8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    color: '#1D3D47',
    borderWidth: 1,
    borderColor: '#b2ebf2',
    marginBottom: 18,
    minHeight: 120,
    maxHeight: 180,
    textAlignVertical: 'top',
  },
  modalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 6,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: '#15677A',
    borderRadius: 8,
    paddingVertical: 10,
    marginRight: 8,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#15677A',
    paddingVertical: 10,
    marginLeft: 8,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#15677A',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
