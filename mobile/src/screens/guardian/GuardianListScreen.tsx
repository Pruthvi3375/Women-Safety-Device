import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { GuardianStackParamList } from '../../navigation/types';
import { GuardianItem } from '../../components/GuardianItem';
import { EmptyState } from '../../components/ui/EmptyState';
import { useGuardianStore } from '../../store/guardian.store';
import { useTheme } from '../../hooks/useTheme';

type Props = { navigation: NativeStackNavigationProp<GuardianStackParamList, 'GuardianList'> };

export function GuardianListScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { guardians, fetch, isLoading } = useGuardianStore();

  useEffect(() => { fetch(); }, []);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <FlatList
        data={guardians}
        keyExtractor={(g) => g.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetch} tintColor={colors.primary} />}
        contentContainerStyle={[styles.list, guardians.length === 0 && { flex: 1 }]}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.count, { color: colors.textSecondary }]}>
              {guardians.length} guardian{guardians.length !== 1 ? 's' : ''}
            </Text>
          </View>
        }
        renderItem={({ item }) => <GuardianItem guardian={item} />}
        ListEmptyComponent={
          <EmptyState
            iconName="people-outline"
            title="No Guardians Yet"
            description="Add trusted contacts who will be notified in an emergency."
            actionLabel="Add Guardian"
            onAction={() => navigation.navigate('AddGuardian')}
          />
        }
      />
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('AddGuardian')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  list: { padding: 16 },
  header: { marginBottom: 8 },
  count: { fontSize: 13, fontWeight: '600' },
  fab: {
    position: 'absolute', bottom: 24, right: 24,
    width: 56, height: 56, borderRadius: 28,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 8,
  },
});
