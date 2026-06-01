import React, { useRef, useState, useCallback } from 'react';
import {
  View, Text, Animated, Pressable, StyleSheet, Vibration, Platform,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../hooks/useTheme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const HOLD_DURATION = 3000;
const RADIUS = 88;
const STROKE_WIDTH = 8;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const CENTER = 100;

interface SOSButtonProps {
  onTrigger: () => void;
  isActive?: boolean;
  disabled?: boolean;
}

export function SOSButton({ onTrigger, isActive = false, disabled = false }: SOSButtonProps) {
  const { colors } = useTheme();
  const [isHolding, setIsHolding] = useState(false);
  const [countdown, setCountdown] = useState(3);

  const progress = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const strokeDashoffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRCUMFERENCE, 0],
  });

  const startHold = useCallback(() => {
    if (disabled || isActive) return;
    setIsHolding(true);
    setCountdown(3);

    Animated.spring(scale, { toValue: 1.06, useNativeDriver: true }).start();

    let count = 3;
    timerRef.current = setInterval(() => {
      count -= 1;
      setCountdown(count);
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      }
    }, 1000);

    animRef.current = Animated.timing(progress, {
      toValue: 1,
      duration: HOLD_DURATION,
      useNativeDriver: false,
    });

    animRef.current.start(({ finished }) => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (finished) {
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        } else {
          Vibration.vibrate([0, 400, 100, 400]);
        }
        onTrigger();
      }
    });
  }, [disabled, isActive, onTrigger, progress, scale]);

  const cancelHold = useCallback(() => {
    if (!isHolding) return;
    setIsHolding(false);
    setCountdown(3);

    if (timerRef.current) clearInterval(timerRef.current);
    animRef.current?.stop();

    Animated.parallel([
      Animated.timing(progress, { toValue: 0, duration: 300, useNativeDriver: false }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start();
  }, [isHolding, progress, scale]);

  const bgColor = isActive ? colors.error : isHolding ? colors.primaryDark : colors.primary;

  return (
    <View style={styles.wrapper}>
      <Animated.View style={[styles.outerRing, { transform: [{ scale }] }]}>
        <Svg width={200} height={200} viewBox="0 0 200 200">
          {/* Background ring */}
          <Circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            stroke={isActive ? colors.errorSurface : colors.primarySurface}
            strokeWidth={STROKE_WIDTH}
            fill="transparent"
          />
          {/* Progress ring */}
          <AnimatedCircle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            stroke={isActive ? colors.error : colors.primaryLight}
            strokeWidth={STROKE_WIDTH}
            fill="transparent"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            transform={`rotate(-90, ${CENTER}, ${CENTER})`}
          />
        </Svg>

        <Pressable
          onPressIn={startHold}
          onPressOut={cancelHold}
          style={[styles.innerButton, { backgroundColor: bgColor }]}
          disabled={disabled}
        >
          <Text style={styles.sosText}>{isActive ? 'ACTIVE' : 'SOS'}</Text>
          {isHolding ? (
            <Text style={styles.countdown}>{countdown}</Text>
          ) : (
            <Text style={styles.holdText}>{disabled ? 'Sending...' : 'HOLD'}</Text>
          )}
        </Pressable>
      </Animated.View>

      <Text style={[styles.instruction, { color: colors.textSecondary }]}>
        {isActive
          ? 'Emergency SOS is active'
          : 'Hold for 3 seconds to send SOS'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center' },
  outerRing: { width: 200, height: 200, justifyContent: 'center', alignItems: 'center' },
  innerButton: {
    position: 'absolute',
    width: 152,
    height: 152,
    borderRadius: 76,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  sosText: { color: '#FFFFFF', fontSize: 28, fontWeight: '900', letterSpacing: 4 },
  countdown: { color: 'rgba(255,255,255,0.9)', fontSize: 42, fontWeight: '900', position: 'absolute' },
  holdText: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '700', letterSpacing: 2, marginTop: 4 },
  instruction: { marginTop: 16, fontSize: 13, fontWeight: '500', textAlign: 'center' },
});
