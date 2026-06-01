import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { useAuthStore } from '../../store/auth.store';
import { useEmergencyStore } from '../../store/emergency.store';
import { useGuardianStore } from '../../store/guardian.store';
import { useDeviceStore } from '../../store/device.store';
import { useSocket } from '../../hooks/useSocket';
import { useTheme } from '../../hooks/useTheme';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { AlertItem } from '../../components/AlertItem';

interface QuickAction { icon: keyof typeof Ionicons.glyphMap; label: string; color: string; bg: string; onPress: () => void; }

export function HomeScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);
  const { incidents, liveAlerts, fetchIncidents, isLoading } = useEmergencyStore();
  const { guardians, fetch: fetchGuardians } = useGuardianStore();
  const { devices, fetch: fetchDevices } = useDeviceStore();

  useSocket();

  useEffect(() => {
    fetchIncidents(1);
    fetchGuardians();
    fetchDevices();
  }, []);

  const pairedDevice = devices.find((d) => d.status === 'PAIRED');
  const openIncidents = incidents.filter((i) => i.status === 'OPEN').length;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const quickActions: QuickAction[] = [
    { icon: 'warning', label: 'SOS', color: '#FFFFFF', bg: colors.error, onPress: () => navigation.navigate('SOS') },
    { icon: 'location', label: 'Track', color: colors.primary, bg: colors.primarySurface, onPress: () => navigation.navigate('Tracking') },
    { icon: 'people', label: 'Guardians', color: colors.success, bg: colors.successSurface, onPress: () => navigation.navigate('Guardians') },
    { icon: 'watch', label: 'Device', color: colors.warning, bg: colors.warningSurface, onPress: () => navigation.navigate('More', { screen: 'DevicePairing' }) },
    { icon: 'navigate', label: 'Routes', color: colors.textSecondary, bg: colors.surfaceSecondary, onPress: () => navigation.navigate('More', { screen: 'RouteSchedule' }) },
    { icon: 'time', label: 'Alerts', color: colors.textSecondary, bg: colors.surfaceSecondary, onPress: () => navigation.navigate('More', { screen: 'AlertHistory' }) },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={() => { fetchIncidents(1); fetchDevices(); fetchGuardians(); }} tintColor={colors.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>{greeting},</Text>
            <Text style={[styles.name, { color: colors.textPrimary }]}>{user?.fullName?.split(' ')[0] ?? 'Stay Safe'}</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('More', { screen: 'Profile' })}
            style={[styles.avatarBtn, { backgroundColor: colors.primarySurface }]}
          >
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {user?.fullName?.charAt(0).toUpperCase() ?? 'U'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Status Banner */}
        {openIncidents > 0 && (
          <View style={[styles.alertBanner, { backgroundColor: colors.errorSurface, borderColor: colors.error }]}>
            <Ionicons name="warning" size={20} color={colors.error} />
            <Text style={[styles.alertBannerText, { color: colors.error }]}>
              {openIncidents} open incident{openIncidents > 1 ? 's' : ''} require attention
            </Text>
          </View>
        )}

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {[
            { label: 'Guardians', value: guardians.length, icon: 'people-outline' as keyof typeof Ionicons.glyphMap, color: colors.primary },
            { label: 'Incidents', value: incidents.length, icon: 'alert-circle-outline' as keyof typeof Ionicons.glyphMap, color: colors.warning },
            { label: 'Device', value: pairedDevice ? '●' : '○', icon: 'watch-outline' as keyof typeof Ionicons.glyphMap, color: pairedDevice ? colors.success : colors.textSecondary },
          ].map((stat) => (
            <Card key={stat.label} style={styles.statCard}>
              <Ionicons name={stat.icon} size={22} color={stat.color} />
              <Text style={[styles.statVal, { color: colors.textPrimary }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
            </Card>
          ))}
        </View>

        {/* Live Alerts */}
        {liveAlerts.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Live Alerts</Text>
              <View style={[styles.liveDot, { backgroundColor: colors.error }]} />
            </View>
            {liveAlerts.slice(0, 3).map((alert, i) => (
              <View key={i} style={[styles.liveAlert, { backgroundColor: colors.errorSurface, borderColor: colors.error }]}>
                <Ionicons name="warning" size={16} color={colors.error} />
                <Text style={[styles.liveAlertText, { color: colors.error }]}>
                  {alert.type}: {alert.message ?? alert.fullName ?? 'Alert received'}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Quick Actions</Text>
          <View style={styles.grid}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.label}
                style={[styles.actionCard, { backgroundColor: action.bg }]}
                onPress={action.onPress}
                activeOpacity={0.8}
              >
                <Ionicons name={action.icon} size={26} color={action.color} />
                <Text style={[styles.actionLabel, { color: action.color }]}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Device Status */}
        {pairedDevice && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Active Device</Text>
            <Card style={styles.deviceRow}>
              <Ionicons name="watch" size={28} color={colors.primary} />
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={[styles.deviceName, { color: colors.textPrimary }]}>{pairedDevice.name}</Text>
                <Text style={[styles.deviceStatus, { color: colors.success }]}>Paired & Active</Text>
              </View>
              {pairedDevice.batteryLevel != null && (
                <View style={styles.batteryWrap}>
                  <Ionicons name="battery-half-outline" size={18} color={pairedDevice.batteryLevel < 20 ? colors.error : colors.success} />
                  <Text style={[styles.batteryVal, { color: colors.textSecondary }]}>{pairedDevice.batteryLevel}%</Text>
                </View>
              )}
            </Card>
          </View>
        )}

        {/* Recent Incidents */}
        {incidents.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Recent Incidents</Text>
              <TouchableOpacity onPress={() => navigation.navigate('More', { screen: 'AlertHistory' })}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
              </TouchableOpacity>
            </View>
            {incidents.slice(0, 3).map((inc) => (
              <AlertItem key={inc.id} incident={inc} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 14 },
  name: { fontSize: 24, fontWeight: '800' },
  avatarBtn: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 18, fontWeight: '800' },
  alertBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 16 },
  alertBannerText: { fontSize: 13, fontWeight: '600', flex: 1 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statCard: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 14 },
  statVal: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600' },
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '800' },
  seeAll: { fontSize: 13, fontWeight: '600' },
  liveDot: { width: 8, height: 8, borderRadius: 4 },
  liveAlert: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 10, borderWidth: 1, marginBottom: 6 },
  liveAlertText: { fontSize: 13, fontWeight: '500', flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionCard: { width: '30%', aspectRatio: 1, borderRadius: 16, justifyContent: 'center', alignItems: 'center', gap: 6 },
  actionLabel: { fontSize: 12, fontWeight: '700' },
  deviceRow: { flexDirection: 'row', alignItems: 'center' },
  deviceName: { fontSize: 15, fontWeight: '700' },
  deviceStatus: { fontSize: 13, marginTop: 2 },
  batteryWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  batteryVal: { fontSize: 12 },
});
