import { StyleSheet, Text, View } from 'react-native';

/** Pantalla temporal de la Fase 1; cada fase la sustituye por la real. */
export function PlaceholderScreen({ title, phase }: { title: string; phase: number }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.note}>Se implementa en la Fase {phase}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontSize: 28, fontWeight: '700', color: '#7564E8' },
  note: { fontSize: 16, color: '#6B7280' },
});
