const R = 6371000; // rayon terrestre moyen, en mètres
const rad = d => d * Math.PI / 180;
const deg = r => r * 180 / Math.PI;

export const norm = d => ((d % 360) + 360) % 360;

export function distance(a, b) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2
    + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function bearing(a, b) {
  const dLon = rad(b.lon - a.lon);
  return norm(deg(Math.atan2(
    Math.sin(dLon) * Math.cos(rad(b.lat)),
    Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(dLon),
  )));
}

export function destination(a, brg, dist) {
  const d = dist / R, t = rad(brg), lat1 = rad(a.lat);
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(t));
  const lon = a.lon + deg(Math.atan2(
    Math.sin(t) * Math.sin(d) * Math.cos(lat1),
    Math.cos(d) - Math.sin(lat1) * Math.sin(lat2),
  ));
  return { lat: deg(lat2), lon: norm(lon + 180) - 180 };
}
