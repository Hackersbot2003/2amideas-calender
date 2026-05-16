import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../constants';

interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  completedDays: string[]; // ISO date strings
  streak: number;
}

const DEFAULT_HABITS: Habit[] = [
  { id: '1', name: 'LeetCode', icon: '💻', color: '#6366f1', completedDays: [], streak: 0 },
  { id: '2', name: 'Exercise', icon: '💪', color: '#10b981', completedDays: [], streak: 0 },
  { id: '3', name: 'Read', icon: '📖', color: '#f59e0b', completedDays: [], streak: 0 },
  { id: '4', name: 'Meditation', icon: '🧘', color: '#ec4899', completedDays: [], streak: 0 },
];

// Last 7 days for the grid
const getLast7Days = () => {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });
};

const HabitTracker: React.FC = () => {
  const [habits, setHabits] = useState<Habit[]>(DEFAULT_HABITS);
  const days = getLast7Days();
  const dayLabels = days.map(d => new Date(d).toLocaleDateString('en-US', { weekday: 'short' }).charAt(0));

  const toggleHabit = async (habitId: string, date: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setHabits(prev => prev.map(h => {
      if (h.id !== habitId) return h;
      const isCompleted = h.completedDays.includes(date);
      const newDays = isCompleted
        ? h.completedDays.filter(d => d !== date)
        : [...h.completedDays, date];

      // Recalculate streak
      let streak = 0;
      const sortedDays = [...newDays].sort().reverse();
      const today = new Date().toISOString().split('T')[0];
      let checkDate = today;
      for (const d of sortedDays) {
        if (d === checkDate) {
          streak++;
          const prev = new Date(checkDate);
          prev.setDate(prev.getDate() - 1);
          checkDate = prev.toISOString().split('T')[0];
        } else break;
      }

      return { ...h, completedDays: newDays, streak };
    }));
  };

  const totalCompleted = habits.reduce((sum, h) => {
    const today = new Date().toISOString().split('T')[0];
    return sum + (h.completedDays.includes(today) ? 1 : 0);
  }, 0);

  return (
    <View style={styles.container}>
      {/* Summary */}
      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Today: {totalCompleted}/{habits.length} habits</Text>
        <View style={styles.summaryBar}>
          <View style={[styles.summaryFill, { width: `${(totalCompleted / habits.length) * 100}%` }]} />
        </View>
      </View>

      {/* Day headers */}
      <View style={styles.headerRow}>
        <View style={styles.habitNameCol} />
        {dayLabels.map((label, i) => (
          <View key={i} style={styles.dayHeaderCell}>
            <Text style={styles.dayLabel}>{label}</Text>
          </View>
        ))}
        <View style={styles.streakCol}>
          <Text style={styles.dayLabel}>🔥</Text>
        </View>
      </View>

      {/* Habits grid */}
      {habits.map(habit => (
        <View key={habit.id} style={styles.habitRow}>
          <View style={styles.habitNameCol}>
            <Text style={styles.habitIcon}>{habit.icon}</Text>
            <Text style={styles.habitName} numberOfLines={1}>{habit.name}</Text>
          </View>
          {days.map(date => {
            const done = habit.completedDays.includes(date);
            const isToday = date === new Date().toISOString().split('T')[0];
            return (
              <TouchableOpacity
                key={date}
                onPress={() => toggleHabit(habit.id, date)}
                style={styles.dayCell}
              >
                <View style={[
                  styles.dot,
                  done && { backgroundColor: habit.color },
                  !done && isToday && { borderColor: habit.color, borderWidth: 2 },
                  !done && !isToday && { backgroundColor: COLORS.bgElevated },
                ]}>
                  {done && <Ionicons name="checkmark" size={10} color="white" />}
                </View>
              </TouchableOpacity>
            );
          })}
          <View style={styles.streakCol}>
            <Text style={[styles.streakNum, { color: habit.color }]}>{habit.streak}</Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 4 },
  summary: { marginBottom: 12 },
  summaryTitle: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 6, fontWeight: '600' },
  summaryBar: { height: 4, backgroundColor: COLORS.bgElevated, borderRadius: 2, overflow: 'hidden' },
  summaryFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 2 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  habitNameCol: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  dayHeaderCell: { width: 32, alignItems: 'center' },
  streakCol: { width: 28, alignItems: 'center' },
  dayLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '700' },
  habitRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  habitIcon: { fontSize: 16 },
  habitName: { fontSize: 13, color: COLORS.textPrimary, fontWeight: '600', flex: 1 },
  dayCell: { width: 32, alignItems: 'center' },
  dot: {
    width: 22, height: 22, borderRadius: 6,
    alignItems: 'center', justifyContent: 'center',
  },
  streakNum: { fontSize: 13, fontWeight: '800' },
});

export default HabitTracker;
