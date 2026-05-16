export interface User {
  id: string;
  name: string;
  email: string;
  preferences: {
    theme: 'dark' | 'light';
    notificationsEnabled: boolean;
    defaultReminderMinutes: number;
    workingHoursStart: string;
    workingHoursEnd: string;
  };
  streak: number;
}

export type EventCategory = 'Coding' | 'Study' | 'Fitness' | 'Work' | 'Personal' | 'Exam' | 'Meeting' | 'Other';
export type Priority = 'low' | 'medium' | 'high';

export interface CalendarEvent {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  category: EventCategory;
  startDate: string;
  endDate?: string;
  startTime: string;
  endTime?: string;
  recurring: boolean;
  recurrencePattern?: {
    type: 'daily' | 'weekly' | 'monthly' | 'custom';
    days: string[];
    interval: number;
    endDate?: string;
  };
  reminderBefore: number;
  completed: boolean;
  completedAt?: string;
  priority: Priority;
  color: string;
  createdAt: string;
}

export interface AIHistory {
  _id: string;
  rawPrompt: string;
  parsedResponse: any;
  success: boolean;
  createdAt: string;
}

export interface Analytics {
  total: number;
  completed: number;
  completionRate: number;
  byCategory: Record<string, number>;
  weeklyData: {
    date: string;
    day: string;
    total: number;
    completed: number;
  }[];
  studyHours: number;
  streak: number;
}

export interface APIResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  [key: string]: any;
}
