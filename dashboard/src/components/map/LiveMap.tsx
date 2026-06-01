'use client';
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Incident } from '../../types';
import { useMapStore, MapUser } from '../../store/map.store';

function createIcon(type: 'sos' | 'tamper' | 'normal' | 'incident') {
  const configs = {
    sos: { color: '#EF4444', size: 18, pulse: true },
    tamper: { color: '#F59E0B', size: 16, pulse: true },
    normal: { color: '#22C55E', size: 12, pulse: false },
    incident: { color: '#F43F5E', size: 16, pulse: false },
  };
  const { color, size, pulse } = configs[type];
  const pulseHtml = pulse ? `<div style="position:absolute;inset:-6px;border-radius:50%;background:${color};opacity:0.25;animation:sos-pulse 1.8s ease-out infinite;"></div>` : '';
  return L.divIcon({
    html: `<div style="position:relative;width:${size}px;height:${size}px;">${pulseHtml}<div style="position:absolute;inset:0;border-radius:50%;background:${color};border:2.5px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.5);"></div></div>`,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2) - 6],
  });
}

interface LiveMapProps {
  incidents: Incident[];
  center?: [number, number];
  zoom?: number;
  height?: string;
}

export default function LiveMap({ incidents, center = [28.6139, 77.209], zoom = 12, height = '100%' }: LiveMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const { users } = useMapStore();

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap contributors © CARTO',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    markersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update markers when incidents or live users change
  useEffect(() => {
    if (!markersRef.current) return;
    markersRef.current.clearLayers();

    // Add incident markers
    incidents.forEach((inc) => {
      if (!inc.latitude || !inc.longitude) return;
      const iconType = inc.type === 'SOS' ? 'sos' : inc.type === 'TAMPER' ? 'tamper' : 'incident';
      const marker = L.marker([inc.latitude, inc.longitude], { icon: createIcon(iconType) });
      marker.bindPopup(`
        <div style="min-width:180px;">
          <p style="font-weight:700;margin-bottom:4px;">${inc.type} — ${inc.severity}</p>
          <p style="font-size:13px;color:#94a3b8;">${inc.user?.fullName ?? 'Unknown'}</p>
          <p style="font-size:12px;color:#64748b;margin-top:4px;">${inc.status}</p>
          ${inc.message ? `<p style="font-size:12px;color:#94a3b8;margin-top:4px;">${inc.message}</p>` : ''}
        </div>
      `);
      markersRef.current!.addLayer(marker);
    });

    // Add live user markers
    Object.values(users).forEach((u: MapUser) => {
      const type = u.hasSOS ? 'sos' : u.hasTamper ? 'tamper' : 'normal';
      const marker = L.marker([u.latitude, u.longitude], { icon: createIcon(type) });
      marker.bindPopup(`
        <div style="min-width:160px;">
          <p style="font-weight:700;">${u.fullName ?? `User ${u.userId.slice(0, 8)}`}</p>
          <p style="font-size:12px;color:#94a3b8;margin-top:2px;">${u.hasSOS ? '🚨 Active SOS' : u.hasTamper ? '⚠️ Tamper' : '● Online'}</p>
          <p style="font-size:11px;color:#64748b;margin-top:4px;">${u.latitude.toFixed(4)}, ${u.longitude.toFixed(4)}</p>
        </div>
      `);
      markersRef.current!.addLayer(marker);
    });
  }, [incidents, users]);

  return <div ref={containerRef} style={{ height, width: '100%', borderRadius: 'inherit' }} />;
}
