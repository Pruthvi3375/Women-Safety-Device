const EARTH_RADIUS_METERS = 6371000;

export function haversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

export function pointToSegmentDistanceMeters(
  pointLat: number,
  pointLon: number,
  segStartLat: number,
  segStartLon: number,
  segEndLat: number,
  segEndLon: number
): number {
  const distToStart = haversineDistanceMeters(pointLat, pointLon, segStartLat, segStartLon);
  const segLength = haversineDistanceMeters(segStartLat, segStartLon, segEndLat, segEndLon);

  if (segLength === 0) return distToStart;

  const t = Math.max(
    0,
    Math.min(
      1,
      ((pointLat - segStartLat) * (segEndLat - segStartLat) +
        (pointLon - segStartLon) * (segEndLon - segStartLon)) /
        (segLength * segLength || 1)
    )
  );

  const projLat = segStartLat + t * (segEndLat - segStartLat);
  const projLon = segStartLon + t * (segEndLon - segStartLon);
  return haversineDistanceMeters(pointLat, pointLon, projLat, projLon);
}

export function minDistanceToRouteMeters(
  lat: number,
  lon: number,
  waypoints: Array<{ latitude: number; longitude: number }>
): number {
  if (waypoints.length === 0) return Infinity;
  if (waypoints.length === 1) {
    return haversineDistanceMeters(lat, lon, waypoints[0].latitude, waypoints[0].longitude);
  }

  let minDist = Infinity;
  for (let i = 0; i < waypoints.length - 1; i++) {
    const d = pointToSegmentDistanceMeters(
      lat,
      lon,
      waypoints[i].latitude,
      waypoints[i].longitude,
      waypoints[i + 1].latitude,
      waypoints[i + 1].longitude
    );
    minDist = Math.min(minDist, d);
  }
  return minDist;
}
