import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  Animated, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useEventsStore } from '../../src/store/eventsStore';
import AIInput from '../../src/components/ai/AIInput';
import EventCard from '../../src/components/common/EventCard';
import { GlassCard } from '../../src/components/common/UIComponents';
import { COLORS, QUICK_PROMPTS } from '../../src/constants';
import api from '../../src/services/api';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  text: string;
  events?: any[];
  intent?: string;
  timestamp: Date;
}

export default function AIScreen() {
  const { processAICommand, isLoading } = useEventsStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      type: 'assistant',
      text: "Hi! I'm your AI calendar assistant. Tell me what to schedule and I'll handle everything — recurring events, reminders, study plans, and more.",
      timestamp: new Date(),
    },
  ]);
  const [history, setHistory] = useState<string[]>([]);
  const scrollRef = useRef<ScrollView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await api.getAIHistory();
      setHistory(data.history?.map((h: any) => h.rawPrompt) || []);
    } catch {}
  };

  const handleSubmit = async (prompt: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      type: 'user',
      text: prompt,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);

    // Scroll down
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    const result = await processAICommand(prompt);

    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      type: 'assistant',
      text: result.message || (result.success ? '✅ Done!' : '❌ Something went wrong'),
      events: result.data?.events?.slice(0, 3),
      intent: result.data?.parsed?.intent,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, assistantMsg]);
    setHistory(prev => [prompt, ...prev.slice(0, 10)]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 200);
  };

  const renderMessage = (msg: Message) => {
    const isUser = msg.type === 'user';
    return (
      <Animated.View
        key={msg.id}
        style={[
          styles.messageContainer,
          isUser ? styles.userMessageContainer : styles.assistantMessageContainer,
        ]}
      >
        {!isUser && (
          <LinearGradient colors={['#6366f1', '#8b5cf6']} style={styles.avatar}>
            <Ionicons name="sparkles" size={14} color="white" />
          </LinearGradient>
        )}
        <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
          <Text style={[styles.bubbleText, isUser && styles.userBubbleText]}>{msg.text}</Text>

          {/* Show created events preview */}
          {msg.events && msg.events.length > 0 && (
            <View style={styles.eventsPreview}>
              <Text style={styles.eventsPreviewLabel}>
                {msg.events.length} event{msg.events.length > 1 ? 's' : ''} created
              </Text>
              {msg.events.slice(0, 2).map(event => (
                <View key={event._id} style={styles.eventPreviewItem}>
                  <View style={[styles.eventPreviewDot, { backgroundColor: event.color || COLORS.primary }]} />
                  <Text style={styles.eventPreviewTitle} numberOfLines={1}>{event.title}</Text>
                  <Text style={styles.eventPreviewTime}>{event.startTime}</Text>
                </View>
              ))}
              {msg.events.length > 2 && (
                <Text style={styles.moreEvents}>+{msg.events.length - 2} more</Text>
              )}
            </View>
          )}

          <Text style={styles.timestamp}>
            {msg.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <LinearGradient colors={['#6366f1', '#8b5cf6']} style={styles.headerIcon}>
            <Ionicons name="sparkles" size={18} color="white" />
          </LinearGradient>
          <View>
            <Text style={styles.headerTitle}>AI Assistant</Text>
            <View style={styles.statusRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.statusText}>Online · Ready to help</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map(renderMessage)}
        {isLoading && (
          <View style={styles.typingIndicator}>
            <LinearGradient colors={['#6366f1', '#8b5cf6']} style={styles.avatar}>
              <Ionicons name="sparkles" size={14} color="white" />
            </LinearGradient>
            <GlassCard style={styles.typingCard}>
              <View style={styles.typingDots}>
                {[0, 1, 2].map(i => (
                  <View key={i} style={styles.typingDot} />
                ))}
              </View>
            </GlassCard>
          </View>
        )}
      </ScrollView>

      {/* Input */}
      <View style={styles.inputArea}>
        <AIInput onSubmit={handleSubmit} isLoading={isLoading} recentCommands={history} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.success },
  statusText: { fontSize: 12, color: COLORS.textMuted },
  messages: { flex: 1 },
  messagesContent: { paddingHorizontal: 16, paddingVertical: 16, gap: 16 },
  messageContainer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, maxWidth: '90%' },
  userMessageContainer: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  assistantMessageContainer: { alignSelf: 'flex-start' },
  avatar: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  bubble: {
    borderRadius: 18, padding: 12, maxWidth: '100%',
    borderWidth: 1, borderColor: COLORS.border,
  },
  userBubble: {
    backgroundColor: COLORS.primary, borderColor: COLORS.primaryDark,
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    backgroundColor: COLORS.bgCard,
    borderBottomLeftRadius: 4,
  },
  bubbleText: { fontSize: 14, color: COLORS.textPrimary, lineHeight: 20 },
  userBubbleText: { color: 'white' },
  eventsPreview: {
    marginTop: 10, padding: 10,
    backgroundColor: `${COLORS.bg}80`, borderRadius: 10, gap: 6,
  },
  eventsPreviewLabel: {
    fontSize: 11, fontWeight: '700', color: COLORS.textSecondary,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4,
  },
  eventPreviewItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eventPreviewDot: { width: 6, height: 6, borderRadius: 3 },
  eventPreviewTitle: { flex: 1, fontSize: 13, color: COLORS.textPrimary, fontWeight: '600' },
  eventPreviewTime: { fontSize: 12, color: COLORS.textSecondary },
  moreEvents: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  timestamp: { fontSize: 10, color: COLORS.textMuted, marginTop: 6, alignSelf: 'flex-end' },
  typingIndicator: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  typingCard: { padding: 12 },
  typingDots: { flexDirection: 'row', gap: 4 },
  typingDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.textMuted },
  inputArea: { paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: COLORS.border },
});
