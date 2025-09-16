import { Link, Stack } from 'expo-router';
import { StyleSheet } from 'react-native';

// import { ThemedText } from '@/components/ThemedText';
// import { ThemedView } from '@/components/ThemedView';
import { Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#E0F7FA' }}>
      <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#15677A', marginBottom: 12 }}>
        404 - Not Found
      </Text>
      <Text style={{ fontSize: 16, color: '#23404A', textAlign: 'center' }}>
        Sorry, the page you are looking for does not exist.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});
