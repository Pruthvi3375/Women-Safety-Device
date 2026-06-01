import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { DeviceCard } from '../../components/DeviceCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { useDeviceStore } from '../../store/device.store';
import { useTheme } from '../../hooks/useTheme';

export function DevicePairingScreen() {
  const { colors } = useTheme();
  const { devices, fetch, pair, isLoading } = useDeviceStore();

  const [form, setForm] = useState({ deviceId: '', name: '', model: '' });
  const [pairing, setPairing] = useState(false);
  const [errors, setErrors] = useState<Partial<typeof form>>({});

  useEffect(() => { fetch(); }, []);

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const errs: Partial<typeof form> = {};
    if (!form.deviceId.trim() || form.deviceId.trim().length < 3) errs.deviceId = 'Device ID required (min 3 chars)';
    if (!form.name.trim()) errs.name = 'Device name required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePair = async () => {
    if (!validate()) return;
    setPairing(true);
    try {
      await pair({ deviceId: form.deviceId.trim(), name: form.name.trim(), model: form.model.trim() || undefined });
      setForm({ deviceId: '', name: '', model: '' });
      Alert.alert('Success', 'Device paired successfully!');
    } catch {
      Alert.alert('Error', 'Failed to pair device. Check the device ID and try again.');
    } finally {
      setPairing(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetch} tintColor={colors.primary} />}
        >
          {/* Pair Form */}
          <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.formHeader}>
              <View style={[styles.formIconWrap, { backgroundColor: colors.primarySurface }]}>
                <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
              </View>
              <Text style={[styles.formTitle, { color: colors.textPrimary }]}>Pair New Device</Text>
            </View>

            <Input label="Device ID *" value={form.deviceId} onChangeText={set('deviceId')}
              leftIconName="hardware-chip-outline" error={errors.deviceId}
              placeholder="e.g. WSB-001234" autoCapitalize="characters" />
            <Input label="Device Name *" value={form.name} onChangeText={set('name')}
              leftIconName="create-outline" error={errors.name} placeholder="My Safety Band" />
            <Input label="Model (optional)" value={form.model} onChangeText={set('model')}
              leftIconName="watch-outline" placeholder="e.g. SafeBand Pro" />

            <View style={[styles.infoRow, { backgroundColor: colors.surfaceSecondary }]}>
              <Ionicons name="information-circle-outline" size={16} color={colors.textSecondary} />
              <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                Find the Device ID printed on the back of your wearable or in the device's settings menu.
              </Text>
            </View>

            <Button title="Pair Device" onPress={handlePair} loading={pairing} style={{ marginTop: 8 }} />
          </View>

          {/* Paired Devices */}
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Paired Devices ({devices.length})
          </Text>

          {devices.length === 0 ? (
            <EmptyState
              iconName="watch-outline"
              title="No Devices Paired"
              description="Pair your safety wearable using the device ID above."
            />
          ) : (
            devices.map((d) => <DeviceCard key={d.id} device={d} />)
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16 },
  formCard: { borderRadius: 20, borderWidth: 1, padding: 20, marginBottom: 24 },
  formHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  formIconWrap: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  formTitle: { fontSize: 18, fontWeight: '800' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 12, borderRadius: 10, marginBottom: 12 },
  infoText: { fontSize: 12, flex: 1, lineHeight: 18 },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginBottom: 12 },
});
