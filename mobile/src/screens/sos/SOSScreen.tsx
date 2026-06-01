import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, Modal, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { SOSButton } from '../../components/SOSButton';
import { useEmergencyStore } from '../../store/emergency.store';
import { useGuardianStore } from '../../store/guardian.store';
import { useTheme } from '../../hooks/useTheme';
import { LocationService } from '../../services/LocationService';

export function SOSScreen() {
  const { colors } = useTheme();
  const triggerSOS = useEmergencyStore((s) => s.triggerSOS);
  const activeIncident = useEmergencyStore((s) => s.activeIncident);
  const isSosActive = useEmergencyStore((s) => s.isSosActive);
  const setActiveIncident = useEmergencyStore((s) => s.setActiveIncident);
  const guardians = useGuardianStore((s) => s.guardians);
  const fetchGuardians = useGuardianStore((s) => s.fetch);

  const [showConfirm, setShowConfirm] = useState(false);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    fetchGuardians();
  }, []);

  const handleSOSTrigger = async () => {
    setIsSending(true);
    try {
      const loc = await LocationService.getCurrentLocation();
      await triggerSOS({
        latitude: loc?.coords.latitude ?? 0,
        longitude: loc?.coords.longitude ?? 0,
        message: 'Emergency SOS triggered from mobile app',
        address: undefined,
      });
      setShowConfirm(true);
    } catch (err) {
      Alert.alert('Error', 'Failed to send SOS. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleCancel = () => {
    setShowConfirm(false);
    setActiveIncident(null);
  };

  return (
    <LinearGradient
      colors={[colors.background, colors.errorSurface]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.iconCircle, { backgroundColor: colors.errorSurface }]}>
              <Ionicons name="shield-half-outline" size={28} color={colors.error} />
            </View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Emergency SOS</Text>
            <Text style={[styles.sub, { color: colors.textSecondary }]}>
              Hold the button for 3 seconds to send an emergency alert to your guardians
            </Text>
          </View>

          {/* SOS Button */}
          <View style={styles.btnWrap}>
            <SOSButton
              onTrigger={handleSOSTrigger}
              disabled={isSending}
              isActive={!!activeIncident && activeIncident.status === 'OPEN'}
            />
          </View>

          {/* Guardian Summary */}
          <View style={[styles.guardiansCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.guardiansHeader}>
              <Ionicons name="people" size={18} color={colors.primary} />
              <Text style={[styles.guardiansTitle, { color: colors.textPrimary }]}>
                Will Notify {guardians.filter((g) => g.notifyOnSos).length} Guardian{guardians.filter((g) => g.notifyOnSos).length !== 1 ? 's' : ''}
              </Text>
            </View>
            {guardians.length === 0 ? (
              <Text style={[styles.noGuardians, { color: colors.textSecondary }]}>
                No guardians added. Add guardians from the Guardians tab.
              </Text>
            ) : (
              guardians.filter((g) => g.notifyOnSos).map((g) => (
                <View key={g.id} style={styles.guardianRow}>
                  <View style={[styles.guardianDot, { backgroundColor: g.isPrimary ? colors.primary : colors.success }]} />
                  <Text style={[styles.guardianName, { color: colors.textPrimary }]}>{g.name}</Text>
                  {g.isPrimary && <Text style={[styles.primaryTag, { color: colors.primary }]}>Primary</Text>}
                </View>
              ))
            )}
          </View>

          {/* Info */}
          <View style={[styles.infoRow, { backgroundColor: colors.surfaceSecondary, borderRadius: 12, padding: 12 }]}>
            <Ionicons name="information-circle-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              SOS sends your GPS location to all guardians and the protection team.
            </Text>
          </View>
        </View>

        {/* Confirmation Modal */}
        <Modal visible={showConfirm} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
              <View style={[styles.modalIcon, { backgroundColor: colors.errorSurface }]}>
                <Ionicons name="checkmark-circle" size={48} color={colors.error} />
              </View>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>SOS Sent!</Text>
              <Text style={[styles.modalBody, { color: colors.textSecondary }]}>
                Emergency alert sent to your guardians and protection team. Help is on the way.
              </Text>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
                onPress={handleCancel}
              >
                <Text style={styles.modalBtnText}>OK, I'm Safe Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  container: { flex: 1, padding: 24, justifyContent: 'space-between' },
  header: { alignItems: 'center', paddingTop: 8 },
  iconCircle: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  sub: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  btnWrap: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  guardiansCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
  guardiansHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  guardiansTitle: { fontSize: 15, fontWeight: '700' },
  noGuardians: { fontSize: 13, textAlign: 'center' },
  guardianRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  guardianDot: { width: 8, height: 8, borderRadius: 4 },
  guardianName: { fontSize: 14, fontWeight: '600', flex: 1 },
  primaryTag: { fontSize: 11, fontWeight: '700' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  infoText: { fontSize: 12, flex: 1, lineHeight: 18 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 32 },
  modalCard: { borderRadius: 24, padding: 32, alignItems: 'center', width: '100%' },
  modalIcon: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  modalBody: { fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  modalBtn: { paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12 },
  modalBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
