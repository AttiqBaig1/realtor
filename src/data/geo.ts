/**
 * Nearby towns for a city (same approach as the Landing Page Engine):
 * real places within a radius, largest first, with distance and county/region.
 * The city table is large, so it is loaded on demand.
 */
export interface NearbyArea { city: string; st: string; miles: number; county: string; pop: number }
export interface LocalGeo { region: string; county: string; lat: number; lon: number; areas: NearbyArea[] }

const CA = new Set(['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT']);

function miles(a: number, b: number, c: number, d: number) {
  const R = 3958.8, r = Math.PI / 180;
  const x = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export async function loadLocalGeo(city: string, st: string, n = 9, radius = 25, minPop = 5000): Promise<LocalGeo | null> {
  if (!city || !st) return null;
  const { CITY_GEO } = await import('./cityGeo');
  const rows = CITY_GEO.split(';').map(s => {
    const [c, s2, county, lat, lon, pop] = s.split('|');
    return { city: c, st: s2, county, lat: +lat, lon: +lon, pop: +pop };
  });
  const want = city.trim().toLowerCase();
  const src = rows.filter(r => r.st === st && r.city.toLowerCase() === want).sort((a, b) => b.pop - a.pop)[0];
  if (!src) return null;
  const seen = new Set([want]);
  const near: NearbyArea[] = [];
  for (const r of rows) {
    if (r.pop < minPop || Math.abs(r.lat - src.lat) > 0.6 || Math.abs(r.lon - src.lon) > 0.8) continue;
    const key = r.city.toLowerCase();
    if (seen.has(key)) continue;
    const m = miles(src.lat, src.lon, r.lat, r.lon);
    if (m > radius) continue;
    seen.add(key);
    near.push({ city: r.city, st: r.st, miles: Math.max(1, Math.round(m)), county: r.county, pop: r.pop });
  }
  near.sort((a, b) => b.pop - a.pop);
  const isCA = CA.has(st);
  return {
    county: src.county,
    region: isCA ? src.county : `${src.county} County`,
    lat: src.lat, lon: src.lon,
    areas: near.slice(0, n).sort((a, b) => a.miles - b.miles),
  };
}

/** Drive time, same formula as the landing engine. */
export const driveMinutes = (mi: number) => Math.max(5, Math.round(mi * 1.35 + 4));
