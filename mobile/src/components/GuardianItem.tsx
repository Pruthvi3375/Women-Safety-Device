import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Guardian } from '../types';
import { useTheme } from '../hooks/useTheme';
import { useGuardianStore } from '../store/guardian.store';

interface GuardianItemProps {
  guardian: Guardian;
}

export function GuardianItem({ guardian }: GuardianItemProps) {
  const { colors } = useTheme();
  const remove = useGuardianStore((s) => s.remove);
  const update = useGuardianStore((s) => s.update);

  const handleDelete = () => {
    Alert.alert('Remove Guardian', `Remove ${guardian.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => remove(guardian.id) },
    ]);
  };

  const toggleNotify = () => update(guardian.id, { notifyOnSos: !guardian.notifyOnSos });

  const initials = guardian.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.avatar, { backgroundColor: guardian.isPrimary ? colors.primarySurface : colors.surfaceSecondary }]}>
        <Text style={[styles.initials, { color: guardian.isPrimary ? colors.primary : colors.textSecondary }]}>{initials}</Text>
      </View>
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, { color: colors.textPrimary }]}>{guardian.name}</Text>
          {guardian.isPrimary && (
            <View style={[styles.primaryBadge, { backgroundColor: colors.primarySurface }]}>
              <Text style={[styles.primaryText, { color: colors.primary }]}>Primary</Text>
            </View>
          )}
        </View>
        <Text style={[styles.phone, { color: colors.textSecondary }]}>{guardian.phone}</Text>
        {guardian.relationship && (
          <Text style={[styles.rel, { color: colors.textSecondary }]}>{guardian.relationship}</Text>
        )}
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={toggleNotify} style={styles.actionBtn}>
          <Ionicons
            name={guardian.notifyOnSos ? 'notifications' : 'notifications-off'}
            size={20}
            color={guardian.notifyOnSos ? colors.primary : colors.textSecondary}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleDelete} style={styles.actionBtn}>
          <Ionicons name="trash-outline" size={20} color={colors.error} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row', padding: 14, borderRadius: 14,
    borderWidth: 1, marginBottom: 10, alignItems: 'center',
  },
  avatar: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  initials: { fontSize: 18, fontWeight: '700' },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 15, fontWeight: '700' },
  primaryBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  primaryText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  phone: { fontSize: 13, marginTop: 2 },
  rel: { fontSize: 12, marginTop: 1 },
  actions: { flexDirection: 'row', gap: 4 },
  actionBtn: { padding: 8 },
});
