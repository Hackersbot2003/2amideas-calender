import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  RefreshControl, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { useEventsStore } from '../../src/store/eventsStore';
import EventCard from '../../src/components/common/EventCard';
import { GlassCard, EmptyState, SkeletonCard } from '../../src/components/common/UIComponents';
import { COLORS, CATEGORY_COLORS } from '../../src/constants';
import api from '../../src/services/api';

export default function DashboardScreen() {
  const { user } = useAuthStore();
  const { todayEvents, upcomingEvents, loadTodayEvents, loadUpcoming, markComplete, deleteEvent, isLoading } = useEventsStore();
  const [refreshing, setRefreshing] = useState(false);
  const [dashData, setDashData] = useState<any>(null);

  const loadData = useCallback(async () => {
    await Promise.all([
      loadTodayEvents(),
      loadUpcoming(),
      api.getDashboard().then(d => setDashData(d.dashboard)).catch(() => {}),
    ]);
  }, []);

  useEffect(() => { loadData(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const today = new Date();
  const greeting = today.getHours() < 12 ? 'Good morning' : today.getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const completedToday = todayEvents.filter(e => e.completed).length;
  const completionPct = todayEvents.length > 0 ? Math.round((completedToday / todayEvents.length) * 100) : 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting} 👋</Text>
            <Text style={styles.userName}>{user?.name?.split(' ')[0] || 'there'}</Text>
          </View>
          <View style={styles.streakBadge}>
            <Text style={styles.streakFire}>🔥</Text>
            <Text style={styles.streakCount}>{user?.streak || 0}</Text>
          </View>
        </View>

        {/* Date bar */}
        <Text style={styles.dateText}>
          {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </Text>

        {/* Progress card */}
        <LinearGradient colors={['#6366f1', '#8b5cf6']} style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Today's Progress</Text>
            <Text style={styles.progressPct}>{completionPct}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${completionPct}%` }]} />
          </View>
          <Text style={styles.progressSub}>
            {completedToday} of {todayEvents.length} tasks completed
          </Text>
        </LinearGradient>

        {/* Quick stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Today', value: todayEvents.length, icon: '📅', color: COLORS.primary },
            { label: 'Upcoming', value: upcomingEvents.length, icon: '⏰', color: COLORS.warning },
            { label: 'Streak', value: `${user?.streak || 0}d`, icon: '🔥', color: COLORS.danger },
          ].map(stat => (
            <GlassCard key={stat.label} style={styles.statCard}>
              <Text style={styles.statIcon}>{stat.icon}</Text>
              <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </GlassCard>
          ))}
        </View>

        {/* AI Quick Action */}
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/ai')}
          activeOpacity={0.85}
          style={styles.aiQuickAction}
        >
          <LinearGradient colors={['#6366f110', '#8b5cf610']} style={styles.aiQuickGradient}>
            <View style={styles.aiQuickLeft}>
              <LinearGradient colors={['#6366f1', '#8b5cf6']} style={styles.aiQuickIcon}>
                <Ionicons name="sparkles" size={18} color="white" />
              </LinearGradient>
              <View>
                <Text style={styles.aiQuickTitle}>Ask AI Assistant</Text>
                <Text style={styles.aiQuickSub}>Schedule with natural language</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
          </LinearGradient>
        </TouchableOpacity>

        {/* Today's events */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Schedule</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/calendar')}>
              <Text style={styles.seeAll}>See all →</Text>
            </TouchableOpacity>
          </View>

          {isLoading ? (
            [1, 2, 3].map(i => <SkeletonCard key={i} />)
          ) : todayEvents.length === 0 ? (
            <EmptyState
              icon="📅"
              title="No events today"
              subtitle="Tell the AI what to schedule for today"
              action={{ label: '+ Add via AI', onPress: () => router.push('/(tabs)/ai') }}
            />
          ) : (
            todayEvents.map(event => (
              <EventCard
                key={event._id}
                event={event}
                onPress={() => router.push({ pathname: '/event/[id]', params: { id: event._id } })}
                onComplete={markComplete}
                onDelete={deleteEvent}
              />
            ))
          )}
        </View>

        {/* Upcoming */}
        {upcomingEvents.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Coming Up</Text>
            {upcomingEvents.slice(0, 3).map(event => (
              <EventCard
                key={event._id}
                event={event}
                compact
                onPress={() => router.push({ pathname: '/event/[id]', params: { id: event._id } })}
              />
            ))}
          </View>
        )}

        <View style={styles.bottomPad} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20, paddingTop: 12,
  },
  greeting: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  userName: { fontSize: 26, fontWeight: '800', color: COLORS.textPrimary, marginTop: 2 },
  streakBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#ef444415', borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 8, gap: 4,
    borderWidth: 1, borderColor: '#ef444430',
  },
  streakFire: { fontSize: 16 },
  streakCount: { fontSize: 16, fontWeight: '800', color: COLORS.danger },
  dateText: {
    fontSize: 13, color: COLORS.textMuted, paddingHorizontal: 20,
    marginTop: 4, marginBottom: 16,
  },
  progressCard: {
    marginHorizontal: 20, borderRadius: 20,
    padding: 20, marginBottom: 16,
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  progressTitle: { fontSize: 16, fontWeight: '700', color: 'white' },
  progressPct: { fontSize: 24, fontWeight: '800', color: 'white' },
  progressBar: { height: 6, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 3, marginBottom: 8 },
  progressFill: { height: '100%', backgroundColor: 'white', borderRadius: 3, minWidth: 4 },
  progressSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  statsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 12, marginBottom: 16 },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  statIcon: { fontSize: 22, marginBottom: 6 },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 2, fontWeight: '500' },
  aiQuickAction: { marginHorizontal: 20, marginBottom: 24, borderRadius: 16, overflow: 'hidden' },
  aiQuickGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderWidth: 1, borderColor: `${COLORS.primary}30`, borderRadius: 16,
  },
  aiQuickLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  aiQuickIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  aiQuickTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  aiQuickSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  section: { paddingHorizontal: 20, marginBottom: 8 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 14 },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  bottomPad: { height: 40 },
});
