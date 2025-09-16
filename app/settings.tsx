import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Switch, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import BackArrow from './../components/BackArrow';
import { useGameContext } from './../context/GameContext';
import styles from './../styles/settings.styles';

export default function SettingsScreen() {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const cardWidth = Math.max(260, Math.min(width * 0.9, 420));

  const {
    roundTime, setRoundTime,
    numPasses, setNumPasses,
    numCards, setNumCards,
    showDescriptions, setShowDescriptions,
    repeatCards, setRepeatCards,
  } = useGameContext();

  const [saved, setSaved] = useState(false);
  const [roundTimeInput, setRoundTimeInput] = useState(String(roundTime));

  // Sync context value to input if changed externally
  React.useEffect(() => {
    setRoundTimeInput(String(roundTime));
  }, [roundTime]);

  const handleRoundTimeChange = (v: string) => {
    const cleaned = v.replace(/[^0-9]/g, '');
    setRoundTimeInput(cleaned);
    if (cleaned === '') {
      // Don't update context yet, wait for blur or save
      return;
    }
    setRoundTime(Number(cleaned));
  };

  const handleRoundTimeBlur = () => {
    if (roundTimeInput === '' || Number(roundTimeInput) === 0) {
      setRoundTime(30);
      setRoundTimeInput('30');
    }
  };

  const handleSave = () => {
    if (roundTimeInput === '') {
      setRoundTime(30);
      setRoundTimeInput('30');
    }
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <BackArrow />
      <Text style={styles.title}>Settings</Text>
      <View style={[styles.card, { width: cardWidth, aspectRatio: 2 / 3 }]}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.settingRow}>
            <Text style={styles.label}>Round Time</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={roundTimeInput}
              onChangeText={handleRoundTimeChange}
              onBlur={handleRoundTimeBlur}
              maxLength={3}
              placeholder=""
              placeholderTextColor="#b0bec5"
            />
            <Text style={styles.unit}>sec</Text>
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.label}>Number of Passes</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={String(numPasses)}
              onChangeText={v => setNumPasses(Number(v.replace(/[^0-9]/g, '')))}
              maxLength={2}
              placeholder="Passes"
              placeholderTextColor="#b0bec5"
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.label}># of Cards</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={String(numCards)}
              onChangeText={v => setNumCards(Number(v.replace(/[^0-9]/g, '')))}
              maxLength={2}
              placeholder="Cards"
              placeholderTextColor="#b0bec5"
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.label}>Show Descriptions</Text>
            <Switch
              value={showDescriptions}
              onValueChange={setShowDescriptions}
              thumbColor={showDescriptions ? '#15677A' : '#b0bec5'}
              trackColor={{ false: '#b0bec5', true: '#A1CEDC' }}
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.label}>Repeat Cards</Text>
            <Switch
              value={repeatCards}
              onValueChange={setRepeatCards}
              thumbColor={repeatCards ? '#15677A' : '#b0bec5'}
              trackColor={{ false: '#b0bec5', true: '#A1CEDC' }}
            />
          </View>
          <View style={{ height: 24 }} />
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>{saved ? (
            <Text>Saved!</Text>
          ) : <Text>Save</Text>}</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
}
