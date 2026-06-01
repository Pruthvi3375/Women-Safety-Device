import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppTabParamList, GuardianStackParamList, MoreStackParamList } from './types';
import { useTheme } from '../hooks/useTheme';

import { HomeScreen } from '../screens/home/HomeScreen';
import { TrackingScreen } from '../screens/tracking/TrackingScreen';
import { SOSScreen } from '../screens/sos/SOSScreen';
import { GuardianListScreen } from '../screens/guardian/GuardianListScreen';
import { AddGuardianScreen } from '../screens/guardian/AddGuardianScreen';
import { MoreMenuScreen } from '../screens/more/MoreMenuScreen';
import { AlertHistoryScreen } from '../screens/alerts/AlertHistoryScreen';
import { DevicePairingScreen } from '../screens/device/DevicePairingScreen';
import { RouteScheduleScreen } from '../screens/route/RouteScheduleScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';

const Tab = createBottomTabNavigator<AppTabParamList>();
const GuardianStack = createNativeStackNavigator<GuardianStackParamList>();
const MoreStack = createNativeStackNavigator<MoreStackParamList>();

function GuardianNavigator() {
  const { colors } = useTheme();
  return (
    <GuardianStack.Navigator
      screenOptions={{ headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.textPrimary }}
    >
      <GuardianStack.Screen name="GuardianList" component={GuardianListScreen} options={{ title: 'Guardians' }} />
      <GuardianStack.Screen name="AddGuardian" component={AddGuardianScreen} options={{ title: 'Add Guardian' }} />
    </GuardianStack.Navigator>
  );
}

function MoreNavigator() {
  const { colors } = useTheme();
  return (
    <MoreStack.Navigator
      screenOptions={{ headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.textPrimary }}
    >
      <MoreStack.Screen name="MoreMenu" component={MoreMenuScreen} options={{ title: 'More' }} />
      <MoreStack.Screen name="AlertHistory" component={AlertHistoryScreen} options={{ title: 'Alert History' }} />
      <MoreStack.Screen name="DevicePairing" component={DevicePairingScreen} options={{ title: 'Device Pairing' }} />
      <MoreStack.Screen name="RouteSchedule" component={RouteScheduleScreen} options={{ title: 'Route Monitoring' }} />
      <MoreStack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </MoreStack.Navigator>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function SOSTabButton({ onPress, children }: { onPress?: any; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      style={[styles.sosTabBtn, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {children}
    </TouchableOpacity>
  );
}

export function AppTabNavigator() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          elevation: 8,
          shadowColor: colors.shadow,
          shadowOpacity: 0.1,
          shadowRadius: 8,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Tracking"
        component={TrackingScreen}
        options={{
          tabBarLabel: 'Track',
          tabBarIcon: ({ color, size }) => <Ionicons name="location" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="SOS"
        component={SOSScreen}
        options={{
          tabBarLabel: 'SOS',
          tabBarIcon: ({ focused }) => (
            <Ionicons name="warning" size={28} color="#FFFFFF" />
          ),
          tabBarButton: (props) => <SOSTabButton {...props} />,
        }}
      />
      <Tab.Screen
        name="Guardians"
        component={GuardianNavigator}
        options={{
          tabBarLabel: 'Guardians',
          tabBarIcon: ({ color, size }) => <Ionicons name="people" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="More"
        component={MoreNavigator}
        options={{
          tabBarLabel: 'More',
          tabBarIcon: ({ color, size }) => <Ionicons name="menu" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  sosTabBtn: {
    top: -20,
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
});
