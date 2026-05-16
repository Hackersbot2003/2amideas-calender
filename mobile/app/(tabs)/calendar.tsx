import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEventsStore } from '../../src/store/eventsStore';
import EventCard from '../../src/components/common/EventCard';
import { EmptyState } from '../../src/components/common/UIComponents';
import { COLORS, CATEGORY_COLORS } from '../../src/constants';
import { CalendarEvent } from '../../src/types';
import api from '../../src/services/api';

export default function CalendarScreen() {
  const { selectedDate, setSelectedDate, markComplete, deleteEvent } = useEventsStore();
  const [monthEvents, setMonthEvents] = useState<CalendarEvent[]>([]);
  const [dayEvents, setDayEvents] = useState<CalendarEvent[]>([]);
  const [markedDates, setMarkedDates] = useState<any>({});
  const today = new Date().toISOString().split('T')[0];

  const loadMonth = useCallback(async (year: number, month: number) => {
    try {
      const data = await api.getEvents({ year, month });
      const events: CalendarEvent[] = data.events || [];
      setMonthEvents(events);

      // Build marked dates
      const marks: any = {};
      events.forEach(event => {
        const date = new Date(event.startDate).toISOString().split('T')[0];
        if (!marks[date]) marks[date] = { dots: [], marked: true };
        if (marks[date].dots.length < 3) {
          marks[date].dots.push({ color: CATEGORY_COLORS[event.category] || COLORS.primary });
        }
      });

      // Mark selected date
      if (marks[selectedDate]) {
        marks[selectedDate].selected = true;
        marks[selectedDate].selectedColor = COLORS.primary;
      } else {
        marks[selectedDate] = { selected: true, selectedColor: COLORS.primary };
      }

      setMarkedDates(marks);
    } catch (err) {
      console.error(err);
    }
  }, [selectedDate]);

  useEffect(() => {
    const now = new Date();
    loadMonth(now.getFullYear(), now.getMonth() + 1);
  }, []);

  useEffect(() => {
    // Filter events for selected date
    const filtered = monthEvents.filter(e => {
      const d = new Date(e.startDate).toISOString().split('T')[0];
      return d === selectedDate;
    });
    setDayEvents(filtered);
  }, [selectedDate, monthEvents]);

  const handleMonthChange = ({ year, month }: { year: number; month: number }) => {
    loadMonth(year, month);
  };

  const handleDayPress = (day: { dateString: string }) => {
    setSelectedDate(day.dateString);
    // Update selected marker
    setMarkedDates(prev => {
      const updated = { ...prev };
      // Remove old selection
      Object.keys(updated).forEach(k => {
        if (updated[k].selected) {
          delete updated[k].selected;
          delete updated[k].selectedColor;
        }
      });
      // Add new selection
      if (updated[day.dateString]) {
        updated[day.dateString].selected = true;
        updated[day.dateString].selectedColor = COLORS.primary;
      } else {
        updated[day.dateString] = { selected: true, selectedColor: COLORS.primary };
      }
      return updated;
    });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric',
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Calendar</Text>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/ai')}
          style={styles.addBtn}
        >
          <Ionicons name="add" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Calendar
          current={selectedDate}
          onDayPress={handleDayPress}
          onMonthChange={handleMonthChange}
          markingType="multi-dot"
          markedDates={markedDates}
          theme={{
            backgroundColor: COLORS.bg,
            calendarBackground: COLORS.bg,
            textSectionTitleColor: COLORS.textMuted,
            selectedDayBackgroundColor: COLORS.primary,
            selectedDayTextColor: 'white',
            todayTextColor: COLORS.primary,
            dayTextColor: COLORS.textPrimary,
            textDisabledColor: COLORS.textMuted,
            dotColor: COLORS.primary,
            selectedDotColor: 'white',
            arrowColor: COLORS.primary,
            monthTextColor: COLORS.textPrimary,
            indicatorColor: COLORS.primary,
            textDayFontWeight: '500',
            textMonthFontWeight: '700',
            textDayHeaderFontWeight: '600',
            textDayFontSize: 14,
            textMonthFontSize: 16,
            textDayHeaderFontSize: 12,
          }}
          style={styles.calendar}
        />

        {/* Selected day events */}
        <View style={styles.daySection}>
          <View style={styles.daySectionHeader}>
            <Text style={styles.dayTitle}>
              {selectedDate === today ? "Today" : formatDate(selectedDate)}
            </Text>
            <View style={styles.eventCount}>
              <Text style={styles.eventCountText}>{dayEvents.length}</Text>
            </View>
          </View>

          {dayEvents.length === 0 ? (
            <EmptyState
              icon="✨"
              title="Nothing scheduled"
              subtitle="Use AI to add events on this day"
              action={{ label: '+ Add Event', onPress: () => router.push('/(tabs)/ai') }}
            />
          ) : (
            <View style={styles.eventsList}>
              {dayEvents.map(event => (
                <EventCard
                  key={event._id}
                  event={event}
                  onPress={() => router.push({ pathname: '/event/[id]', params: { id: event._id } })}
                  onComplete={markComplete}
                  onDelete={deleteEvent}
                />
              ))}
            </View>
          )}
        </View>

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
  addBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: `${COLORS.primary}20`, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: `${COLORS.primary}30`,
  },
  calendar: {
    marginHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  daySection: { paddingHorizontal: 20, paddingTop: 20 },
  daySectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  dayTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  eventCount: {
    backgroundColor: `${COLORS.primary}20`, borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  eventCountText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  eventsList: { gap: 4 },
});
