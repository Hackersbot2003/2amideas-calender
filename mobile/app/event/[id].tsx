import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, Alert, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useEventsStore } from '../../src/store/eventsStore';
import { Button, Badge, GlassCard } from '../../src/components/common/UIComponents';
import { COLORS, CATEGORY_COLORS, PRIORITY_COLORS } from '../../src/constants';
import { CalendarEvent } from '../../src/types';
import api from '../../src/services/api';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { markComplete, deleteEvent, updateEvent } = useEventsStore();
  const [event, setEvent] = useState<CalendarEvent | null>(null);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  useEffect(() => {
    if (id) loadEvent();
  }, [id]);

  const loadEvent = async () => {
    try {
      const data = await api.getEvent(id);
      setEvent(data.event);
      setEditTitle(data.event.title);
      setEditDesc(data.event.description || '');
    } catch (err: any) {
      Alert.alert('Error', err.message);
      router.back();
    }
  };

  const handleComplete = async () => {
    if (!event) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await markComplete(event._id);
    setEvent(prev => prev ? { ...prev, completed: true } : null);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Event',
      `Are you sure you want to delete "${event?.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!event) return;
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await deleteEvent(event._id);
            router.back();
          },
        },
      ]
    );
  };

  const handleSaveEdit = async () => {
    if (!event) return;
    await updateEvent(event._id, { title: editTitle, description: editDesc });
    setEvent(prev => prev ? { ...prev, title: editTitle, description: editDesc } : null);
    setEditing(false);
  };

  if (!event) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const color = CATEGORY_COLORS[event.category] || COLORS.primary;
  const eventDate = new Date(event.startDate).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Hero Header */}
      <LinearGradient
        colors={[`${color}40`, `${color}10`, 'transparent']}
        style={styles.heroGradient}
      >
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={styles.topActions}>
            <TouchableOpacity onPress={() => setEditing(!editing)} style={styles.iconBtn}>
              <Ionicons name={editing ? 'close-outline' : 'pencil-outline'} size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleDelete} style={styles.iconBtn}>
              <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.heroContent}>
          <View style={[styles.categoryIcon, { backgroundColor: `${color}25` }]}>
            <Ionicons name="calendar-outline" size={28} color={color} />
          </View>

          {editing ? (
            <TextInput
              style={[styles.editTitle, { borderBottomColor: color }]}
              value={editTitle}
              onChangeText={setEditTitle}
              multiline
              autoFocus
            />
          ) : (
            <Text style={[styles.eventTitle, event.completed && styles.completedTitle]}>
              {event.title}
            </Text>
          )}

          <View style={styles.badgeRow}>
            <Badge label={event.category} color={color} />
            <Badge
              label={event.priority}
              color={PRIORITY_COLORS[event.priority]}
            />
            {event.recurring && <Badge label="Recurring" color={COLORS.secondary} />}
            {event.completed && <Badge label="✓ Done" color={COLORS.success} />}
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Details */}
        <GlassCard style={styles.detailsCard}>
          {[
            { icon: 'calendar-outline', label: 'Date', value: eventDate },
            {
              icon: 'time-outline', label: 'Time',
              value: `${event.startTime}${event.endTime ? ` → ${event.endTime}` : ''}`,
            },
            event.reminderBefore > 0 && {
              icon: 'notifications-outline', label: 'Reminder',
              value: `${event.reminderBefore} minutes before`,
            },
            event.recurring && event.recurrencePattern && {
              icon: 'repeat-outline', label: 'Recurrence',
              value: event.recurrencePattern.type === 'weekly'
                ? `Every ${event.recurrencePattern.days?.join(', ')}`
                : event.recurrencePattern.type,
            },
          ].filter(Boolean).map((detail: any, i, arr) => (
            <View key={i}>
              <View style={styles.detailRow}>
                <View style={[styles.detailIcon, { backgroundColor: `${color}15` }]}>
                  <Ionicons name={detail.icon} size={16} color={color} />
                </View>
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>{detail.label}</Text>
                  <Text style={styles.detailValue}>{detail.value}</Text>
                </View>
              </View>
              {i < arr.length - 1 && <View style={styles.rowDivider} />}
            </View>
          ))}
        </GlassCard>

        {/* Description */}
        {(editing || event.description) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            {editing ? (
              <TextInput
                style={styles.editDesc}
                value={editDesc}
                onChangeText={setEditDesc}
                multiline
                placeholder="Add description..."
                placeholderTextColor={COLORS.textMuted}
              />
            ) : (
              <GlassCard>
                <Text style={styles.description}>{event.description}</Text>
              </GlassCard>
            )}
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          {editing ? (
            <Button title="Save Changes" onPress={handleSaveEdit} size="lg" />
          ) : (
            <>
              {!event.completed && (
                <Button
                  title="Mark as Complete"
                  onPress={handleComplete}
                  style={{ backgroundColor: COLORS.success }}
                  icon={<Ionicons name="checkmark-circle-outline" size={18} color="white" />}
                />
              )}
              <Button
                title="Delete Event"
                onPress={handleDelete}
                variant="danger"
                icon={<Ionicons name="trash-outline" size={18} color={COLORS.danger} />}
              />
            </>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: COLORS.textSecondary },
  heroGradient: { paddingBottom: 24 },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: COLORS.bgCard, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  topActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: COLORS.bgCard, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  heroContent: { paddingHorizontal: 20, alignItems: 'flex-start', gap: 12 },
  categoryIcon: {
    width: 56, height: 56, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  eventTitle: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary, lineHeight: 30 },
  completedTitle: { textDecorationLine: 'line-through', color: COLORS.textMuted },
  editTitle: {
    fontSize: 22, fontWeight: '700', color: COLORS.textPrimary,
    borderBottomWidth: 2, paddingBottom: 4, width: '100%',
  },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  content: { flex: 1, paddingHorizontal: 20 },
  detailsCard: { marginBottom: 16, padding: 0, overflow: 'hidden' },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  detailIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  detailText: { flex: 1 },
  detailLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  detailValue: { fontSize: 15, color: COLORS.textPrimary, fontWeight: '600', marginTop: 2 },
  rowDivider: { height: 1, backgroundColor: COLORS.border, marginLeft: 66 },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textMuted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  editDesc: {
    backgroundColor: COLORS.bgCard, borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.border,
    padding: 14, color: COLORS.textPrimary, fontSize: 15,
    minHeight: 80, textAlignVertical: 'top',
  },
  description: { fontSize: 15, color: COLORS.textSecondary, lineHeight: 22 },
  actions: { gap: 12, marginTop: 8 },
});
