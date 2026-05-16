export const COLORS = {
  // Core palette
  bg: '#0a0a0f',
  bgCard: '#12121a',
  bgElevated: '#1a1a2e',
  border: '#1e1e30',
  borderLight: '#2a2a40',

  // Brand
  primary: '#6366f1',
  primaryLight: '#818cf8',
  primaryDark: '#4f46e5',
  secondary: '#8b5cf6',
  accent: '#a78bfa',

  // Text
  textPrimary: '#f1f5f9',
  textSecondary: '#94a3b8',
  textMuted: '#475569',

  // Status
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',

  // Category colors
  Coding: '#6366f1',
  Study: '#8b5cf6',
  Fitness: '#10b981',
  Work: '#f59e0b',
  Personal: '#ec4899',
  Exam: '#ef4444',
  Meeting: '#3b82f6',
  Other: '#64748b',
};

export const CATEGORY_COLORS: Record<string, string> = {
  Coding: '#6366f1',
  Study: '#8b5cf6',
  Fitness: '#10b981',
  Work: '#f59e0b',
  Personal: '#ec4899',
  Exam: '#ef4444',
  Meeting: '#3b82f6',
  Other: '#64748b',
};

export const CATEGORY_ICONS: Record<string, string> = {
  Coding: 'code-slash',
  Study: 'book-outline',
  Fitness: 'barbell-outline',
  Work: 'briefcase-outline',
  Personal: 'person-outline',
  Exam: 'document-text-outline',
  Meeting: 'people-outline',
  Other: 'ellipsis-horizontal-outline',
};

export const PRIORITY_COLORS = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#10b981',
};

export const QUICK_PROMPTS = [
  '📅 Add robotics exam on 25 May at 9 AM',
  '🔁 LeetCode contest every Sunday 8-9 AM, remind 15 min before',
  '💪 Gym every Monday Wednesday Friday at 6 AM',
  '📚 Plan my next 7 days for DSA preparation',
  '🗑️ Delete tomorrow gym session',
  '⏰ Move networking lecture to 7 PM',
  '📖 DSA practice daily at 7 PM for 2 hours',
];

export const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';
