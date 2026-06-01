import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { MoreStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../store/auth.store';

type Nav = NativeStackNavigationProp<MoreStackParamList>;

interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  sublabel: string;
  screen: keyof MoreStackParamList;
  color: string;
}

export function MoreMenuScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const user = useAuthStore((s) => s.user);

  const items: MenuItem[] = [
    { icon: 'time-outline', label: 'Alert History', sublabel: 'View all past incidents', screen: 'AlertHistory', color: colors.error },
    { icon: 'watch-outline', label: 'Device Pairing', sublabel: 'Manage wearable devices', screen: 'DevicePairing', color: colors.primary },
    { icon: 'navigate-outline', label: 'Route Monitoring', sublabel: 'Set and track safe routes', screen: 'RouteSchedule', color: colors.success },
    { icon: 'person-outline', label: 'Profile', sublabel: 'Account settings & preferences', screen: 'Profile', color: colors.warning },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* User Card */}
        <View style={[styles.userCard, { backgroundColor: colors.primary }]}>
          <View style={styles.userAvatar}>
            <Text style={styles.userInitials}>
              {user?.fullName?.charAt(0).toUpperCase() ?? 'U'}
            </Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.fullName}</Text>
            <Text style={styles.userRole}>{user?.role}</Text>
          </View>
          <Ionicons name="shield-checkmark" size={32} color="rgba(255,255,255,0.3)" />
        </View>

        {/* Menu Items */}
        <View style={[styles.menuCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {items.map((item, idx) => (
            <TouchableOpacity
              key={item.screen}
              style={[styles.menuRow, idx < items.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
              onPress={() => navigation.navigate(item.screen)}
              activeOpacity={0.75}
            >
              <View style={[styles.menuIcon, { backgroundColor: `${item.color}18` }]}>
                <Ionicons name={item.icon} size={22} color={item.color} />
              </View>
              <View style={styles.menuText}>
                <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>{item.label}</Text>
                <Text style={[styles.menuSub, { color: colors.textSecondary }]}>{item.sublabel}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20 },
  userCard: { borderRadius: 20, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  userAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  userInitials: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  userInfo: { flex: 1 },
  userName: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  userRole: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '600', marginTop: 2 },
  menuCard: { borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  menuRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  menuIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  menuText: { flex: 1 },
  menuLabel: { fontSize: 15, fontWeight: '700' },
  menuSub: { fontSize: 12, marginTop: 2 },
});
