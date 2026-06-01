import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Switch } from 'react-native';

import { GuardianStackParamList } from '../../navigation/types';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useGuardianStore } from '../../store/guardian.store';
import { useTheme } from '../../hooks/useTheme';

type Props = { navigation: NativeStackNavigationProp<GuardianStackParamList, 'AddGuardian'> };

export function AddGuardianScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const add = useGuardianStore((s) => s.add);

  const [form, setForm] = useState({ name: '', phone: '', email: '', relationship: '' });
  const [isPrimary, setIsPrimary] = useState(false);
  const [notifyOnSos, setNotifyOnSos] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<typeof form>>({});

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const errs: Partial<typeof form> = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'Name required (min 2 chars)';
    if (!form.phone.trim() || form.phone.trim().length < 5) errs.phone = 'Valid phone number required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsLoading(true);
    try {
      await add({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        relationship: form.relationship.trim() || undefined,
        isPrimary,
        notifyOnSos,
      });
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Failed to add guardian. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Input label="Full Name *" value={form.name} onChangeText={set('name')}
            leftIconName="person-outline" error={errors.name} placeholder="Jane Doe" />
          <Input label="Phone Number *" value={form.phone} onChangeText={set('phone')}
            keyboardType="phone-pad" leftIconName="call-outline" error={errors.phone} placeholder="+1 555 000 0000" />
          <Input label="Email (optional)" value={form.email} onChangeText={set('email')}
            keyboardType="email-address" autoCapitalize="none" leftIconName="mail-outline" placeholder="jane@example.com" />
          <Input label="Relationship (optional)" value={form.relationship} onChangeText={set('relationship')}
            leftIconName="heart-outline" placeholder="Sister, Friend, Partner..." />

          <View style={[styles.toggleRow, { borderColor: colors.border }]}>
            <View style={styles.toggleInfo}>
              <Text style={[styles.toggleLabel, { color: colors.textPrimary }]}>Primary Guardian</Text>
              <Text style={[styles.toggleSub, { color: colors.textSecondary }]}>First contact in emergencies</Text>
            </View>
            <Switch value={isPrimary} onValueChange={setIsPrimary} trackColor={{ true: colors.primary }} thumbColor="#FFFFFF" />
          </View>

          <View style={[styles.toggleRow, { borderColor: colors.border }]}>
            <View style={styles.toggleInfo}>
              <Text style={[styles.toggleLabel, { color: colors.textPrimary }]}>Notify on SOS</Text>
              <Text style={[styles.toggleSub, { color: colors.textSecondary }]}>Receive emergency alerts</Text>
            </View>
            <Switch value={notifyOnSos} onValueChange={setNotifyOnSos} trackColor={{ true: colors.primary }} thumbColor="#FFFFFF" />
          </View>

          <Button title="Add Guardian" onPress={handleSave} loading={isLoading} style={{ marginTop: 8 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, borderBottomWidth: 1, marginBottom: 16 },
  toggleInfo: { flex: 1 },
  toggleLabel: { fontSize: 15, fontWeight: '600' },
  toggleSub: { fontSize: 12, marginTop: 2 },
});
