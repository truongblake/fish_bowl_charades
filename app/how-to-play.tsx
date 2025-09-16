import { router } from 'expo-router';
import React, { useState } from 'react';
import { View, Text, StyleSheet, useWindowDimensions, TouchableOpacity, Pressable, ScrollView } from 'react-native';
import BackArrow from '../components/BackArrow';
import styles from './../styles/how-to-play.styles';

export default function HowToPlayScreen() {
  const { width } = useWindowDimensions();
  const cardWidth = Math.max(260, Math.min(width * 0.88, 400));
  const [flipped, setFlipped] = useState(false);

  const handleNext = () => setFlipped(true);
  const handleBack = () => setFlipped(false);

  return (
    <View style={styles.container}>
      <BackArrow />
      <View style={[styles.card, { width: cardWidth, aspectRatio: 2 / 3 }]}>
        <Text style={styles.title}>How To Play</Text>
        <View style={styles.progressRow}>
          <View style={[styles.progressDot, !flipped && styles.progressDotActive]} />
          <View style={[styles.progressDot, flipped && styles.progressDotActive]} />
        </View>
        <ScrollView style={styles.instructionsScroll} contentContainerStyle={styles.instructionsWrapper} showsVerticalScrollIndicator={false}>
          <Text style={styles.instructions}>
            {flipped ? (
              <>
                <Text style={styles.sectionTitle}>Turn Rules</Text>
                {"\n"}Teams alternate 1-minute turns.{"\n"}
                Correct guesses = 1 point.{"\n"}
                Continue until all clues are used each round.{"\n\n"}
                <Text style={styles.sectionTitle}>Win Condition</Text>
                {"\n"}Add up points after Round 3.{"\n"}
                The team with the most total points wins!
              </>
            ) : (
              <>
                <Text style={styles.sectionTitle}>Setup</Text>
                {"\n"}Split into 2 teams. Each player writes 3–5 words/phrases (or use app decks). All clues go into a "bowl". The game play will consist of 3 rounds.{"\n\n"}
                <Text style={styles.sectionTitle}>Round 1: Taboo</Text>
                {"\n"}Describe the word without using the word or rhyming. Team guesses as many words as possible in 1 minute.{"\n\n"}
                <Text style={styles.sectionTitle}>Round 2: Charades</Text>
                {"\n"}Act it out — no words, sounds, or props.{"\n\n"}
                <Text style={styles.sectionTitle}>Round 3: Password</Text>
                {"\n"}Say only one word to describe the clue.
              </>
            )}
          </Text>
        </ScrollView>
        <View style={styles.buttonRow}>
          <Pressable
            style={({ pressed }) => [
              styles.navBtn,
              pressed && styles.navBtnPressed,
            ]}
            onPress={flipped ? handleBack : handleNext}
            accessibilityLabel={flipped ? "Back" : "Next"}
          >
            <Text style={styles.navBtnText}>{flipped ? "Back" : "Next"}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}