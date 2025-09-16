import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
// Add DB functions
import BackArrow from './../components/BackArrow';
import { useGameContext } from './../context/GameContext';
import {
  createTeamsTableIfNotExists,
  deleteTeamMember,
  getAllTeamMembers,
  insertTeamMember,
} from './../database/db';
import styles from './../styles/team.styles';

export default function TeamScreen() {
  const [teams, setTeams] = useState([
    { id: '1', name: 'Team 1', members: [] },
    { id: '2', name: 'Team 2', members: [] },
  ]);
  const [newMember, setNewMember] = useState('');
  const [selectedTeam, setSelectedTeam] = useState(0);
  const router = useRouter();
  const membersListRef = useRef<FlatList>(null);
  const { setTeam1Queue, setTeam2Queue } = useGameContext();

  // Load team members from DB on mount
  useEffect(() => {
    async function loadTeams() {
      await createTeamsTableIfNotExists();
      const teamA = await getAllTeamMembers(1);
      const teamB = await getAllTeamMembers(2);
      setTeams([
        { id: '1', name: 'Team 1', members: teamA.map((m: { name: any; }) => m.name) },
        { id: '2', name: 'Team 2', members: teamB.map((m: { name: any; }) => m.name) },
      ]);
      setTeam1Queue(teamA.map((m: { name: any; }) => m.name));
      setTeam2Queue(teamB.map((m: { name: any; }) => m.name));
    }
    loadTeams();
  }, []);

  // Add member to DB and update state
  const addMember = async () => {
    if (!newMember.trim()) return;
    const teamNum = selectedTeam + 1;
    await insertTeamMember({ team: teamNum, name: newMember.trim() });
    const updatedMembers = await getAllTeamMembers(teamNum);
    setTeams(prev =>
      prev.map((team, idx) =>
        idx === selectedTeam
          ? { ...team, members: updatedMembers.map((m: { name: any; }) => m.name) }
          : team
      )
    );
    if (selectedTeam === 0) {
      setTeam1Queue(updatedMembers.map((m: { name: any }) => m.name));
    } else {
      setTeam2Queue(updatedMembers.map((m: { name: any }) => m.name));
    }
    setNewMember('');
    setTimeout(() => {
      membersListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  // Remove member from DB and update state
  const removeMember = async (memberIdx: number) => {
    const teamNum = selectedTeam + 1;
    const memberName = teams[selectedTeam].members[memberIdx];
    await deleteTeamMember(teamNum, memberName);
    const updatedMembers = await getAllTeamMembers(teamNum);
    setTeams(prev =>
      prev.map((team, idx) =>
        idx === selectedTeam
          ? { ...team, members: updatedMembers.map((m: { name: any; }) => m.name) }
          : team
      )
    );
    if (selectedTeam === 0) {
      setTeam1Queue(updatedMembers.map((m: { name: any }) => m.name));
    } else {
      setTeam2Queue(updatedMembers.map((m: { name: any }) => m.name));
    }
  };

  const confirmRemoveMember = (memberIdx: number) => {
    Alert.alert(
      'Remove Member',
      'Are you sure you want to remove this member?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => removeMember(memberIdx) },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <BackArrow />
        <Text style={styles.title}>Teams</Text>
        <Text style={styles.subtitle}>Add members below.</Text>
        <View style={styles.divider} />
        <View style={styles.teamTabs}>
          {teams.map((team, idx) => (
            <TouchableOpacity
              key={team.id}
              style={[
                styles.teamTab,
                idx === selectedTeam && styles.teamTabSelected,
              ]}
              onPress={() => setSelectedTeam(idx)}
              accessibilityLabel={`Select ${team.name}`}
              accessible
            >
              <Text style={[
                styles.teamTabText,
                idx === selectedTeam && styles.teamTabTextSelected,
              ]}>
                {team.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.teamSection}>
          {/* Removed team name input */}
          {/* Scrollable members list */}
          <View style={styles.membersListContainer}>
            <FlatList
              ref={membersListRef}
              data={teams[selectedTeam]?.members}
              keyExtractor={(_, i) => i.toString()}
              renderItem={({ item, index }) => (
                <View style={styles.memberRow}>
                  <Text style={styles.memberName}>{item}</Text>
                  <TouchableOpacity onPress={() => confirmRemoveMember(index)}>
                    <Text style={styles.removeBtn}>✕</Text>
                  </TouchableOpacity>
                </View>
              )}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No members yet.</Text>
              }
              style={{ flexGrow: 0 }}
              contentContainerStyle={{ flexGrow: 1 }}
              showsVerticalScrollIndicator={false}
            />
          </View>
          <View style={styles.addMemberRow}>
            <TextInput
              style={styles.memberInput}
              placeholder="Add member"
              value={newMember}
              onChangeText={setNewMember}
              onSubmitEditing={addMember}
              returnKeyType="done"
              maxLength={18}
            />
            <TouchableOpacity style={styles.addBtn} onPress={addMember}>
              <Text style={styles.addBtnText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}