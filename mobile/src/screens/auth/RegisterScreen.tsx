import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { AuthStackParamList } from '../../navigation/types';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/auth.store';
import { useTheme } from '../../hooks/useTheme';

type Props = { navigation: NativeStackNavigationProp<AuthStackParamList, 'Register'> };

export function RegisterScreen({ navigation }: Props) {
  const { colors, isDark } = useTheme();
  const register = useAuthStore((s) => s.register);
  const isLoading = useAuthStore((s) => s.isLoading);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<Partial<typeof form>>({});

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const errs: Partial<typeof form> = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) errs.fullName = 'Full name required (min 2 chars)';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Valid email required';
    if (!form.password || form.password.length < 8) errs.password = 'Password must be at least 8 characters';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleRegister = async () => {
    clearError();
    if (!validate()) return;
    try {
      await register({ fullName: form.fullName.trim(), email: form.email.trim().toLowerCase(), password: form.password, phone: form.phone.trim() || undefined });
    } catch {
      // Error from store
    }
  };

  return (
    <LinearGradient colors={isDark ? ['#0F172A', '#1E293B'] : ['#FFF1F2', '#F8FAFC']} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
              <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
            </TouchableOpacity>

            <View style={styles.logoWrap}>
              <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
                <Ionicons name="person-add" size={36} color="#FFFFFF" />
              </View>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Create Account</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>Join and stay protected</Text>
            </View>

            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {error && (
                <View style={[styles.errorBanner, { backgroundColor: colors.errorSurface }]}>
                  <Ionicons name="alert-circle" size={16} color={colors.error} />
                  <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
                </View>
              )}

              <Input label="Full Name" value={form.fullName} onChangeText={set('fullName')}
                leftIconName="person-outline" error={fieldErrors.fullName} placeholder="Jane Doe" />
              <Input label="Email" value={form.email} onChangeText={set('email')}
                keyboardType="email-address" autoCapitalize="none"
                leftIconName="mail-outline" error={fieldErrors.email} placeholder="jane@example.com" />
              <Input label="Phone (optional)" value={form.phone} onChangeText={set('phone')}
                keyboardType="phone-pad" leftIconName="call-outline" placeholder="+1 555 000 0000" />
              <Input label="Password" value={form.password} onChangeText={set('password')}
                secureTextEntry leftIconName="lock-closed-outline"
                error={fieldErrors.password} placeholder="Min 8 characters" />

              <Button title="Create Account" onPress={handleRegister} loading={isLoading} style={{ marginTop: 8 }} />

              <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.switchRow}>
                <Text style={[styles.switchText, { color: colors.textSecondary }]}>Already have an account? </Text>
                <Text style={[styles.switchLink, { color: colors.primary }]}>Sign In</Text>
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
  scroll: { flexGrow: 1, padding: 24, paddingTop: 16 },
  back: { marginBottom: 12 },
  logoWrap: { alignItems: 'center', marginBottom: 24 },
  logoCircle: { width: 72, height: 72, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '800' },
  sub: { fontSize: 13, marginTop: 4 },
  card: { borderRadius: 20, padding: 24, borderWidth: 1 },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 10, marginBottom: 16 },
  errorText: { fontSize: 13, fontWeight: '500', flex: 1 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  switchText: { fontSize: 14 },
  switchLink: { fontSize: 14, fontWeight: '700' },
});
