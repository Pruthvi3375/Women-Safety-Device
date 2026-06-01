import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  fullName: z.string().min(2).max(100),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string(),
});

export const guardianSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().min(5).max(20),
  email: z.string().email().optional(),
  relationship: z.string().optional(),
  isPrimary: z.boolean().optional(),
  notifyOnSos: z.boolean().optional(),
  guardianId: z.string().uuid().optional(),
});

export const sosSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  message: z.string().max(500).optional(),
  address: z.string().max(300).optional(),
});

export const locationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().nullish(),
  speed: z.number().nullish(),
  heading: z.number().nullish(),
  altitude: z.number().nullish(),
});

export const devicePairSchema = z.object({
  deviceId: z.string().min(3).max(64),
  name: z.string().min(1).max(100),
  model: z.string().optional(),
  firmwareVer: z.string().optional(),
});

export const deviceUpdateSchema = z.object({
  name: z.string().optional(),
  batteryLevel: z.number().min(0).max(100).optional(),
  firmwareVer: z.string().optional(),
});

export const tamperSchema = z.object({
  deviceId: z.string().uuid(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  details: z.string().max(500).optional(),
});

export const routeSchema = z.object({
  name: z.string().min(1).max(100),
  waypoints: z
    .array(
      z.object({
        latitude: z.number(),
        longitude: z.number(),
      })
    )
    .min(2),
  isActive: z.boolean().optional(),
});

export const routeCheckSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  routeId: z.string().uuid(),
});

export const nearbyBroadcastSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  message: z.string().max(300).optional(),
  radiusMeters: z.number().min(100).max(50000).optional(),
});

export const incidentUpdateSchema = z.object({
  status: z.enum(['ACKNOWLEDGED', 'RESOLVED', 'CANCELLED']),
});

export const fcmTokenSchema = z.object({
  fcmToken: z
    .string()
    .min(1)
    .max(512)
    .refine(
      (t) => t.startsWith('ExponentPushToken[') || t.length >= 10,
      'Invalid push token format'
    ),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const incidentListQuerySchema = paginationSchema.extend({
  status: z.enum(['OPEN', 'ACKNOWLEDGED', 'RESOLVED', 'CANCELLED']).optional(),
  type: z.enum(['SOS', 'TAMPER', 'ROUTE_DEVIATION', 'NEARBY_BROADCAST']).optional(),
  userId: z.string().uuid().optional(),
});
