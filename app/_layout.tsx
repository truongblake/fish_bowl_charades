import { defaultCards, defaultCardsETCETERA, defaultCardsFictionalCharacters, defaultCardsThings } from '@/database/defaultCards';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import 'react-native-reanimated';
import { anyDecksExist, createCardsTableIfNotExists, createDecksTableIfNotExists, createTeamsTableIfNotExists, insertCard, insertDeck } from '../database/db'; // Add getAllSamples
import { defaultDecks } from '../database/defaultDecks';
import GameProvider from './../context/GameContext';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    (async () => {
      try {

        await createDecksTableIfNotExists();
        await createCardsTableIfNotExists();
        await createTeamsTableIfNotExists();

        const decksExist = await anyDecksExist();
        if (!decksExist) {

          for (const deck of defaultDecks) {
              await insertDeck(deck);
          }

          for (const card of defaultCards) {
              await insertCard(card);
          }

          for (const card of defaultCardsETCETERA) {
            await insertCard(card);
          }

          for (const card of defaultCardsFictionalCharacters) {
            await insertCard(card);
          }

          for (const card of defaultCardsThings) {
            await insertCard(card);
          }
          
        }
      } catch (err) {
        console.log('DB error:', err);
      }
    })();
  }, []);

  return (
    <GameProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'none',
          }}
        >
          <Stack.Screen name="index" />
        </Stack>
        <StatusBar style="auto" />
    </GameProvider>
  );
}
