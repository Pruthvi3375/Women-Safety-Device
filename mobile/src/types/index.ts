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
  guardianId?: string;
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
  firmwareVer?: string;
  status: DeviceStatus;
  batteryLevel?: number;
  lastSeenAt?: string;
  pairedAt?: string;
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
  createdAt: string;
  updatedAt: string;
  user?: Pick<User, 'id' | 'fullName' | 'email' | 'phone'>;
}

export interface LocationTrack {
  id: string;
  userId: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
  altitude?: number;
  recordedAt: string;
}

export interface RouteWaypoint {
  latitude: number;
  longitude: number;
}

export interface MonitoredRoute {
  id: string;
  userId: string;
  name: string;
  waypoints: RouteWaypoint[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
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
