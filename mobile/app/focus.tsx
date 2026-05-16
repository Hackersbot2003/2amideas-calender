import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '../src/components/common/UIComponents';
import PomodoroTimer from '../src/components/common/PomodoroTimer';
import HabitTracker from '../src/components/common/HabitTracker';
import { COLORS } from '../src/constants';

export default function FocusScreen() {
  const [activeTab, setActiveTab] = useState<'pomodoro' | 'habits'>('pomodoro');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Focus Mode</Text>
        <Text style={styles.subtitle}>Stay in the zone 🎯</Text>
      </View>

      {/* Tab selector */}
      <View style={styles.tabs}>
        {(['pomodoro', 'habits'] as const).map(tab => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
          >
            <Ionicons
              name={tab === 'pomodoro' ? 'timer-outline' : 'checkmark-done-outline'}
              size={16}
              color={activeTab === tab ? COLORS.primary : COLORS.textMuted}
            />
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'pomodoro' ? 'Pomodoro' : 'Habits'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'pomodoro' ? (
          <GlassCard style={styles.card}>
            <Text style={styles.cardTitle}>🍅 Pomodoro Timer</Text>
            <Text style={styles.cardSub}>25 min focus · 5 min break · repeat</Text>
            <PomodoroTimer />
          </GlassCard>
        ) : (
          <GlassCard style={styles.card}>
            <Text style={styles.cardTitle}>📊 Habit Tracker</Text>
            <Text style={styles.cardSub}>Tap to mark today's habits</Text>
            <View style={styles.habitContainer}>
              <HabitTracker />
            </View>
          </GlassCard>
        )}

        {/* Tips */}
        <GlassCard style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>💡 Focus Tips</Text>
          {[
            'Put your phone on Do Not Disturb',
            'Use headphones with lo-fi music',
            'Take a 5 min walk every hour',
            'Drink water throughout the session',
          ].map((tip, i) => (
            <View key={i} style={styles.tip}>
              <View style={styles.tipDot} />
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </GlassCard>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  tabs: {
    flexDirection: 'row', marginHorizontal: 20, marginBottom: 16,
    backgroundColor: COLORS.bgCard, borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.border, padding: 4,
  },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 10 },
  tabActive: { backgroundColor: `${COLORS.primary}20` },
  tabText: { fontSize: 14, fontWeight: '600', color: COLORS.textMuted },
  tabTextActive: { color: COLORS.primary },
  content: { flex: 1, paddingHorizontal: 20 },
  card: { marginBottom: 16 },
  cardTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 4 },
  cardSub: { fontSize: 13, color: COLORS.textMuted, marginBottom: 20 },
  habitContainer: { marginTop: 8 },
  tipsCard: { marginBottom: 16 },
  tipsTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 12 },
  tip: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tipDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary },
  tipText: { fontSize: 14, color: COLORS.textSecondary, flex: 1, lineHeight: 18 },
});
