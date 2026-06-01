export type UserRole = 'USER' | 'ADMIN' | 'PROTECTION_TEAM';
export type IncidentType = 'SOS' | 'TAMPER' | 'ROUTE_DEVIATION' | 'NEARBY_BROADCAST';
export type IncidentStatus = 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED' | 'CANCELLED';
export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type DeviceStatus = 'PAIRED' | 'UNPAIRED' | 'OFFLINE';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: UserRole;
  lastLatitude?: number | null;
  lastLongitude?: number | null;
  lastLocationAt?: string | null;
  fcmToken?: string | null;
  isActive?: boolean;
  createdAt: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export interface Guardian {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email?: string;
  relationship?: string;
  isPrimary: boolean;
  notifyOnSos: boolean;
  createdAt: string;
}

export interface Device {
  id: string;
  userId: string;
  deviceId: string;
  name: string;
  model?: string;
  status: DeviceStatus;
  batteryLevel?: number;
  lastSeenAt?: string;
}

export interface Incident {
  id: string;
  userId: string;
  type: IncidentType;
  status: IncidentStatus;
  severity: AlertSeverity;
  latitude?: number;
  longitude?: number;
  address?: string;
  message?: string;
  metadata?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  createdAt: string;
  updatedAt: string;
  user?: Pick<User, 'id' | 'fullName' | 'email' | 'phone'>;
}

export interface PaginatedIncidents {
  items: Incident[];
  total: number;
  page: number;
  limit: number;
}

export interface LocationTrack {
  id: string;
  userId: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  recordedAt: string;
}

export interface SocketAlert {
  type: IncidentType;
  incidentId: string;
  userId: string;
  fullName?: string;
  latitude?: number;
  longitude?: number;
  message?: string;
  timestamp?: string;
}

export interface DashboardStats {
  totalIncidents: number;
  openIncidents: number;
  sosToday: number;
  resolvedToday: number;
  criticalOpen: number;
  tamperAlerts: number;
}
