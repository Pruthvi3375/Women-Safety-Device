import { useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { locationApi } from '../api/location.api';
import { useLocationStore } from '../store/location.store';

export function useLocation(liveSync = false) {
  const [permissionGranted, setPermissionGranted] = useState(false);
  const setCurrentLocation = useLocationStore((s) => s.setCurrentLocation);
  const currentLocation = useLocationStore((s) => s.currentLocation);
  const watchRef = useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setPermissionGranted(status === 'granted');

      if (status !== 'granted') return;

      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setCurrentLocation(loc);

      if (liveSync) {
        watchRef.current = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.High, timeInterval: 5000, distanceInterval: 10 },
          async (loc) => {
            setCurrentLocation(loc);
            try {
              await locationApi.record({
                latitude: loc.coords.latitude,
                longitude: loc.coords.longitude,
                accuracy: loc.coords.accuracy ?? undefined,
                speed: loc.coords.speed ?? undefined,
                heading: loc.coords.heading ?? undefined,
                altitude: loc.coords.altitude ?? undefined,
              });
            } catch {
              // Silent fail
            }
          }
        );
      }
    })();

    return () => {
      watchRef.current?.remove();
    };
  }, [liveSync]);

  return { currentLocation, permissionGranted };
}
