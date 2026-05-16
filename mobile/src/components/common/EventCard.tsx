import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { CalendarEvent } from '../../types';
import { COLORS, CATEGORY_COLORS, CATEGORY_ICONS, PRIORITY_COLORS } from '../../constants';

interface EventCardProps {
  event: CalendarEvent;
  onPress?: () => void;
  onComplete?: (id: string) => void;
  onDelete?: (id: string) => void;
  compact?: boolean;
}

const EventCard: React.FC<EventCardProps> = ({
  event, onPress, onComplete, onDelete, compact = false,
}) => {
  const color = CATEGORY_COLORS[event.category] || COLORS.primary;
  const icon = CATEGORY_ICONS[event.category] || 'ellipsis-horizontal-outline';

  const handleComplete = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onComplete?.(event._id);
  };

  const handleDelete = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDelete?.(event._id);
  };

  if (compact) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.compactCard}>
        <View style={[styles.colorBar, { backgroundColor: color }]} />
        <View style={styles.compactContent}>
          <Text style={[styles.compactTitle, event.completed && styles.completedText]} numberOfLines={1}>
            {event.title}
          </Text>
          <Text style={styles.compactTime}>{event.startTime}{event.endTime ? ` - ${event.endTime}` : ''}</Text>
        </View>
        {event.completed && (
          <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <View style={[styles.card, event.completed && styles.completedCard]}>
        {/* Left accent */}
        <View style={[styles.accentBar, { backgroundColor: color }]} />

        <View style={styles.cardBody}>
          {/* Header */}
          <View style={styles.cardHeader}>
            <View style={[styles.categoryIcon, { backgroundColor: `${color}20` }]}>
              <Ionicons name={icon as any} size={16} color={color} />
            </View>
            <View style={styles.cardTitleContainer}>
              <Text style={[styles.cardTitle, event.completed && styles.completedText]} numberOfLines={1}>
                {event.title}
              </Text>
              <View style={styles.cardMeta}>
                <Text style={styles.cardCategory}>{event.category}</Text>
                {event.recurring && (
                  <View style={styles.recurringBadge}>
                    <Ionicons name="repeat" size={10} color={COLORS.primary} />
                    <Text style={styles.recurringText}>Recurring</Text>
                  </View>
                )}
              </View>
            </View>
            <View style={[styles.priorityDot, { backgroundColor: PRIORITY_COLORS[event.priority] }]} />
          </View>

          {/* Time */}
          <View style={styles.timeRow}>
            <Ionicons name="time-outline" size={14} color={COLORS.textMuted} />
            <Text style={styles.timeText}>
              {event.startTime}{event.endTime ? ` – ${event.endTime}` : ''}
            </Text>
            {event.reminderBefore > 0 && (
              <>
                <View style={styles.dot} />
                <Ionicons name="notifications-outline" size={14} color={COLORS.textMuted} />
                <Text style={styles.timeText}>{event.reminderBefore}m before</Text>
              </>
            )}
          </View>

          {event.description ? (
            <Text style={styles.description} numberOfLines={2}>{event.description}</Text>
          ) : null}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {!event.completed && onComplete && (
            <TouchableOpacity onPress={handleComplete} style={styles.actionBtn}>
              <Ionicons name="checkmark-circle-outline" size={22} color={COLORS.success} />
            </TouchableOpacity>
          )}
          {event.completed && (
            <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
          )}
          {onDelete && (
            <TouchableOpacity onPress={handleDelete} style={styles.actionBtn}>
              <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    overflow: 'hidden',
  },
  completedCard: { opacity: 0.6 },
  accentBar: { width: 4 },
  cardBody: { flex: 1, padding: 14 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 8 },
  categoryIcon: {
    width: 32, height: 32, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  cardTitleContainer: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  completedText: { textDecorationLine: 'line-through', color: COLORS.textMuted },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  cardCategory: { fontSize: 11, color: COLORS.textMuted, fontWeight: '500' },
  recurringBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: `${COLORS.primary}20`, paddingHorizontal: 6,
    paddingVertical: 2, borderRadius: 10,
  },
  recurringText: { fontSize: 10, color: COLORS.primary, fontWeight: '600' },
  priorityDot: { width: 8, height: 8, borderRadius: 4, marginTop: 4 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  timeText: { fontSize: 12, color: COLORS.textSecondary },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: COLORS.textMuted },
  description: { fontSize: 13, color: COLORS.textMuted, marginTop: 6, lineHeight: 18 },
  actions: {
    paddingRight: 12, alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  actionBtn: { padding: 4 },
  // Compact
  compactCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bgCard, borderRadius: 10,
    borderWidth: 1, borderColor: COLORS.border,
    marginBottom: 6, overflow: 'hidden', paddingRight: 12,
  },
  colorBar: { width: 3, height: '100%', marginRight: 10 },
  compactContent: { flex: 1, paddingVertical: 10 },
  compactTitle: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  compactTime: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});

export default EventCard;
