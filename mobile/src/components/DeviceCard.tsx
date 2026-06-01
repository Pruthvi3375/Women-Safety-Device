import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Device } from '../types';
import { useTheme } from '../hooks/useTheme';
import { useDeviceStore } from '../store/device.store';

interface DeviceCardProps {
  device: Device;
}

export function DeviceCard({ device }: DeviceCardProps) {
  const { colors } = useTheme();
  const unpair = useDeviceStore((s) => s.unpair);

  const statusColor = device.status === 'PAIRED' ? colors.success
    : device.status === 'OFFLINE' ? colors.error
    : colors.textSecondary;

  const batteryIcon = !device.batteryLevel ? 'battery-dead-outline'
    : device.batteryLevel > 80 ? 'battery-full-outline'
    : device.batteryLevel > 40 ? 'battery-half-outline'
    : 'battery-dead-outline';

  const batteryColor = !device.batteryLevel ? colors.textSecondary
    : device.batteryLevel > 40 ? colors.success
    : colors.error;

  const handleUnpair = () =>
    Alert.alert('Unpair Device', `Unpair "${device.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Unpair', style: 'destructive', onPress: () => unpair(device.id) },
    ]);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.iconWrap, { backgroundColor: colors.surfaceSecondary }]}>
        <Ionicons name="watch-outline" size={28} color={colors.primary} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.textPrimary }]}>{device.name}</Text>
        {device.model && <Text style={[styles.model, { color: colors.textSecondary }]}>{device.model}</Text>}
        <View style={styles.statusRow}>
          <View style={[styles.dot, { backgroundColor: statusColor }]} />
          <Text style={[styles.status, { color: statusColor }]}>{device.status}</Text>
        </View>
      </View>
      <View style={styles.right}>
        {device.batteryLevel != null && (
          <View style={styles.battery}>
            <Ionicons name={batteryIcon} size={18} color={batteryColor} />
            <Text style={[styles.batteryText, { color: batteryColor }]}>{device.batteryLevel}%</Text>
          </View>
        )}
        <TouchableOpacity onPress={handleUnpair} style={styles.unpairBtn}>
          <Ionicons name="unlink-outline" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row', padding: 16, borderRadius: 14,
    borderWidth: 1, marginBottom: 10, alignItems: 'center',
  },
  iconWrap: { width: 52, height: 52, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700' },
  model: { fontSize: 12, marginTop: 2 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  status: { fontSize: 12, fontWeight: '600' },
  right: { alignItems: 'flex-end', gap: 8 },
  battery: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  batteryText: { fontSize: 12, fontWeight: '600' },
  unpairBtn: { padding: 4 },
});
