import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { IncidentStatus, AlertSeverity, IncidentType } from '../../types';

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

export function Badge({ label, variant = 'neutral' }: BadgeProps) {
  const { colors } = useTheme();

  const configs: Record<BadgeVariant, { bg: string; text: string }> = {
    success: { bg: colors.successSurface, text: colors.success },
    warning: { bg: colors.warningSurface, text: colors.warning },
    error: { bg: colors.errorSurface, text: colors.error },
    info: { bg: colors.primarySurface, text: colors.primary },
    neutral: { bg: colors.surfaceSecondary, text: colors.textSecondary },
  };

  const { bg, text } = configs[variant];

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: text }]}>{label}</Text>
    </View>
  );
}

export function StatusBadge({ status }: { status: IncidentStatus }) {
  const map: Record<IncidentStatus, { label: string; variant: BadgeVariant }> = {
    OPEN: { label: 'Open', variant: 'error' },
    ACKNOWLEDGED: { label: 'Acknowledged', variant: 'warning' },
    RESOLVED: { label: 'Resolved', variant: 'success' },
    CANCELLED: { label: 'Cancelled', variant: 'neutral' },
  };
  return <Badge {...map[status]} />;
}

export function SeverityBadge({ severity }: { severity: AlertSeverity }) {
  const map: Record<AlertSeverity, { label: string; variant: BadgeVariant }> = {
    LOW: { label: 'Low', variant: 'neutral' },
    MEDIUM: { label: 'Medium', variant: 'warning' },
    HIGH: { label: 'High', variant: 'error' },
    CRITICAL: { label: 'Critical', variant: 'error' },
  };
  return <Badge {...map[severity]} />;
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start' },
  text: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
});
