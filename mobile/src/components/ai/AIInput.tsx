import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, FlatList, Keyboard, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { COLORS, QUICK_PROMPTS } from '../../constants';

interface AIInputProps {
  onSubmit: (prompt: string) => Promise<void>;
  isLoading?: boolean;
  recentCommands?: string[];
}

const AIInput: React.FC<AIInputProps> = ({ onSubmit, isLoading, recentCommands = [] }) => {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const pulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  };

  const handleSubmit = async () => {
    if (!text.trim() || isLoading) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Keyboard.dismiss();
    const prompt = text.trim();
    setText('');
    setShowSuggestions(false);
    await onSubmit(prompt);
  };

  const handleQuickPrompt = (prompt: string) => {
    setText(prompt);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const suggestions = text.length === 0
    ? QUICK_PROMPTS.slice(0, 4)
    : recentCommands.filter(c => c.toLowerCase().includes(text.toLowerCase())).slice(0, 3);

  return (
    <View style={styles.container}>
      {/* Input area */}
      <View style={styles.inputContainer}>
        <LinearGradient
          colors={['#6366f120', '#8b5cf620']}
          style={styles.inputGradientBorder}
        >
          <View style={styles.inputInner}>
            <View style={styles.aiIcon}>
              <LinearGradient colors={['#6366f1', '#8b5cf6']} style={styles.aiIconGradient}>
                <Ionicons name="sparkles" size={16} color="white" />
              </LinearGradient>
            </View>
            <TextInput
              ref={inputRef}
              style={styles.textInput}
              value={text}
              onChangeText={setText}
              placeholder="Tell me what to schedule..."
              placeholderTextColor={COLORS.textMuted}
              multiline
              maxLength={500}
              onFocus={() => setShowSuggestions(true)}
              returnKeyType="send"
              onSubmitEditing={handleSubmit}
            />
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={!text.trim() || isLoading}
              style={[styles.sendBtn, (!text.trim() || isLoading) && styles.sendBtnDisabled]}
            >
              <LinearGradient
                colors={text.trim() ? ['#6366f1', '#8b5cf6'] : [COLORS.bgElevated, COLORS.bgElevated]}
                style={styles.sendBtnGradient}
              >
                <Ionicons
                  name={isLoading ? 'hourglass-outline' : 'arrow-up'}
                  size={18}
                  color={text.trim() ? 'white' : COLORS.textMuted}
                />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>

      {/* Quick prompts / suggestions */}
      {(showSuggestions || text.length === 0) && suggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsLabel}>
            {text.length === 0 ? 'Try these' : 'Suggestions'}
          </Text>
          {suggestions.map((prompt, i) => (
            <TouchableOpacity
              key={i}
              style={styles.suggestionItem}
              onPress={() => handleQuickPrompt(prompt)}
              activeOpacity={0.7}
            >
              <Text style={styles.suggestionText} numberOfLines={1}>{prompt}</Text>
              <Ionicons name="arrow-up-circle-outline" size={16} color={COLORS.primary} />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 12 },
  inputContainer: { borderRadius: 18 },
  inputGradientBorder: { borderRadius: 18, padding: 1.5 },
  inputInner: {
    flexDirection: 'row', alignItems: 'flex-end',
    backgroundColor: COLORS.bgCard, borderRadius: 17,
    paddingHorizontal: 14, paddingVertical: 12, gap: 10,
    minHeight: 60,
  },
  aiIcon: { alignSelf: 'flex-end', marginBottom: 2 },
  aiIconGradient: {
    width: 30, height: 30, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  textInput: {
    flex: 1, color: COLORS.textPrimary, fontSize: 15,
    lineHeight: 22, maxHeight: 120,
  },
  sendBtn: { alignSelf: 'flex-end' },
  sendBtnDisabled: { opacity: 0.5 },
  sendBtnGradient: {
    width: 36, height: 36, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  suggestionsContainer: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 16, borderWidth: 1,
    borderColor: COLORS.border, padding: 12,
  },
  suggestionsLabel: {
    fontSize: 11, fontWeight: '700', color: COLORS.textMuted,
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8,
  },
  suggestionItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 10, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
    gap: 8,
  },
  suggestionText: {
    flex: 1, fontSize: 13, color: COLORS.textSecondary,
  },
});

export default AIInput;
