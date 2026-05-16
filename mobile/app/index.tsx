import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';
import { COLORS } from '../src/constants';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const { loadUser, isAuthenticated } = useAuthStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
      ]),
      Animated.timing(titleAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();

    const init = async () => {
      await new Promise(r => setTimeout(r, 2000));
      await loadUser();
      if (isAuthenticated) {
        router.replace('/(tabs)/dashboard');
      } else {
        router.replace('/(auth)/login');
      }
    };
    init();
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0a0a0f', '#0f0f1e', '#12121a']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Glow orbs */}
      <View style={styles.orb1} />
      <View style={styles.orb2} />

      <Animated.View style={[styles.logoContainer, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <LinearGradient
          colors={['#6366f1', '#8b5cf6', '#a78bfa']}
          style={styles.logoGradient}
        >
          <Text style={styles.logoEmoji}>✦</Text>
        </LinearGradient>
      </Animated.View>

      <Animated.View style={{ opacity: titleAnim }}>
        <Text style={styles.appName}>AI Calendar</Text>
        <Text style={styles.tagline}>Your intelligent schedule companion</Text>
      </Animated.View>

      {/* Dots indicator */}
      <View style={styles.dots}>
        {[0, 1, 2].map(i => (
          <View key={i} style={[styles.dot, i === 0 && styles.dotActive]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: COLORS.bg,
    alignItems: 'center', justifyContent: 'center',
  },
  orb1: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    backgroundColor: '#6366f115', top: '15%', left: '10%',
  },
  orb2: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: '#8b5cf610', bottom: '20%', right: '5%',
  },
  logoContainer: { marginBottom: 32 },
  logoGradient: {
    width: 96, height: 96, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#6366f1', shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6, shadowRadius: 24,
    elevation: 20,
  },
  logoEmoji: { fontSize: 48, color: 'white' },
  appName: {
    fontSize: 36, fontWeight: '800', color: COLORS.textPrimary,
    textAlign: 'center', letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 15, color: COLORS.textSecondary,
    textAlign: 'center', marginTop: 8,
  },
  dots: {
    position: 'absolute', bottom: 64,
    flexDirection: 'row', gap: 8,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.border },
  dotActive: { width: 20, backgroundColor: COLORS.primary },
});
