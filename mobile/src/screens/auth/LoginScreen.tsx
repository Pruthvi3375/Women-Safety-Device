import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { AuthStackParamList } from '../../navigation/types';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/auth.store';
import { useTheme } from '../../hooks/useTheme';

type Props = { navigation: NativeStackNavigationProp<AuthStackParamList, 'Login'> };

export function LoginScreen({ navigation }: Props) {
  const { colors, isDark } = useTheme();
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const errs: typeof fieldErrors = {};
    if (!email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Invalid email address';
    if (!password) errs.password = 'Password is required';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async () => {
    clearError();
    if (!validate()) return;
    try {
      await login({ email: email.trim().toLowerCase(), password });
    } catch {
      // Error displayed from store
    }
  };

  return (
    <LinearGradient
      colors={isDark ? ['#0F172A', '#1E293B'] : ['#FFF1F2', '#F8FAFC']}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.kav}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

            {/* Logo */}
            <View style={styles.logoWrap}>
              <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
                <Ionicons name="shield-checkmark" size={40} color="#FFFFFF" />
              </View>
              <Text style={[styles.appName, { color: colors.textPrimary }]}>Women Safety</Text>
              <Text style={[styles.tagline, { color: colors.textSecondary }]}>Your safety, always protected</Text>
            </View>

            {/* Card */}
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Welcome back</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>Sign in to your account</Text>

              {error && (
                <View style={[styles.errorBanner, { backgroundColor: colors.errorSurface }]}>
                  <Ionicons name="alert-circle" size={16} color={colors.error} />
                  <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
                </View>
              )}

              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                leftIconName="mail-outline"
                error={fieldErrors.email}
                placeholder="you@example.com"
              />
              <Input
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                leftIconName="lock-closed-outline"
                error={fieldErrors.password}
                placeholder="Your password"
              />

              <Button title="Sign In" onPress={handleLogin} loading={isLoading} style={{ marginTop: 8 }} />

              <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.switchRow}>
                <Text style={[styles.switchText, { color: colors.textSecondary }]}>Don't have an account? </Text>
                <Text style={[styles.switchLink, { color: colors.primary }]}>Register</Text>
              </TouchableOpacity>
            </View>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  kav: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logoWrap: { alignItems: 'center', marginBottom: 32 },
  logoCircle: { width: 80, height: 80, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  appName: { fontSize: 26, fontWeight: '800', letterSpacing: 0.5 },
  tagline: { fontSize: 13, marginTop: 4 },
  card: { borderRadius: 20, padding: 24, borderWidth: 1 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  sub: { fontSize: 14, marginBottom: 20 },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 10, marginBottom: 16 },
  errorText: { fontSize: 13, fontWeight: '500', flex: 1 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  switchText: { fontSize: 14 },
  switchLink: { fontSize: 14, fontWeight: '700' },
});
