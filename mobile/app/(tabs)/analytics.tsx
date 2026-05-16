import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, RefreshControl, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';
import { GlassCard } from '../../src/components/common/UIComponents';
import { COLORS, CATEGORY_COLORS } from '../../src/constants';
import api from '../../src/services/api';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - 40;

interface Analytics {
  total: number;
  completed: number;
  completionRate: number;
  byCategory: Record<string, number>;
  weeklyData: { date: string; day: string; total: number; completed: number }[];
  studyHours: number;
  streak: number;
}

export default function AnalyticsScreen() {
  const { user } = useAuthStore();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [period, setPeriod] = useState<7 | 30>(7);
  const [refreshing, setRefreshing] = useState(false);
  const [insights, setInsights] = useState<string[]>([]);

  const loadData = async () => {
    try {
      const data = await api.getAnalytics(period);
      setAnalytics(data.analytics);
    } catch (err) {
      console.error(err);
    }
  };

  const loadInsights = async () => {
    try {
      const data = await api.getInsights();
      if (data.data?.insights) setInsights(data.data.insights);
    } catch {}
  };

  useEffect(() => {
    loadData();
    loadInsights();
  }, [period]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const maxBarValue = analytics?.weeklyData
    ? Math.max(...analytics.weeklyData.map(d => d.total), 1)
    : 1;

  const categoryEntries = analytics?.byCategory
    ? Object.entries(analytics.byCategory).sort((a, b) => b[1] - a[1])
    : [];

  const totalCategoryEvents = categoryEntries.reduce((sum, [, v]) => sum + v, 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Analytics</Text>
          <View style={styles.periodToggle}>
            {([7, 30] as const).map(p => (
              <TouchableOpacity
                key={p}
                onPress={() => setPeriod(p)}
                style={[styles.periodBtn, period === p && styles.periodBtnActive]}
              >
                <Text style={[styles.periodText, period === p && styles.periodTextActive]}>
                  {p}d
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Streak hero card */}
        <LinearGradient colors={['#6366f1', '#8b5cf6', '#a78bfa']} style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroLabel}>Current Streak</Text>
              <Text style={styles.heroValue}>🔥 {user?.streak || 0} days</Text>
            </View>
            <View style={styles.scoreCircle}>
              <Text style={styles.scoreValue}>{analytics?.completionRate ?? 0}%</Text>
              <Text style={styles.scoreLabel}>Done</Text>
            </View>
          </View>
          <View style={styles.heroStats}>
            {[
              { label: 'Total', value: analytics?.total ?? 0, icon: '📅' },
              { label: 'Completed', value: analytics?.completed ?? 0, icon: '✅' },
              { label: 'Study hrs', value: `${analytics?.studyHours ?? 0}h`, icon: '📚' },
            ].map(s => (
              <View key={s.label} style={styles.heroStat}>
                <Text style={styles.heroStatIcon}>{s.icon}</Text>
                <Text style={styles.heroStatValue}>{s.value}</Text>
                <Text style={styles.heroStatLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Weekly bar chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Weekly Activity</Text>
          <GlassCard style={styles.chartCard}>
            <View style={styles.barChart}>
              {(analytics?.weeklyData || []).map((day, i) => {
                const totalH = (day.total / maxBarValue) * 100;
                const completedH = (day.completed / maxBarValue) * 100;
                return (
                  <View key={i} style={styles.barColumn}>
                    <View style={styles.barWrapper}>
                      <View style={[styles.bar, { height: `${Math.max(totalH, 4)}%`, backgroundColor: `${COLORS.primary}30` }]}>
                        <View style={[styles.barFill, { height: `${completedH > 0 ? (completedH / totalH) * 100 : 0}%` }]} />
                      </View>
                    </View>
                    <Text style={styles.barLabel}>{day.day}</Text>
                    <Text style={styles.barValue}>{day.total}</Text>
                  </View>
                );
              })}
            </View>
            <View style={styles.chartLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: COLORS.primary }]} />
                <Text style={styles.legendText}>Completed</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: `${COLORS.primary}30` }]} />
                <Text style={styles.legendText}>Total</Text>
              </View>
            </View>
          </GlassCard>
        </View>

        {/* Category breakdown */}
        {categoryEntries.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>By Category</Text>
            <GlassCard>
              {categoryEntries.map(([cat, count], i) => {
                const color = CATEGORY_COLORS[cat] || COLORS.primary;
                const pct = totalCategoryEvents > 0 ? (count / totalCategoryEvents) * 100 : 0;
                return (
                  <View key={cat}>
                    <View style={styles.categoryRow}>
                      <View style={[styles.categoryDot, { backgroundColor: color }]} />
                      <Text style={styles.categoryName}>{cat}</Text>
                      <View style={styles.categoryBarContainer}>
                        <View style={[styles.categoryBar, { width: `${pct}%`, backgroundColor: color }]} />
                      </View>
                      <Text style={styles.categoryCount}>{count}</Text>
                    </View>
                    {i < categoryEntries.length - 1 && <View style={styles.divider} />}
                  </View>
                );
              })}
            </GlassCard>
          </View>
        )}

        {/* Completion ring */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Completion Rate</Text>
          <GlassCard style={styles.completionCard}>
            <View style={styles.completionRing}>
              <View style={styles.ringOuter}>
                <View style={[styles.ringInner, { borderColor: `${COLORS.primary}20` }]}>
                  <Text style={styles.ringValue}>{analytics?.completionRate ?? 0}%</Text>
                  <Text style={styles.ringLabel}>Complete</Text>
                </View>
              </View>
            </View>
            <View style={styles.completionDetails}>
              <View style={styles.completionStat}>
                <Text style={styles.completionStatValue}>{analytics?.completed ?? 0}</Text>
                <Text style={styles.completionStatLabel}>Done</Text>
              </View>
              <View style={styles.completionDivider} />
              <View style={styles.completionStat}>
                <Text style={styles.completionStatValue}>
                  {(analytics?.total ?? 0) - (analytics?.completed ?? 0)}
                </Text>
                <Text style={styles.completionStatLabel}>Pending</Text>
              </View>
              <View style={styles.completionDivider} />
              <View style={styles.completionStat}>
                <Text style={styles.completionStatValue}>{analytics?.total ?? 0}</Text>
                <Text style={styles.completionStatLabel}>Total</Text>
              </View>
            </View>
          </GlassCard>
        </View>

        {/* AI Insights */}
        {insights.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>AI Insights</Text>
            {insights.map((insight, i) => (
              <GlassCard key={i} style={styles.insightCard}>
                <View style={styles.insightRow}>
                  <LinearGradient colors={['#6366f1', '#8b5cf6']} style={styles.insightIcon}>
                    <Ionicons name="bulb-outline" size={14} color="white" />
                  </LinearGradient>
                  <Text style={styles.insightText}>{insight}</Text>
                </View>
              </GlassCard>
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14,
  },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary },
  periodToggle: {
    flexDirection: 'row', backgroundColor: COLORS.bgCard,
    borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
  },
  periodBtn: { paddingHorizontal: 14, paddingVertical: 8 },
  periodBtnActive: { backgroundColor: COLORS.primary },
  periodText: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted },
  periodTextActive: { color: 'white' },
  heroCard: {
    marginHorizontal: 20, borderRadius: 24,
    padding: 20, marginBottom: 24,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  heroLabel: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  heroValue: { fontSize: 26, fontWeight: '800', color: 'white', marginTop: 4 },
  scoreCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)',
  },
  scoreValue: { fontSize: 18, fontWeight: '800', color: 'white' },
  scoreLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  heroStats: { flexDirection: 'row', justifyContent: 'space-around' },
  heroStat: { alignItems: 'center', gap: 4 },
  heroStatIcon: { fontSize: 20 },
  heroStatValue: { fontSize: 20, fontWeight: '800', color: 'white' },
  heroStatLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)' },
  section: { paddingHorizontal: 20, marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 12 },
  chartCard: { paddingVertical: 20 },
  barChart: {
    flexDirection: 'row', alignItems: 'flex-end',
    height: 120, gap: 8, paddingHorizontal: 4,
  },
  barColumn: { flex: 1, alignItems: 'center', height: '100%' },
  barWrapper: { flex: 1, width: '100%', justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', backgroundColor: COLORS.primary, borderRadius: 4 },
  barLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 6, fontWeight: '600' },
  barValue: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '700' },
  chartLegend: { flexDirection: 'row', gap: 16, justifyContent: 'center', marginTop: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 12, color: COLORS.textSecondary },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  categoryDot: { width: 10, height: 10, borderRadius: 5 },
  categoryName: { width: 64, fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  categoryBarContainer: { flex: 1, height: 6, backgroundColor: COLORS.bgElevated, borderRadius: 3, overflow: 'hidden' },
  categoryBar: { height: '100%', borderRadius: 3, minWidth: 4 },
  categoryCount: { fontSize: 13, color: COLORS.textPrimary, fontWeight: '700', width: 28, textAlign: 'right' },
  divider: { height: 1, backgroundColor: COLORS.border },
  completionCard: { alignItems: 'center', paddingVertical: 24 },
  completionRing: { marginBottom: 24 },
  ringOuter: {
    width: 120, height: 120, borderRadius: 60,
    borderWidth: 10, borderColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  ringInner: {
    width: 88, height: 88, borderRadius: 44,
    borderWidth: 6, alignItems: 'center', justifyContent: 'center',
  },
  ringValue: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  ringLabel: { fontSize: 11, color: COLORS.textMuted },
  completionDetails: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  completionStat: { alignItems: 'center', paddingHorizontal: 16 },
  completionStatValue: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  completionStatLabel: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  completionDivider: { width: 1, height: 36, backgroundColor: COLORS.border },
  insightCard: { marginBottom: 8, padding: 14 },
  insightRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  insightIcon: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  insightText: { flex: 1, fontSize: 14, color: COLORS.textSecondary, lineHeight: 20 },
});
