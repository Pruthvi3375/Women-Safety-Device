import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { AlertItem } from '../../components/AlertItem';
import { EmptyState } from '../../components/ui/EmptyState';
import { useEmergencyStore } from '../../store/emergency.store';
import { useTheme } from '../../hooks/useTheme';
import { IncidentType } from '../../types';

const FILTERS: Array<{ label: string; value: IncidentType | 'ALL' }> = [
  { label: 'All', value: 'ALL' },
  { label: 'SOS', value: 'SOS' },
  { label: 'Tamper', value: 'TAMPER' },
  { label: 'Route', value: 'ROUTE_DEVIATION' },
  { label: 'Nearby', value: 'NEARBY_BROADCAST' },
];

export function AlertHistoryScreen() {
  const { colors } = useTheme();
  const { incidents, fetchIncidents, isLoading, total } = useEmergencyStore();
  const [filter, setFilter] = useState<IncidentType | 'ALL'>('ALL');

  useEffect(() => { fetchIncidents(1); }, []);

  const filtered = filter === 'ALL' ? incidents : incidents.filter((i) => i.type === filter);

  const loadMore = () => {
    if (incidents.length < total) {
      const nextPage = Math.ceil(incidents.length / 20) + 1;
      fetchIncidents(nextPage);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      {/* Filter Tabs */}
      <View style={styles.filterWrap}>
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={(f) => f.value}
          contentContainerStyle={styles.filterList}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => {
            const active = filter === item.value;
            return (
              <TouchableOpacity
                onPress={() => setFilter(item.value)}
                style={[styles.filterPill, {
                  backgroundColor: active ? colors.primary : colors.surfaceSecondary,
                  borderColor: active ? colors.primary : colors.border,
                }]}
              >
                <Text style={[styles.filterText, { color: active ? '#FFFFFF' : colors.textSecondary }]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Count */}
      <Text style={[styles.count, { color: colors.textSecondary }]}>
        {filtered.length} incident{filtered.length !== 1 ? 's' : ''}
        {total > incidents.length && ` (${total} total)`}
      </Text>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        contentContainerStyle={[styles.list, filtered.length === 0 && { flex: 1 }]}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={() => fetchIncidents(1)} tintColor={colors.primary} />}
        renderItem={({ item }) => <AlertItem incident={item} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={
          <EmptyState
            iconName="shield-checkmark-outline"
            title="No Incidents"
            description="No incidents have been recorded. Stay safe!"
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  filterWrap: { paddingTop: 8 },
  filterList: { paddingHorizontal: 16, gap: 8 },
  filterPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 13, fontWeight: '600' },
  count: { fontSize: 12, fontWeight: '600', marginHorizontal: 16, marginTop: 12, marginBottom: 4 },
  list: { padding: 16, paddingTop: 4 },
});
