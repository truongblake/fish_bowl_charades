import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, Text } from 'react-native';

type CardRowProps = {
  item: { title: string; [key: string]: any };
  index: number;
  isSelected: boolean;
  pressedCardIdx: number | null;
  setPressedCardIdx: (idx: number | null) => void;
  handleCardPress: (item: any) => void;
  handleCardLongPress: (item: any) => void;
  styles: { [key: string]: any };
};

export default function CardRow({
  item,
  index,
  isSelected,
  pressedCardIdx,
  setPressedCardIdx,
  handleCardPress,
  handleCardLongPress,
  styles,
}: CardRowProps) {
  return (
    <Pressable
      style={[
        styles.cardRow,
        pressedCardIdx === index && styles.cardRowPressed,
        isSelected && styles.cardRowSelected
      ]}
      onPress={() => handleCardPress(item)}
      onLongPress={() => handleCardLongPress(item)}
      onPressIn={() => setPressedCardIdx(index)}
      onPressOut={() => setPressedCardIdx(null)}
    >
      <Text style={styles.cardText}>{item.title}</Text>
      {isSelected && (
        <MaterialIcons name="check-circle" size={22} color="#FFD600" style={{ marginLeft: 8 }} />
      )}
    </Pressable>
  );
}
