import { create } from 'zustand';
import api from '../services/api';
import notificationService from '../services/notifications';
import { CalendarEvent } from '../types';

interface EventsState {
  events: CalendarEvent[];
  todayEvents: CalendarEvent[];
  upcomingEvents: CalendarEvent[];
  selectedDate: string;
  isLoading: boolean;
  error: string | null;

  setSelectedDate: (date: string) => void;
  loadTodayEvents: () => Promise<void>;
  loadUpcoming: () => Promise<void>;
  loadEventsForMonth: (year: number, month: number) => Promise<void>;
  loadEventsForDate: (date: string) => Promise<void>;
  processAICommand: (prompt: string) => Promise<{ success: boolean; message: string; data?: any }>;
  markComplete: (id: string) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => Promise<void>;
}

export const useEventsStore = create<EventsState>((set, get) => ({
  events: [],
  todayEvents: [],
  upcomingEvents: [],
  selectedDate: new Date().toISOString().split('T')[0],
  isLoading: false,
  error: null,

  setSelectedDate: (date) => set({ selectedDate: date }),

  loadTodayEvents: async () => {
    try {
      const data = await api.getTodayEvents();
      set({ todayEvents: data.events || [] });
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  loadUpcoming: async () => {
    try {
      const data = await api.getUpcoming();
      set({ upcomingEvents: data.events || [] });
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  loadEventsForMonth: async (year, month) => {
    set({ isLoading: true });
    try {
      const data = await api.getEvents({ year, month });
      set({ events: data.events || [] });
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ isLoading: false });
    }
  },

  loadEventsForDate: async (date) => {
    try {
      const data = await api.getEvents({ date });
      return data.events || [];
    } catch {
      return [];
    }
  },

  processAICommand: async (prompt) => {
    set({ isLoading: true });
    try {
      const result = await api.parseCommand(prompt);
      if (result.success) {
        // Schedule local notifications for created events
        if (result.data?.events?.length > 0) {
          for (const event of result.data.events.slice(0, 5)) {
            await notificationService.scheduleEventReminder(event);
          }
        }
        // Refresh events
        const today = new Date().toISOString().split('T')[0];
        await get().loadTodayEvents();
        await get().loadUpcoming();
      }
      return { success: result.success, message: result.message, data: result.data };
    } catch (err: any) {
      return { success: false, message: err.message };
    } finally {
      set({ isLoading: false });
    }
  },

  markComplete: async (id) => {
    try {
      await api.markComplete(id);
      set(state => ({
        todayEvents: state.todayEvents.map(e =>
          e._id === id ? { ...e, completed: true } : e
        ),
        events: state.events.map(e =>
          e._id === id ? { ...e, completed: true } : e
        ),
      }));
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  deleteEvent: async (id) => {
    try {
      await api.deleteEvent(id);
      set(state => ({
        events: state.events.filter(e => e._id !== id),
        todayEvents: state.todayEvents.filter(e => e._id !== id),
        upcomingEvents: state.upcomingEvents.filter(e => e._id !== id),
      }));
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  updateEvent: async (id, updates) => {
    try {
      const data = await api.updateEvent(id, updates);
      set(state => ({
        events: state.events.map(e => e._id === id ? { ...e, ...data.event } : e),
        todayEvents: state.todayEvents.map(e => e._id === id ? { ...e, ...data.event } : e),
      }));
    } catch (err: any) {
      set({ error: err.message });
    }
  },
}));
