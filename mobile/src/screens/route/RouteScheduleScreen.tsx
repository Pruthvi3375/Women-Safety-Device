import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Alert, Modal, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { useTheme } from '../../hooks/useTheme';
import { routeApi } from '../../api/route.api';
import { MonitoredRoute } from '../../types';

export function RouteScheduleScreen() {
  const { colors } = useTheme();
  const [routes, setRoutes] = useState<MonitoredRoute[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [routeName, setRouteName] = useState('');
  const [waypointInput, setWaypointInput] = useState('');
  const [waypoints, setWaypoints] = useState<Array<{ latitude: number; longitude: number }>>([]);
  const [saving, setSaving] = useState(false);

  const fetchRoutes = async () => {
    setIsLoading(true);
    try {
      const data = await routeApi.list();
      setRoutes(data);
    } catch {
      Alert.alert('Error', 'Could not load routes');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchRoutes(); }, []);

  const addWaypoint = () => {
    const parts = waypointInput.split(',').map((p) => p.trim());
    if (parts.length !== 2) {
      Alert.alert('Format', 'Enter: latitude, longitude (e.g. 28.6139, 77.2090)');
      return;
    }
    const lat = parseFloat(parts[0]);
    const lon = parseFloat(parts[1]);
    if (isNaN(lat) || isNaN(lon)) {
      Alert.alert('Invalid', 'Enter valid numbers');
      return;
    }
    setWaypoints((w) => [...w, { latitude: lat, longitude: lon }]);
    setWaypointInput('');
  };

  const saveRoute = async () => {
    if (!routeName.trim()) { Alert.alert('Error', 'Route name required'); return; }
    if (waypoints.length < 2) { Alert.alert('Error', 'Add at least 2 waypoints'); return; }
    setSaving(true);
    try {
      const route = await routeApi.create(routeName.trim(), waypoints);
      setRoutes((r) => [route, ...r]);
      setShowAdd(false);
      setRouteName('');
      setWaypoints([]);
    } catch {
      Alert.alert('Error', 'Failed to save route');
    } finally {
      setSaving(false);
    }
  };

  const deactivateRoute = async (id: string) => {
    try {
      await routeApi.deactivate(id);
      setRoutes((r) => r.map((route) => route.id === id ? { ...route, isActive: false } : route));
    } catch {
      Alert.alert('Error', 'Failed to deactivate route');
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <FlatList
        data={routes}
        keyExtractor={(r) => r.id}
        contentContainerStyle={[styles.list, routes.length === 0 && { flex: 1 }]}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchRoutes} tintColor={colors.primary} />}
        ListHeaderComponent={
          <Text style={[styles.subheader, { color: colors.textSecondary }]}>
            {routes.length} route{routes.length !== 1 ? 's' : ''} monitored
          </Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.routeCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.routeIcon, { backgroundColor: item.isActive ? colors.primarySurface : colors.surfaceSecondary }]}>
              <Ionicons name="navigate" size={22} color={item.isActive ? colors.primary : colors.textSecondary} />
            </View>
            <View style={styles.routeInfo}>
              <Text style={[styles.routeName, { color: colors.textPrimary }]}>{item.name}</Text>
              <Text style={[styles.routeMeta, { color: colors.textSecondary }]}>
                {item.waypoints.length} waypoints · {item.isActive ? 'Active' : 'Inactive'}
              </Text>
            </View>
            {item.isActive && (
              <TouchableOpacity
                onPress={() => Alert.alert('Deactivate', `Stop monitoring "${item.name}"?`, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Deactivate', style: 'destructive', onPress: () => deactivateRoute(item.id) },
                ])}
                style={styles.deactivateBtn}
              >
                <Ionicons name="stop-circle-outline" size={20} color={colors.error} />
              </TouchableOpacity>
            )}
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            iconName="navigate-outline"
            title="No Routes Yet"
            description="Create a route to get notified if you deviate from your planned path."
            actionLabel="Create Route"
            onAction={() => setShowAdd(true)}
          />
        }
      />

      <TouchableOpacity style={[styles.fab, { backgroundColor: colors.primary }]} onPress={() => setShowAdd(true)}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Add Route Modal */}
      <Modal visible={showAdd} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={[styles.modalSafe, { backgroundColor: colors.background }]}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>New Route</Text>
                <TouchableOpacity onPress={() => setShowAdd(false)}>
                  <Ionicons name="close" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
              </View>

              <Input label="Route Name" value={routeName} onChangeText={setRouteName}
                leftIconName="create-outline" placeholder="e.g. Morning Commute" />

              <Text style={[styles.waypointLabel, { color: colors.textSecondary }]}>
                Waypoints ({waypoints.length}) — minimum 2 required
              </Text>

              {waypoints.map((wp, i) => (
                <View key={i} style={[styles.waypointRow, { backgroundColor: colors.surfaceSecondary }]}>
                  <Ionicons name="location" size={16} color={colors.primary} />
                  <Text style={[styles.waypointText, { color: colors.textPrimary }]}>
                    {wp.latitude.toFixed(4)}, {wp.longitude.toFixed(4)}
                  </Text>
                  <TouchableOpacity onPress={() => setWaypoints((w) => w.filter((_, idx) => idx !== i))}>
                    <Ionicons name="close-circle" size={18} color={colors.error} />
                  </TouchableOpacity>
                </View>
              ))}

              <View style={styles.addWpRow}>
                <View style={{ flex: 1 }}>
                  <Input label="Add Waypoint" value={waypointInput} onChangeText={setWaypointInput}
                    leftIconName="add-circle-outline" placeholder="28.6139, 77.2090" keyboardType="numbers-and-punctuation" />
                </View>
                <TouchableOpacity onPress={addWaypoint} style={[styles.addWpBtn, { backgroundColor: colors.primarySurface }]}>
                  <Ionicons name="add" size={22} color={colors.primary} />
                </TouchableOpacity>
              </View>

              <Button title="Save Route" onPress={saveRoute} loading={saving} style={{ marginTop: 8 }} />
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  list: { padding: 16 },
  subheader: { fontSize: 12, fontWeight: '600', marginBottom: 12 },
  routeCard: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 10 },
  routeIcon: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  routeInfo: { flex: 1 },
  routeName: { fontSize: 15, fontWeight: '700' },
  routeMeta: { fontSize: 12, marginTop: 2 },
  deactivateBtn: { padding: 8 },
  fab: {
    position: 'absolute', bottom: 24, right: 24,
    width: 56, height: 56, borderRadius: 28,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 8,
  },
  modalSafe: { flex: 1 },
  modalScroll: { padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 20, fontWeight: '800' },
  waypointLabel: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  waypointRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 10, marginBottom: 8 },
  waypointText: { flex: 1, fontSize: 13, fontVariant: ['tabular-nums'] },
  addWpRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  addWpBtn: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
});
