import * as satellite from 'satellite.js';

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

export interface LiveSatellite {
  id: string;
  noradId: number;
  name: string;
  group: 'STATION' | 'SCIENCE' | 'WEATHER' | 'GNSS' | 'VISUAL';
  satKind: 'ISS' | 'CSS' | 'HST' | 'STARLINK' | 'WEATHER' | 'GNSS' | 'CUBESAT' | 'ROCKET' | 'LEO';
  lat: number;
  lon: number;
  altitudeKm: number;
  velocityKmh: number;
  distKm: number;
  bearingDeg: number;
  headingDeg: number;
  footprintKm: number;
  orbitClass: 'LEO' | 'MEO' | 'GEO' | 'HEO';
  periodMin: number;
  source: string;
}

export interface LiveBalloon {
  id: string;
  serial: string;
  subtype: string;
  lat: number;
  lon: number;
  altitudeM: number;
  ascentMs: number;
  speedKmh: number;
  headingDeg: number | null;
  freqMhz: number | null;
  tempC: number | null;
  humidityPct: number | null;
  pressureHpa: number | null;
  uploader: string;
  timestampMs: number;
  distKm: number;
  bearingDeg: number;
  source: string;
}

export interface LiveSensor {
  id: string;
  name: string;
  chipModel: string;
  kind: 'WEATHER' | 'AIR_QUALITY' | 'OPEN_METEO';
  lat: number;
  lon: number;
  tempC: number | null;
  humidityPct: number | null;
  pressureHpa: number | null;
  pm25: number | null;
  pm10: number | null;
  windKmh: number | null;
  windDirDeg: number | null;
  cloudPct: number | null;
  timestampMs: number;
  distKm: number;
  bearingDeg: number;
  source: string;
}

export interface DecodedAcarsMessage {
  id: string;
  timestampMs: number;
  flightNumber: string;
  tail: string;
  mode: string;
  frequencyMhz: number | null;
  signalDb: number | null;
  label: string;
  labelTitleSl: string;
  labelCategory: 'OOOI' | 'POSITION' | 'WEATHER' | 'DISPATCH' | 'TECH' | 'CPDLC' | 'OTHER';
  decodedSummarySl: string;
  rawText: string;
  fromIcao: string;
  toIcao: string;
  stationIdent: string;
  lat: number | null;
  lon: number | null;
  altitudeM: number | null;
  inRadius: boolean;
  distKm: number | null;
  source: string;
}

export interface DecodedBulletin {
  id: string;
  kind: 'METAR' | 'TAF' | 'SIGMET';
  icao: string;
  name: string;
  flightCat: 'VFR' | 'MVFR' | 'IFR' | 'LIFR' | 'WARN';
  titleSl: string;
  summarySl: string;
  rawText: string;
  lat: number | null;
  lon: number | null;
  distKm: number | null;
  windDirDeg: number | null;
  windKmh: number | null;
  windMs: number | null;
  gustKmh: number | null;
  visKm: number | null;
  qnhHpa: number | null;
  tempC: number | null;
  dewC: number | null;
  baseM: number | null;
  topM: number | null;
  hazard: string | null;
  clouds: Array<{ cover: string; coverSl: string; baseM: number }>;
  validFromMs: number;
  validToMs: number | null;
  source: string;
}

const UA = 'SkyRailLive/1.0 (+https://skyrail.local; telemetry@skyrail.local)';

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function bearingDeg(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δλ = toRad(lon2 - lon1);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

async function fetchText(url: string, timeoutMs = 8000): Promise<string> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': UA, Accept: '*/*' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson(url: string, timeoutMs = 8000): Promise<unknown> {
  const txt = await fetchText(url, timeoutMs);
  return JSON.parse(txt);
}

/* ---------- 1. MULTI-SATELLITES (CelesTrak TLE + satellite.js SGP4) ---------- */

interface TleRecord {
  name: string;
  line1: string;
  line2: string;
  noradId: number;
  group: LiveSatellite['group'];
}

let tleCache: CacheEntry<TleRecord[]> | null = null;

function parseTleBlock(raw: string, group: LiveSatellite['group'], limit: number): TleRecord[] {
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out: TleRecord[] = [];
  for (let i = 0; i + 2 < lines.length; i += 3) {
    const name = lines[i];
    const line1 = lines[i + 1];
    const line2 = lines[i + 2];
    if (!line1.startsWith('1 ') || !line2.startsWith('2 ')) continue;
    const noradId = Number(line1.slice(2, 7).trim());
    if (!Number.isFinite(noradId)) continue;
    out.push({ name, line1, line2, noradId, group });
    if (out.length >= limit) break;
  }
  return out;
}

function classifySatellite(name: string, group: LiveSatellite['group']): LiveSatellite['satKind'] {
  const u = name.toUpperCase();
  if (u.includes('ISS (ZARYA)') || u === 'ISS') return 'ISS';
  if (u.includes('TIANGONG') || u.includes('CSS (')) return 'CSS';
  if (u.includes('HST') || u.includes('HUBBLE')) return 'HST';
  if (u.includes('STARLINK')) return 'STARLINK';
  if (u.includes(' R/B') || u.includes('CENTAUR') || u.includes('AGENA') || u.includes('SL-')) return 'ROCKET';
  if (group === 'WEATHER' || /NOAA|METEOSAT|METOP|SENTINEL|DMSP|GOES|FY-/.test(u)) return 'WEATHER';
  if (group === 'GNSS' || /GALILEO|GSAT|NAVSTAR|GPS|GLONASS/.test(u)) return 'GNSS';
  if (/CUBE|DUAL|MICRO|PICO|LEMUR|DOVE|FLOCK|1U|3U/.test(u)) return 'CUBESAT';
  return 'LEO';
}

async function getCachedTles(): Promise<TleRecord[]> {
  const now = Date.now();
  if (tleCache && tleCache.expiresAt > now && tleCache.data.length > 0) {
    return tleCache.data;
  }
  const groups: Array<{ group: LiveSatellite['group']; url: string; limit: number }> = [
    { group: 'STATION', url: 'https://celestrak.org/NORAD/elements/gp.php?GROUP=stations&FORMAT=tle', limit: 20 },
    { group: 'SCIENCE', url: 'https://celestrak.org/NORAD/elements/gp.php?GROUP=science&FORMAT=tle', limit: 24 },
    { group: 'WEATHER', url: 'https://celestrak.org/NORAD/elements/gp.php?GROUP=weather&FORMAT=tle', limit: 30 },
    { group: 'GNSS', url: 'https://celestrak.org/NORAD/elements/gp.php?GROUP=galileo&FORMAT=tle', limit: 20 },
    { group: 'VISUAL', url: 'https://celestrak.org/NORAD/elements/gp.php?GROUP=visual&FORMAT=tle', limit: 32 },
  ];

  const settled = await Promise.allSettled(groups.map((g) => fetchText(g.url, 7000)));
  const seen = new Set<number>();
  const combined: TleRecord[] = [];
  settled.forEach((res, idx) => {
    if (res.status !== 'fulfilled') return;
    const parsed = parseTleBlock(res.value, groups[idx].group, groups[idx].limit);
    for (const r of parsed) {
      if (seen.has(r.noradId)) continue;
      seen.add(r.noradId);
      combined.push(r);
    }
  });

  if (combined.length > 0) {
    tleCache = { expiresAt: now + 3 * 3600_000, data: combined };
    return combined;
  }
  return tleCache?.data ?? [];
}

function propagateSingle(rec: TleRecord, when: Date) {
  const satrec = satellite.twoline2satrec(rec.line1, rec.line2);
  const posVel = satellite.propagate(satrec, when);
  if (!posVel || typeof posVel.position === 'boolean' || !posVel.position) return null;
  const gmst = satellite.gstime(when);
  const gd = satellite.eciToGeodetic(posVel.position, gmst);
  const lat = satellite.degreesLat(gd.latitude);
  const lon = satellite.degreesLong(gd.longitude);
  const altKm = gd.height;
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || !Number.isFinite(altKm) || altKm < 80) return null;
  let speedKmh = 27500;
  if (posVel.velocity && typeof posVel.velocity !== 'boolean') {
    const v = posVel.velocity;
    speedKmh = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z) * 3600;
  }
  const meanMotion = Number(rec.line2.slice(52, 63).trim());
  const periodMin = Number.isFinite(meanMotion) && meanMotion > 0 ? 1440 / meanMotion : 92;
  return { lat, lon, altKm, speedKmh, periodMin };
}

export async function loadSatellites(obsLat: number, obsLon: number): Promise<LiveSatellite[]> {
  const tles = await getCachedTles();
  const now = new Date();
  const ahead = new Date(now.getTime() + 15_000);
  const out: LiveSatellite[] = [];

  for (const rec of tles) {
    const p1 = propagateSingle(rec, now);
    if (!p1) continue;
    const p2 = propagateSingle(rec, ahead);
    const hdg = p2 ? Math.round(bearingDeg(p1.lat, p1.lon, p2.lat, p2.lon)) : 0;
    const R = 6371;
    const cosAng = R / (R + p1.altKm);
    const footprintKm = Math.round(2 * R * Math.acos(Math.min(1, Math.max(-1, cosAng))));
    const orbitClass: LiveSatellite['orbitClass'] =
      p1.altKm < 2000 ? 'LEO' : p1.altKm < 34000 ? 'MEO' : p1.altKm < 38000 ? 'GEO' : 'HEO';
    const satKind = classifySatellite(rec.name, rec.group);
    const distKm = Math.round(haversineKm(obsLat, obsLon, p1.lat, p1.lon));

    out.push({
      id: `sat-${rec.noradId}`,
      noradId: rec.noradId,
      name: rec.name,
      group: rec.group,
      satKind,
      lat: Number(p1.lat.toFixed(4)),
      lon: Number(p1.lon.toFixed(4)),
      altitudeKm: Number(p1.altKm.toFixed(1)),
      velocityKmh: Math.round(p1.speedKmh),
      distKm,
      bearingDeg: Math.round(bearingDeg(obsLat, obsLon, p1.lat, p1.lon)),
      headingDeg: hdg,
      footprintKm,
      orbitClass,
      periodMin: Number(p1.periodMin.toFixed(1)),
      source: 'celestrak.org + SGP4',
    });
  }

  // Always keep iconic satellites near the top, then closest to observer
  out.sort((a, b) => {
    const prio = (s: LiveSatellite) =>
      s.satKind === 'ISS' ? 0 : s.satKind === 'CSS' ? 1 : s.satKind === 'HST' ? 2 : 3;
    const pa = prio(a);
    const pb = prio(b);
    if (pa !== pb) return pa - pb;
    return a.distKm - b.distKm;
  });

  return out.slice(0, 24);
}

/* ---------- 2. WEATHER BALLOONS / RADIOSONDES (SondeHub) ---------- */

let sondeCache: CacheEntry<Record<string, Record<string, unknown>>> | null = null;

export async function loadWeatherBalloons(obsLat: number, obsLon: number): Promise<LiveBalloon[]> {
  const now = Date.now();
  if (!sondeCache || sondeCache.expiresAt <= now) {
    try {
      const raw = (await fetchJson('https://api.v2.sondehub.org/sondes?duration=3h', 9000)) as Record<
        string,
        Record<string, unknown>
      >;
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        sondeCache = { expiresAt: now + 90_000, data: raw };
      }
    } catch {
      // Keep stale cache if available
    }
  }
  const dict = sondeCache?.data ?? {};
  const list: LiveBalloon[] = [];

  for (const [serial, s] of Object.entries(dict)) {
    const lat = Number(s.lat);
    const lon = Number(s.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const altM = Number(s.alt);
    const tsRaw = typeof s.datetime === 'string' ? Date.parse(s.datetime) : Date.parse(String(s.time_received || ''));
    const timestampMs = Number.isFinite(tsRaw) ? tsRaw : now;
    if (now - timestampMs > 4 * 3600_000) continue;

    const velH = Number(s.vel_h);
    const velV = Number(s.vel_v);
    const hdg = Number(s.heading);
    const freq = Number(s.frequency ?? s.tx_frequency);
    const temp = Number(s.temp);
    const hum = Number(s.humidity);
    const press = Number(s.pressure);
    const subtype = String(s.subtype || s.type || 'RS41').trim().toUpperCase();

    list.push({
      id: `sonde-${serial}`,
      serial,
      subtype,
      lat,
      lon,
      altitudeM: Number.isFinite(altM) ? Math.round(altM) : 0,
      ascentMs: Number.isFinite(velV) ? Number(velV.toFixed(1)) : 0,
      speedKmh: Number.isFinite(velH) ? Math.round(velH * 3.6) : 0,
      headingDeg: Number.isFinite(hdg) ? Math.round(hdg) : null,
      freqMhz: Number.isFinite(freq) && freq > 100 ? Number(freq.toFixed(3)) : null,
      tempC: Number.isFinite(temp) && temp > -120 && temp < 80 ? Number(temp.toFixed(1)) : null,
      humidityPct: Number.isFinite(hum) && hum >= 0 && hum <= 100 ? Math.round(hum) : null,
      pressureHpa: Number.isFinite(press) && press > 0 ? Number(press.toFixed(1)) : null,
      uploader: String(s.uploader_callsign || 'SondeHub'),
      timestampMs,
      distKm: Math.round(haversineKm(obsLat, obsLon, lat, lon)),
      bearingDeg: Math.round(bearingDeg(obsLat, obsLon, lat, lon)),
      source: 'sondehub.org',
    });
  }

  list.sort((a, b) => a.distKm - b.distKm);
  return list.slice(0, 16);
}

/* ---------- 3. WEATHER & ENVIRONMENTAL SENSORS (Sensor.Community + Open-Meteo) ---------- */

const sensorCache = new Map<string, CacheEntry<LiveSensor[]>>();

export async function loadSensors(obsLat: number, obsLon: number, radiusKm: number): Promise<LiveSensor[]> {
  const key = `${obsLat.toFixed(2)},${obsLon.toFixed(2)},${Math.min(80, Math.max(25, Math.round(radiusKm)))}`;
  const now = Date.now();
  const cached = sensorCache.get(key);
  if (cached && cached.expiresAt > now) return cached.data;

  const searchR = Math.min(80, Math.max(25, Math.round(radiusKm)));
  const [scRes, meteoRes] = await Promise.allSettled([
    fetchJson(`https://data.sensor.community/airrohr/v1/filter/area=${obsLat.toFixed(3)},${obsLon.toFixed(3)},${searchR}`, 8000),
    fetchJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${obsLat.toFixed(4)}&longitude=${obsLon.toFixed(4)}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,surface_pressure,cloud_cover`,
      6000,
    ),
  ]);

  const byLoc = new Map<string, LiveSensor>();

  if (meteoRes.status === 'fulfilled' && meteoRes.value && typeof meteoRes.value === 'object') {
    const m = meteoRes.value as {
      latitude?: number;
      longitude?: number;
      current?: Record<string, number>;
    };
    const cur = m.current || {};
    byLoc.set('open-meteo-local', {
      id: 'sensor-openmeteo-local',
      name: 'Open-Meteo Postaja',
      chipModel: 'NWP / ERA5',
      kind: 'OPEN_METEO',
      lat: Number(m.latitude ?? obsLat),
      lon: Number(m.longitude ?? obsLon),
      tempC: Number.isFinite(cur.temperature_2m) ? Number(cur.temperature_2m.toFixed(1)) : null,
      humidityPct: Number.isFinite(cur.relative_humidity_2m) ? Math.round(cur.relative_humidity_2m) : null,
      pressureHpa: Number.isFinite(cur.surface_pressure) ? Number(cur.surface_pressure.toFixed(1)) : null,
      pm25: null,
      pm10: null,
      windKmh: Number.isFinite(cur.wind_speed_10m) ? Math.round(cur.wind_speed_10m) : null,
      windDirDeg: Number.isFinite(cur.wind_direction_10m) ? Math.round(cur.wind_direction_10m) : null,
      cloudPct: Number.isFinite(cur.cloud_cover) ? Math.round(cur.cloud_cover) : null,
      timestampMs: now,
      distKm: 0,
      bearingDeg: 0,
      source: 'open-meteo.com',
    });
  }

  if (scRes.status === 'fulfilled' && Array.isArray(scRes.value)) {
    for (const row of scRes.value as Array<{
      timestamp?: string;
      sensor?: { id?: number; sensor_type?: { name?: string; manufacturer?: string } };
      location?: { id?: number; latitude?: string; longitude?: string; country?: string };
      sensordatavalues?: Array<{ value_type?: string; value?: string }>;
    }>) {
      const locId = String(row.location?.id ?? row.sensor?.id ?? '');
      const lat = Number(row.location?.latitude);
      const lon = Number(row.location?.longitude);
      if (!locId || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      const ts = row.timestamp ? Date.parse(`${row.timestamp.replace(' ', 'T')}Z`) : now;

      const chipName = [row.sensor?.sensor_type?.manufacturer, row.sensor?.sensor_type?.name]
        .filter(Boolean)
        .join(' ')
        .trim() || 'ESP / IoT';

      const existing = byLoc.get(locId) ?? {
        id: `sc-${locId}`,
        name: `Senzor #${locId} (${row.location?.country || 'EU'})`,
        chipModel: chipName,
        kind: 'AIR_QUALITY' as const,
        lat,
        lon,
        tempC: null,
        humidityPct: null,
        pressureHpa: null,
        pm25: null,
        pm10: null,
        windKmh: null,
        windDirDeg: null,
        cloudPct: null,
        timestampMs: Number.isFinite(ts) ? ts : now,
        distKm: Math.round(haversineKm(obsLat, obsLon, lat, lon)),
        bearingDeg: Math.round(bearingDeg(obsLat, obsLon, lat, lon)),
        source: 'sensor.community',
      };

      for (const dv of row.sensordatavalues || []) {
        const val = Number(dv.value);
        if (!Number.isFinite(val)) continue;
        if (dv.value_type === 'temperature' && val > -50 && val < 65) {
          existing.tempC = Number(val.toFixed(1));
          existing.kind = 'WEATHER';
          if (chipName) existing.chipModel = chipName;
        } else if (dv.value_type === 'humidity' && val >= 0 && val <= 100) {
          existing.humidityPct = Math.round(val);
        } else if (dv.value_type === 'pressure' && val > 50000) {
          existing.pressureHpa = Number((val / 100).toFixed(1));
        } else if (dv.value_type === 'P2') {
          existing.pm25 = Number(val.toFixed(1));
        } else if (dv.value_type === 'P1') {
          existing.pm10 = Number(val.toFixed(1));
        }
      }

      if (Number.isFinite(ts) && ts > existing.timestampMs) existing.timestampMs = ts;
      byLoc.set(locId, existing);
    }
  }

  const list = [...byLoc.values()].sort((a, b) => a.distKm - b.distKm).slice(0, 20);
  sensorCache.set(key, { expiresAt: now + 60_000, data: list });
  if (sensorCache.size > 10) {
    const oldest = sensorCache.keys().next().value;
    if (oldest) sensorCache.delete(oldest);
  }
  return list;
}

/* ---------- 4. ACARS / VDL2 MESSAGES (airframes.io live public API) ---------- */

const ACARS_LABELS: Record<string, { titleSl: string; category: DecodedAcarsMessage['labelCategory'] }> = {
  'Q0': { titleSl: 'Test povezave (Link Test)', category: 'TECH' },
  'QA': { titleSl: 'Izhod z vhoda (OUT)', category: 'OOOI' },
  'QB': { titleSl: 'Vzlet (OFF)', category: 'OOOI' },
  'QC': { titleSl: 'Pristanek (ON)', category: 'OOOI' },
  'QD': { titleSl: 'Prihod na vhod (IN)', category: 'OOOI' },
  'QE': { titleSl: 'Izhod + gorivo (OUT/Fuel)', category: 'OOOI' },
  'QF': { titleSl: 'Vzlet + gorivo (OFF/Fuel)', category: 'OOOI' },
  'QG': { titleSl: 'Izhod / Vrnitev', category: 'OOOI' },
  'QH': { titleSl: 'Vzletno poročilo', category: 'OOOI' },
  'H1': { titleSl: 'Podatkovno poročilo (FMS/DFDAU)', category: 'TECH' },
  'H2': { titleSl: 'Meteorološko poročilo', category: 'WEATHER' },
  'SA': { titleSl: 'Stanje podatkovne zveze', category: 'TECH' },
  'SQ': { titleSl: 'Poročilo zemeljske postaje', category: 'TECH' },
  '10': { titleSl: 'Operativni podatki posadke', category: 'DISPATCH' },
  '16': { titleSl: 'Poročilo o položaju / ETA', category: 'POSITION' },
  '20': { titleSl: 'Zahteva za vremenski podatek', category: 'WEATHER' },
  '21': { titleSl: 'Poročilo o položaju', category: 'POSITION' },
  '30': { titleSl: 'Zahteva za ETA / podatke leta', category: 'DISPATCH' },
  '44': { titleSl: 'Poročilo o položaju in vetru', category: 'POSITION' },
  '52': { titleSl: 'Vzletno/pristajalno poročilo', category: 'OOOI' },
  '5U': { titleSl: 'Zahteva za vremensko napoved', category: 'WEATHER' },
  '80': { titleSl: 'Naslovljeno sporočilo posadke', category: 'DISPATCH' },
  '81': { titleSl: 'Stanje leta / dispečer', category: 'DISPATCH' },
  '82': { titleSl: 'Poročilo o položaju in vremenu', category: 'POSITION' },
  '83': { titleSl: 'Poročilo o trasi (Position)', category: 'POSITION' },
  '84': { titleSl: 'Operativno poročilo', category: 'DISPATCH' },
  'B1': { titleSl: 'Zahteva za vremenski briefing', category: 'WEATHER' },
  'B2': { titleSl: 'Zahteva za vremensko karto / ATIS', category: 'WEATHER' },
  'B3': { titleSl: 'Zahteva za dovoljenje odhoda (PDC)', category: 'CPDLC' },
  'B4': { titleSl: 'Odobritev odhoda (CPDLC)', category: 'CPDLC' },
  'B5': { titleSl: 'Poročilo o položaju (ADS-C)', category: 'POSITION' },
  'B6': { titleSl: 'Sporočilo kontrole zračnega prometa (CPDLC)', category: 'CPDLC' },
  'B9': { titleSl: 'ATIS / letališke informacije', category: 'WEATHER' },
  'BA': { titleSl: 'Obvestilo posadki (ATC)', category: 'CPDLC' },
  'DF': { titleSl: 'Diagnostika motorja / sistemov', category: 'TECH' },
  'RA': { titleSl: 'Samodejni povratni ukaz', category: 'TECH' },
  'PE': { titleSl: 'Prosti tekst posadke', category: 'DISPATCH' },
  '_d': { titleSl: 'Potrditev prejema (ACK)', category: 'TECH' },
};

function decodeAcarsSummary(label: string, text: string, fromIcao: string, toIcao: string, altM: number | null): string {
  const parts: string[] = [];
  const meta = ACARS_LABELS[label];
  if (meta) parts.push(meta.titleSl);
  if (fromIcao && toIcao) parts.push(`Relacija: ${fromIcao} → ${toIcao}`);
  if (altM && altM > 0) parts.push(`Višina: ${altM.toLocaleString('sl-SI')} m`);

  const t = text.trim();
  const posMatch = t.match(/POS\s*([NS]\d{4,5}[EW]\d{5,6})/i) || t.match(/LAT\s*(\d+\.\d+)\s*LON\s*(\d+\.\d+)/i);
  if (posMatch) parts.push(`Koordinate: ${posMatch[0]}`);
  const etaMatch = t.match(/ETA\s*(\d{2}:?\d{2})/i);
  if (etaMatch) parts.push(`Predviden prihod (ETA): ${etaMatch[1]} UTC`);
  const fuelMatch = t.match(/FOB\s*(\d+)/i);
  if (fuelMatch) parts.push(`Gorivo (FOB): ${fuelMatch[1]} kg/lb`);
  const flMatch = t.match(/\bFL(\d{3})\b/i);
  if (flMatch) parts.push(`Nivo leta: FL${flMatch[1]} (${Math.round(Number(flMatch[1]) * 30.48)} m)`);
  const wxMatch = t.match(/\b(METAR|TAF|ATIS)\s+([A-Z]{4})\b/i);
  if (wxMatch) parts.push(`Vremensko sporočilo ${wxMatch[1]} za ${wxMatch[2]}`);
  if (t.length > 0 && parts.length <= 2) {
    parts.push(`Besedilo: ${t.replace(/\s+/g, ' ').slice(0, 140)}`);
  }
  return parts.join(' · ') || 'Prenos podatkovnega paketa ACARS/VDL2.';
}

let acarsCache: CacheEntry<Array<Record<string, unknown>>> | null = null;

export async function loadAcarsMessages(obsLat: number, obsLon: number, radiusKm: number): Promise<DecodedAcarsMessage[]> {
  const now = Date.now();
  if (!acarsCache || acarsCache.expiresAt <= now) {
    try {
      const raw = await fetchJson('https://api.airframes.io/messages?limit=80', 7000);
      if (Array.isArray(raw)) {
        acarsCache = { expiresAt: now + 25_000, data: raw as Array<Record<string, unknown>> };
      }
    } catch {
      // keep stale cache if available
    }
  }

  const rows = acarsCache?.data ?? [];
  const out: DecodedAcarsMessage[] = [];

  for (const m of rows) {
    const label = String(m.label || '').trim();
    const rawText = String(m.text || '').trim();
    if (!label && !rawText) continue;

    const st = (m.station as Record<string, unknown> | undefined) || {};
    const msgLat = Number(m.latitude ?? st.latitude);
    const msgLon = Number(m.longitude ?? st.longitude);
    const hasCoords = Number.isFinite(msgLat) && Number.isFinite(msgLon);
    const distKm = hasCoords ? Math.round(haversineKm(obsLat, obsLon, msgLat, msgLon)) : null;
    const inRadius = distKm !== null && distKm <= Math.max(250, radiusKm * 2.5);

    const altFt = Number(m.altitude);
    const altM = Number.isFinite(altFt) && altFt > 0 ? Math.round(altFt * 0.3048) : null;
    const freqRaw = Number(m.frequency);
    const frequencyMhz = Number.isFinite(freqRaw) && freqRaw > 100
      ? Number((freqRaw > 10000 ? freqRaw / 1000 : freqRaw).toFixed(3))
      : null;

    const fromIcao = String(m.departingAirport || '').trim().toUpperCase();
    const toIcao = String(m.destinationAirport || '').trim().toUpperCase();
    const meta = ACARS_LABELS[label] ?? { titleSl: label ? `Oznaka ${label}` : 'Podatkovno sporočilo', category: 'OTHER' as const };
    const tsRaw = typeof m.timestamp === 'string' ? Date.parse(m.timestamp) : Number(m.timestamp);
    const timestampMs = Number.isFinite(tsRaw) ? (tsRaw < 1e12 ? tsRaw * 1000 : tsRaw) : now;

    out.push({
      id: `acars-${String(m.id ?? `${label}-${timestampMs}`)}`,
      timestampMs,
      flightNumber: String(m.flightNumber || '').trim() || 'ACARS',
      tail: String(m.tail || '').trim() || String(m.fromHex || '').toUpperCase() || '—',
      mode: String(m.sourceType || st.sourceType || m.mode || 'VDL2').toUpperCase(),
      frequencyMhz,
      signalDb: Number.isFinite(Number(m.level)) ? Math.round(Number(m.level)) : null,
      label: label || '—',
      labelTitleSl: meta.titleSl,
      labelCategory: meta.category,
      decodedSummarySl: decodeAcarsSummary(label, rawText, fromIcao, toIcao, altM),
      rawText: rawText || '(brez besedila)',
      fromIcao,
      toIcao,
      stationIdent: String(st.ident || 'airframes.io'),
      lat: hasCoords ? msgLat : null,
      lon: hasCoords ? msgLon : null,
      altitudeM: altM,
      inRadius,
      distKm,
      source: 'airframes.io',
    });
  }

  // Prefer messages with decoded text closest to observer
  out.sort((a, b) => {
    if (a.inRadius !== b.inRadius) return a.inRadius ? -1 : 1;
    const da = a.distKm ?? 99999;
    const db = b.distKm ?? 99999;
    if (da !== db) return da - db;
    return b.timestampMs - a.timestampMs;
  });

  return out.slice(0, 20);
}

/* ---------- 5. AVIATION BULLETINS: METAR / TAF / ISIGMET (Decoded graphically) ---------- */

const CLOUD_COVER_SL: Record<string, string> = {
  FEW: 'Malo oblakov',
  SCT: 'Razpršeno',
  BKN: 'Pretežno oblačno',
  OVC: 'Oblačno',
  VV: 'Zakrito nebo',
  CLR: 'Jasno',
  CAVOK: 'CAVOK (dobra vidljivost)',
};

const HAZARD_SL: Record<string, string> = {
  TS: 'Nevihta (CB)',
  TURB: 'Turbulenca',
  ICE: 'Zaledenitev',
  VA: 'Vulkanski pepel',
  MTW: 'Gorski valovi',
  SS: 'Peščena nevihta',
  DS: 'Prašna nevihta',
  TC: 'Tropski ciklon',
};

const AIRPORT_NAMES: Record<string, string> = {
  LJMB: 'Letališče Maribor (LJMB)',
  LJLJ: 'Letališče Ljubljana (LJLJ)',
  LJCE: 'Letališče Cerklje (LJCE)',
  LOWG: 'Letališče Gradec (LOWG)',
  LHSM: 'Sármellék / Balaton (LHSM)',
  LDZA: 'Letališče Zagreb (LDZA)',
};

let bulletinCache: CacheEntry<DecodedBulletin[]> | null = null;

export async function loadAviationBulletins(obsLat: number, obsLon: number): Promise<DecodedBulletin[]> {
  const now = Date.now();
  if (bulletinCache && bulletinCache.expiresAt > now) {
    return bulletinCache.data;
  }

  const [metarRes, tafRes, sigmetRes] = await Promise.allSettled([
    fetchJson('https://aviationweather.gov/api/data/metar?ids=LJMB,LJLJ,LJCE,LOWG,LHSM,LDZA&format=json', 6500),
    fetchJson('https://aviationweather.gov/api/data/taf?ids=LJMB,LJLJ,LOWG,LDZA&format=json', 6500),
    fetchJson('https://aviationweather.gov/api/data/isigmet?format=json', 7000),
  ]);

  const list: DecodedBulletin[] = [];

  if (metarRes.status === 'fulfilled' && Array.isArray(metarRes.value)) {
    for (const m of metarRes.value as Array<Record<string, unknown>>) {
      const icao = String(m.icaoId || '').toUpperCase();
      if (!icao) continue;
      const lat = Number(m.lat);
      const lon = Number(m.lon);
      const hasCoords = Number.isFinite(lat) && Number.isFinite(lon);
      const wspdKt = Number(m.wspd);
      const gustKt = Number(m.wgst);
      const wdir = Number(m.wdir);
      const visSm = Number(m.visib);
      const visKm = Number.isFinite(visSm) ? Number((visSm * 1.60934).toFixed(1)) : null;
      const windKmh = Number.isFinite(wspdKt) ? Math.round(wspdKt * 1.852) : null;
      const windMs = Number.isFinite(wspdKt) ? Number((wspdKt * 0.51444).toFixed(1)) : null;
      const gustKmh = Number.isFinite(gustKt) ? Math.round(gustKt * 1.852) : null;
      const tempC = Number.isFinite(Number(m.temp)) ? Number(m.temp) : null;
      const dewC = Number.isFinite(Number(m.dewp)) ? Number(m.dewp) : null;
      const qnhHpa = Number.isFinite(Number(m.altim)) ? Math.round(Number(m.altim)) : null;
      const rawCat = String(m.fltCat || '').toUpperCase();
      const flightCat: DecodedBulletin['flightCat'] =
        rawCat === 'LIFR' || rawCat === 'IFR' || rawCat === 'MVFR' || rawCat === 'VFR'
          ? rawCat
          : visKm !== null && visKm < 5
            ? 'MVFR'
            : 'VFR';

      const cloudsRaw = Array.isArray(m.clouds) ? (m.clouds as Array<{ cover?: string; base?: number }>) : [];
      const clouds = cloudsRaw
        .filter((c) => c.cover && Number.isFinite(Number(c.base)))
        .map((c) => {
          const cover = String(c.cover).toUpperCase();
          return {
            cover,
            coverSl: CLOUD_COVER_SL[cover] || cover,
            baseM: Math.round(Number(c.base) * 0.3048),
          };
        });

      const parts: string[] = [];
      parts.push(`Kategorija: ${flightCat}`);
      if (tempC !== null) parts.push(`Temp: ${tempC} °C`);
      if (windKmh !== null) parts.push(`Veter: ${windKmh} km/h${Number.isFinite(wdir) ? ` iz ${wdir}°` : ''}`);
      if (visKm !== null) parts.push(`Vidljivost: ${visKm} km`);
      if (qnhHpa !== null) parts.push(`QNH: ${qnhHpa} hPa`);

      list.push({
        id: `metar-${icao}`,
        kind: 'METAR',
        icao,
        name: AIRPORT_NAMES[icao] || `Letališče ${icao}`,
        flightCat,
        titleSl: `METAR ${icao} · ${flightCat}`,
        summarySl: parts.join(' · '),
        rawText: String(m.rawOb || ''),
        lat: hasCoords ? lat : null,
        lon: hasCoords ? lon : null,
        distKm: hasCoords ? Math.round(haversineKm(obsLat, obsLon, lat, lon)) : null,
        windDirDeg: Number.isFinite(wdir) ? wdir : null,
        windKmh,
        windMs,
        gustKmh,
        visKm,
        qnhHpa,
        tempC,
        dewC,
        baseM: clouds[0]?.baseM ?? null,
        topM: null,
        hazard: null,
        clouds,
        validFromMs: Number.isFinite(Number(m.obsTime)) ? Number(m.obsTime) * 1000 : now,
        validToMs: null,
        source: 'aviationweather.gov',
      });
    }
  }

  if (tafRes.status === 'fulfilled' && Array.isArray(tafRes.value)) {
    for (const t of tafRes.value as Array<Record<string, unknown>>) {
      const icao = String(t.icaoId || '').toUpperCase();
      if (!icao) continue;
      const lat = Number(t.lat);
      const lon = Number(t.lon);
      const hasCoords = Number.isFinite(lat) && Number.isFinite(lon);
      const rawTaf = String(t.rawTAF || '');
      list.push({
        id: `taf-${icao}`,
        kind: 'TAF',
        icao,
        name: AIRPORT_NAMES[icao] || `Napoved ${icao}`,
        flightCat: 'VFR',
        titleSl: `TAF napoved ${icao}`,
        summarySl: rawTaf.replace(/\s+/g, ' ').slice(0, 140),
        rawText: rawTaf,
        lat: hasCoords ? lat : null,
        lon: hasCoords ? lon : null,
        distKm: hasCoords ? Math.round(haversineKm(obsLat, obsLon, lat, lon)) : null,
        windDirDeg: null,
        windKmh: null,
        windMs: null,
        gustKmh: null,
        visKm: null,
        qnhHpa: null,
        tempC: null,
        dewC: null,
        baseM: null,
        topM: null,
        hazard: null,
        clouds: [],
        validFromMs: Number.isFinite(Number(t.validTimeFrom)) ? Number(t.validTimeFrom) * 1000 : now,
        validToMs: Number.isFinite(Number(t.validTimeTo)) ? Number(t.validTimeTo) * 1000 : null,
        source: 'aviationweather.gov',
      });
    }
  }

  if (sigmetRes.status === 'fulfilled' && Array.isArray(sigmetRes.value)) {
    const sigmets: DecodedBulletin[] = [];
    for (const s of sigmetRes.value as Array<Record<string, unknown>>) {
      const coords = Array.isArray(s.coords) ? (s.coords as Array<{ lat?: number; lon?: number }>) : [];
      if (coords.length === 0) continue;
      const lat = Number(coords[0].lat);
      const lon = Number(coords[0].lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      const d = Math.round(haversineKm(obsLat, obsLon, lat, lon));
      if (d > 2200) continue;

      const hazardCode = String(s.hazard || '').toUpperCase();
      const hazardLabel = HAZARD_SL[hazardCode] || hazardCode || 'Opozorilo FIR';
      const baseFt = Number(s.base);
      const topFt = Number(s.top);
      const baseM = Number.isFinite(baseFt) && baseFt > 0 ? Math.round(baseFt * 0.3048) : 0;
      const topM = Number.isFinite(topFt) && topFt > 0 ? Math.round(topFt * 0.3048) : null;
      const fir = String(s.firId || s.icaoId || 'FIR').toUpperCase();

      sigmets.push({
        id: `sigmet-${fir}-${String(s.seriesId || '')}-${String(s.validTimeFrom || '')}`,
        kind: 'SIGMET',
        icao: fir,
        name: String(s.firName || `FIR ${fir}`),
        flightCat: 'WARN',
        titleSl: `SIGMET ${fir} · ${hazardLabel}`,
        summarySl: `${hazardLabel} (${String(s.qualifier || '').trim() || 'aktivno'}) · Višina ${baseM} m${topM ? `–${topM} m` : '+'}`,
        rawText: String(s.rawSigmet || ''),
        lat,
        lon,
        distKm: d,
        windDirDeg: null,
        windKmh: null,
        windMs: null,
        gustKmh: null,
        visKm: null,
        qnhHpa: null,
        tempC: null,
        dewC: null,
        baseM,
        topM,
        hazard: hazardLabel,
        clouds: [],
        validFromMs: Number.isFinite(Number(s.validTimeFrom)) ? Number(s.validTimeFrom) * 1000 : now,
        validToMs: Number.isFinite(Number(s.validTimeTo)) ? Number(s.validTimeTo) * 1000 : null,
        source: 'aviationweather.gov',
      });
    }
    sigmets.sort((a, b) => (a.distKm ?? 9999) - (b.distKm ?? 9999));
    list.push(...sigmets.slice(0, 8));
  }

  bulletinCache = { expiresAt: now + 3 * 60_000, data: list };
  return list;
}
