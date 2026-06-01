import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Incident } from '../types';
import { StatusBadge, SeverityBadge } from './ui/Badge';
import { useTheme } from '../hooks/useTheme';

const INCIDENT_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  SOS: 'warning',
  TAMPER: 'hardware-chip',
  ROUTE_DEVIATION: 'navigate',
  NEARBY_BROADCAST: 'radio',
};

const INCIDENT_LABELS: Record<string, string> = {
  SOS: 'SOS Emergency',
  TAMPER: 'Device Tamper',
  ROUTE_DEVIATION: 'Route Deviation',
  NEARBY_BROADCAST: 'Nearby Alert',
};

interface AlertItemProps {
  incident: Incident;
  onPress?: (incident: Incident) => void;
}

export function AlertItem({ incident, onPress }: AlertItemProps) {
  const { colors } = useTheme();
  const icon = INCIDENT_ICONS[incident.type] ?? 'alert-circle';
  const label = INCIDENT_LABELS[incident.type] ?? incident.type;

  const iconBg = incident.type === 'SOS' ? colors.errorSurface
    : incident.type === 'TAMPER' ? colors.warningSurface
    : colors.primarySurface;

  const iconColor = incident.type === 'SOS' ? colors.error
    : incident.type === 'TAMPER' ? colors.warning
    : colors.primary;

  const date = new Date(incident.createdAt);
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={() => onPress?.(incident)}
      activeOpacity={0.75}
    >
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={22} color={iconColor} />
      </View>
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.type, { color: colors.textPrimary }]}>{label}</Text>
          <Text style={[styles.time, { color: colors.textSecondary }]}>{dateStr} {timeStr}</Text>
        </View>
        {incident.message && (
          <Text style={[styles.message, { color: colors.textSecondary }]} numberOfLines={1}>
            {incident.message}
          </Text>
        )}
        <View style={styles.badges}>
          <StatusBadge status={incident.status} />
          <SeverityBadge severity={incident.severity} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row', padding: 14, borderRadius: 14,
    borderWidth: 1, marginBottom: 10, alignItems: 'flex-start',
  },
  iconWrap: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  content: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  type: { fontSize: 15, fontWeight: '700' },
  time: { fontSize: 11, fontWeight: '500' },
  message: { fontSize: 13, marginBottom: 8 },
  badges: { flexDirection: 'row', gap: 6 },
});
