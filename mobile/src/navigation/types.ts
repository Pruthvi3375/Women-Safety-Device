import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<AppTabParamList>;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppTabParamList = {
  Home: undefined;
  Tracking: undefined;
  SOS: undefined;
  Guardians: NavigatorScreenParams<GuardianStackParamList>;
  More: NavigatorScreenParams<MoreStackParamList>;
};

export type GuardianStackParamList = {
  GuardianList: undefined;
  AddGuardian: undefined;
};

export type MoreStackParamList = {
  MoreMenu: undefined;
  AlertHistory: undefined;
  DevicePairing: undefined;
  RouteSchedule: undefined;
  Profile: undefined;
};
