import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import styles from './../styles/game.styles';

type GameContentWrapperProps = {
  currentCard?: {
    title: string;
    description?: string;
    deck_id: string | number;
    [key: string]: any;
  };
  showDescriptions: boolean;
  decksMap: { [key: string]: string };
};

export default function GameContentWrapper({ currentCard, showDescriptions, decksMap }: GameContentWrapperProps) {
  return (
    <View style={styles.gameContentWrapper}>
      {currentCard ? (
        <>
          <Text style={styles.cardTitle}>{currentCard.title}</Text>
          {showDescriptions && currentCard.description ? (
            <ScrollView style={{ maxHeight: 120, width: '100%', marginBottom: 8 }}>
              <Text style={styles.cardDescription}>{currentCard.description}</Text>
            </ScrollView>
          ) : null}
          <Text
            style={{
              color: '#b0bec5',
              fontSize: 13,
              fontStyle: 'italic',
              marginTop: 18,
              textAlign: 'center',
            }}
          >
            {decksMap[(currentCard as any).deck_id] || 'Unknown'}
          </Text>
        </>
      ) : (
        <Text style={styles.instructions}>No more cards!</Text>
      )}
    </View>
  );
}
