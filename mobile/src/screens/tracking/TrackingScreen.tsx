import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';

import { useLocation } from '../../hooks/useLocation';
import { useLocationStore } from '../../store/location.store';
import { LocationService } from '../../services/LocationService';
import { useTheme } from '../../hooks/useTheme';
import { Card } from '../../components/ui/Card';

export function TrackingScreen() {
  const { colors, isDark } = useTheme();
  const [isTracking, setIsTracking] = useState(false);
  const { currentLocation, permissionGranted } = useLocation(isTracking);
  const { history, fetchHistory } = useLocationStore();

  useEffect(() => {
    fetchHistory();
  }, []);

  const toggleTracking = async () => {
    if (isTracking) {
      await LocationService.stopBackgroundTask();
      setIsTracking(false);
    } else {
      await LocationService.registerBackgroundTask();
      setIsTracking(true);
    }
  };

  const region = currentLocation
    ? {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }
    : { latitude: 28.6139, longitude: 77.209, latitudeDelta: 0.05, longitudeDelta: 0.05 };

  const polylineCoords = history
    .slice(0, 50)
    .map((h) => ({ latitude: h.latitude, longitude: h.longitude }))
    .reverse();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Live Tracking</Text>
        <View style={[styles.statusPill, { backgroundColor: isTracking ? colors.successSurface : colors.surfaceSecondary }]}>
          <View style={[styles.statusDot, { backgroundColor: isTracking ? colors.success : colors.textSecondary }]} />
          <Text style={[styles.statusText, { color: isTracking ? colors.success : colors.textSecondary }]}>
            {isTracking ? 'Active' : 'Idle'}
          </Text>
        </View>
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        {permissionGranted ? (
          <MapView
            style={styles.map}
            provider={PROVIDER_DEFAULT}
            region={region}
            showsUserLocation
            showsMyLocationButton
            userInterfaceStyle={isDark ? 'dark' : 'light'}
          >
            {currentLocation && (
              <Marker
                coordinate={{ latitude: currentLocation.coords.latitude, longitude: currentLocation.coords.longitude }}
                title="You are here"
                pinColor={colors.primary}
              />
            )}
            {polylineCoords.length > 1 && (
              <Polyline coordinates={polylineCoords} strokeColor={colors.primary} strokeWidth={3} />
            )}
          </MapView>
        ) : (
          <View style={[styles.noPermission, { backgroundColor: colors.surfaceSecondary }]}>
            <Ionicons name="location-outline" size={48} color={colors.textSecondary} />
            <Text style={[styles.noPermText, { color: colors.textSecondary }]}>Location permission required</Text>
          </View>
        )}
      </View>

      {/* Info Panel */}
      <View style={[styles.panel, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        {currentLocation && (
          <View style={styles.coordsRow}>
            <View style={styles.coordItem}>
              <Text style={[styles.coordLabel, { color: colors.textSecondary }]}>Latitude</Text>
              <Text style={[styles.coordVal, { color: colors.textPrimary }]}>
                {currentLocation.coords.latitude.toFixed(5)}
              </Text>
            </View>
            <View style={styles.coordItem}>
              <Text style={[styles.coordLabel, { color: colors.textSecondary }]}>Longitude</Text>
              <Text style={[styles.coordVal, { color: colors.textPrimary }]}>
                {currentLocation.coords.longitude.toFixed(5)}
              </Text>
            </View>
            {currentLocation.coords.speed != null && currentLocation.coords.speed > 0 && (
              <View style={styles.coordItem}>
                <Text style={[styles.coordLabel, { color: colors.textSecondary }]}>Speed</Text>
                <Text style={[styles.coordVal, { color: colors.textPrimary }]}>
                  {(currentLocation.coords.speed * 3.6).toFixed(1)} km/h
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.statsRow}>
          <View style={[styles.statBadge, { backgroundColor: colors.surfaceSecondary }]}>
            <Ionicons name="footsteps-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.statText, { color: colors.textSecondary }]}>{history.length} points logged</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.trackBtn, { backgroundColor: isTracking ? colors.error : colors.primary }]}
          onPress={toggleTracking}
          activeOpacity={0.85}
        >
          <Ionicons name={isTracking ? 'stop-circle' : 'radio-button-on'} size={22} color="#FFFFFF" />
          <Text style={styles.trackBtnText}>{isTracking ? 'Stop Tracking' : 'Start Tracking'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { fontSize: 22, fontWeight: '800' },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 13, fontWeight: '600' },
  mapContainer: { flex: 1, overflow: 'hidden' },
  map: { flex: 1 },
  noPermission: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  noPermText: { fontSize: 15 },
  panel: { padding: 20, borderTopWidth: 1 },
  coordsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16 },
  coordItem: { alignItems: 'center' },
  coordLabel: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
  coordVal: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statText: { fontSize: 13, fontWeight: '500' },
  trackBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 14 },
  trackBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
