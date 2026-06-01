import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuthStore } from '../../store/auth.store';
import { useTheme } from '../../hooks/useTheme';
import { NotificationService } from '../../services/NotificationService';
import { authApi } from '../../api/auth.api';

interface SettingRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  sublabel?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  destructive?: boolean;
}

function SettingRow({ icon, label, sublabel, onPress, right, destructive = false }: SettingRowProps) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: colors.border }]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.rowIcon, { backgroundColor: destructive ? colors.errorSurface : colors.surfaceSecondary }]}>
        <Ionicons name={icon} size={20} color={destructive ? colors.error : colors.textSecondary} />
      </View>
      <View style={styles.rowInfo}>
        <Text style={[styles.rowLabel, { color: destructive ? colors.error : colors.textPrimary }]}>{label}</Text>
        {sublabel && <Text style={[styles.rowSub, { color: colors.textSecondary }]}>{sublabel}</Text>}
      </View>
      {right ?? (onPress && <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />)}
    </TouchableOpacity>
  );
}

export function ProfileScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [registering, setRegistering] = useState(false);

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: logout },
    ]);
  };

  const handleRegisterFCM = async () => {
    setRegistering(true);
    try {
      const token = await NotificationService.init();
      if (!token) {
        Alert.alert(
          'Not available',
          'Push token could not be obtained. This is normal in local dev without an EAS project. Local notifications still work.'
        );
        return;
      }
      await authApi.updateFcmToken(token);
      Alert.alert('Success', 'Push token saved on the server.');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status?: number; data?: { error?: { message?: string } } } };
      const msg =
        axiosErr.response?.data?.error?.message ??
        (axiosErr.response?.status === 400
          ? 'Invalid push token. Use a physical device with Expo Go and try again.'
          : 'Failed to register. Is the backend running?');
      Alert.alert('Error', msg);
    } finally {
      setRegistering(false);
    }
  };

  const initials = user?.fullName
    ?.split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? 'U';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={[styles.name, { color: colors.textPrimary }]}>{user?.fullName}</Text>
          <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email}</Text>
          <View style={[styles.rolePill, { backgroundColor: colors.primarySurface }]}>
            <Text style={[styles.roleText, { color: colors.primary }]}>{user?.role ?? 'USER'}</Text>
          </View>
        </View>

        {/* Account */}
        <Text style={[styles.section, { color: colors.textSecondary }]}>ACCOUNT</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SettingRow icon="person-outline" label="Full Name" sublabel={user?.fullName ?? ''} />
          <SettingRow icon="mail-outline" label="Email" sublabel={user?.email ?? ''} />
          {user?.phone && <SettingRow icon="call-outline" label="Phone" sublabel={user.phone} />}
        </View>

        {/* Notifications */}
        <Text style={[styles.section, { color: colors.textSecondary }]}>NOTIFICATIONS</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SettingRow
            icon="notifications-outline"
            label="Enable Push Notifications"
            sublabel={registering ? 'Registering...' : 'Allow emergency alerts'}
            onPress={!registering ? handleRegisterFCM : undefined}
          />
        </View>

        {/* Appearance */}
        <Text style={[styles.section, { color: colors.textSecondary }]}>APPEARANCE</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SettingRow
            icon={isDark ? 'moon' : 'sunny'}
            label="Dark Mode"
            sublabel={isDark ? 'On' : 'Off'}
            right={
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
        </View>

        {/* Safety Info */}
        <Text style={[styles.section, { color: colors.textSecondary }]}>ABOUT</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SettingRow icon="shield-checkmark-outline" label="Women Safety App" sublabel="Version 1.0.0" />
          <SettingRow icon="lock-closed-outline" label="Privacy Policy" onPress={() => {}} />
        </View>

        {/* Logout */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, marginTop: 24 }]}>
          <SettingRow icon="log-out-outline" label="Log Out" onPress={handleLogout} destructive />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20 },
  avatarSection: { alignItems: 'center', marginBottom: 32 },
  avatar: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { color: '#FFFFFF', fontSize: 28, fontWeight: '800' },
  name: { fontSize: 22, fontWeight: '800' },
  email: { fontSize: 14, marginTop: 4 },
  rolePill: { marginTop: 8, paddingHorizontal: 14, paddingVertical: 4, borderRadius: 20 },
  roleText: { fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  section: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginBottom: 8, marginTop: 20 },
  card: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1 },
  rowIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  rowInfo: { flex: 1 },
  rowLabel: { fontSize: 15, fontWeight: '600' },
  rowSub: { fontSize: 12, marginTop: 2 },
});
