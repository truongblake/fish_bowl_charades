import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';

type MultiSelectActionBarProps = {
  multiSelectMode: boolean;
  selectedCardIds: string[];
  handleBulkMove: () => void;
  handleBulkDelete: () => void;
  handleBulkEdit: () => void;
  clearMultiSelect: () => void;
  showAlways?: boolean;
};

export default function MultiSelectActionBar({
  multiSelectMode,
  selectedCardIds,
  handleBulkMove,
  handleBulkDelete,
  handleBulkEdit,
  clearMultiSelect,
  showAlways,
}: MultiSelectActionBarProps) {
  if (!multiSelectMode) return null;
  return (
    <View style={{
      position: 'absolute',
      right: 24,
      bottom: 36,
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: 16,
    }}>
      {/* Only show bulk actions if something is selected */}
      {selectedCardIds.length > 0 && (
        <>
          <TouchableOpacity
            style={{
              backgroundColor: '#FFF59D',
              borderRadius: 28,
              width: 56,
              height: 56,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8,
              elevation: 6,
            }}
            onPress={handleBulkMove}
          >
            <MaterialIcons name="drive-file-move" size={32} color="#23404A" />
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              backgroundColor: '#FF5252',
              borderRadius: 28,
              width: 56,
              height: 56,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8,
              elevation: 6,
            }}
            onPress={handleBulkDelete}
          >
            <MaterialIcons name="delete" size={32} color="#fff" />
          </TouchableOpacity>
          {selectedCardIds.length === 1 && (
            <TouchableOpacity
              style={{
                backgroundColor: '#FFD600',
                borderRadius: 28,
                width: 56,
                height: 56,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 8,
                elevation: 6,
              }}
              onPress={handleBulkEdit}
            >
              <MaterialIcons name="edit" size={32} color="#23404A" />
            </TouchableOpacity>
          )}
        </>
      )}
      {/* Always show the X button to exit multi-select mode if showAlways is true */}
      {(showAlways || selectedCardIds.length === 0 || selectedCardIds.length > 0) && (
        <TouchableOpacity
          style={{
            backgroundColor: '#ececec',
            borderRadius: 28,
            width: 56,
            height: 56,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 8,
            elevation: 6,
          }}
          onPress={clearMultiSelect}
        >
          <MaterialIcons name="close" size={32} color="#23404A" />
        </TouchableOpacity>
      )}
    </View>
  );
}
