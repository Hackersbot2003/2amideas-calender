import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../../constants';

const PHASES = [
  { label: 'Focus', duration: 25 * 60, color: '#6366f1' },
  { label: 'Short Break', duration: 5 * 60, color: '#10b981' },
  { label: 'Long Break', duration: 15 * 60, color: '#f59e0b' },
];

const PomodoroTimer: React.FC = () => {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(PHASES[0].duration);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const phase = PHASES[phaseIdx];
  const pct = (timeLeft / phase.duration) * 100;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            if (phaseIdx === 0) setSessions(s => s + 1);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const toggleTimer = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRunning(r => !r);
  };

  const reset = () => {
    setRunning(false);
    setTimeLeft(phase.duration);
  };

  const switchPhase = (idx: number) => {
    setRunning(false);
    setPhaseIdx(idx);
    setTimeLeft(PHASES[idx].duration);
  };

  const circumference = 2 * Math.PI * 52;
  const strokeOffset = circumference * (1 - pct / 100);

  return (
    <View style={styles.container}>
      {/* Phase selector */}
      <View style={styles.phases}>
        {PHASES.map((p, i) => (
          <TouchableOpacity
            key={p.label}
            onPress={() => switchPhase(i)}
            style={[styles.phaseBtn, phaseIdx === i && { backgroundColor: `${p.color}25`, borderColor: p.color }]}
          >
            <Text style={[styles.phaseBtnText, phaseIdx === i && { color: p.color }]}>{p.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Timer ring */}
      <View style={styles.ringContainer}>
        <View style={[styles.outerRing, { borderColor: `${phase.color}20` }]}>
          <View style={[styles.progressRing, { borderColor: phase.color, borderTopColor: 'transparent' }]} />
          <View style={styles.timerCenter}>
            <Text style={[styles.timerTime, { color: phase.color }]}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </Text>
            <Text style={styles.timerPhase}>{phase.label}</Text>
          </View>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity onPress={reset} style={styles.controlBtn}>
          <Ionicons name="refresh-outline" size={22} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity onPress={toggleTimer} activeOpacity={0.85}>
          <LinearGradient
            colors={[phase.color, `${phase.color}aa`]}
            style={styles.playBtn}
          >
            <Ionicons name={running ? 'pause' : 'play'} size={28} color="white" />
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.sessionCount}>
          <Text style={styles.sessionText}>{sessions}</Text>
          <Text style={styles.sessionLabel}>🍅</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 16 },
  phases: { flexDirection: 'row', gap: 8, marginBottom: 28 },
  phaseBtn: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1, borderColor: COLORS.border,
  },
  phaseBtnText: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  ringContainer: { marginBottom: 32 },
  outerRing: {
    width: 160, height: 160, borderRadius: 80,
    borderWidth: 12, alignItems: 'center', justifyContent: 'center',
    position: 'relative',
  },
  progressRing: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    borderWidth: 12, borderRightColor: 'transparent', borderBottomColor: 'transparent',
  },
  timerCenter: { alignItems: 'center' },
  timerTime: { fontSize: 36, fontWeight: '800', letterSpacing: -1 },
  timerPhase: { fontSize: 13, color: COLORS.textMuted, marginTop: 4, fontWeight: '500' },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  controlBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.bgCard, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  playBtn: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  sessionCount: { alignItems: 'center', width: 44 },
  sessionText: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  sessionLabel: { fontSize: 14 },
});

export default PomodoroTimer;
