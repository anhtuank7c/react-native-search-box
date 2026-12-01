import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { demos } from './demos';

/** On web `?demo=basic` opens one demo, which is what the documentation embeds. */
function demoFromUrl(): string | null {
  return Platform.OS === 'web' ? new URLSearchParams(window.location.search).get('demo') : null;
}

export default function App() {
  const [id, setId] = useState(demoFromUrl);
  const demo = demos.find((d) => d.id === id);

  useEffect(() => {
    if (!demo || Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setId(null);
      return true;
    });
    return () => subscription.remove();
  }, [demo]);

  return (
    <SafeAreaProvider>
      <StatusBar style={demo?.dark ? 'light' : 'dark'} />
      <SafeAreaView
        style={[styles.screen, { backgroundColor: demo?.color ?? '#f2f2f7' }]}
        edges={['top', 'left', 'right']}
      >
        {demo && Platform.OS === 'ios' && (
          <Text style={[styles.back, demo.dark && styles.backDark]} onPress={() => setId(null)}>
            ‹ All demos
          </Text>
        )}
        {demo ? <demo.component /> : <Menu onSelect={setId} />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Menu({ onSelect }: { onSelect: (id: string) => void }) {
  return (
    <ScrollView contentContainerStyle={styles.menu}>
      <Text style={styles.title}>Search Box</Text>
      {demos.map((demo) => (
        <Pressable
          key={demo.id}
          accessibilityRole="button"
          onPress={() => onSelect(demo.id)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>{demo.title}</Text>
            <Text style={styles.rowSummary}>{demo.summary}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  back: { paddingHorizontal: 12, paddingBottom: 6, fontSize: 16, color: '#007aff' },
  backDark: { color: '#fff' },
  menu: { padding: 16, gap: 8 },
  title: { fontSize: 32, fontWeight: '700', marginVertical: 8, color: '#111' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12, backgroundColor: '#fff' },
  pressed: { opacity: 0.6 },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 16, fontWeight: '600', color: '#111' },
  rowSummary: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  chevron: { fontSize: 22, color: '#c7c7cc' },
});
