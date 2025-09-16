import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';

type CardOptionsModalProps = {
  visible: boolean;
  selectedCard?: { title?: string };
  handleEditCard: () => void;
  handleMoveCard: () => void;
  handleDeleteCard: () => void;
  onClose: () => void;
};

export default function CardOptionsModal({
  visible,
  selectedCard,
  handleEditCard,
  handleMoveCard,
  handleDeleteCard,
  onClose,
}: CardOptionsModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.25)',
          justifyContent: 'flex-end',
        }}
        activeOpacity={1}
        onPress={onClose}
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
            Card Options
          </Text>
          <Text style={{ fontSize: 16, color: '#23404A', marginBottom: 18, textAlign: 'center' }}>
            What would you like to do with <Text style={{ fontWeight: 'bold' }}>"{selectedCard?.title}"</Text>?
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginBottom: 12 }}>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: '#FFD600',
                borderRadius: 12,
                paddingVertical: 16,
                marginHorizontal: 8,
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
                elevation: 2,
              }}
              onPress={handleEditCard}
            >
              <MaterialIcons name="edit" size={24} color="#23404A" style={{ marginRight: 8 }} />
              <Text style={{ color: '#23404A', fontWeight: 'bold', fontSize: 16 }}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: '#FFF59D',
                borderRadius: 12,
                paddingVertical: 16,
                marginHorizontal: 8,
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
                elevation: 2,
              }}
              onPress={handleMoveCard}
            >
              <MaterialIcons name="drive-file-move" size={24} color="#23404A" style={{ marginRight: 8 }} />
              <Text style={{ color: '#23404A', fontWeight: 'bold', fontSize: 16 }}>Move</Text>
            </TouchableOpacity>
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
              onPress={handleDeleteCard}
            >
              <MaterialIcons name="delete" size={24} color="#fff" style={{ marginRight: 8 }} />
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
            onPress={onClose}
          >
            <MaterialIcons name="close" size={22} color="#23404A" style={{ marginRight: 8 }} />
            <Text style={{ color: '#23404A', fontWeight: 'bold', fontSize: 16 }}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}
