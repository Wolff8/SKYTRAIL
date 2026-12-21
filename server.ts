import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns/promises';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { normalizeExternalIjpp } from './server/ijpp.ts';
import {
  loadAcarsMessages,
  loadAviationBulletins,
  loadSatellites,
  loadSensors,
  loadWeatherBalloons,
} from './server/feeds.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Lightweight TTL caches to respect public upstream APIs
interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

const aircraftCache = new Map<string, CacheEntry<unknown>>();
const ognCache = new Map<string, CacheEntry<OgnParsedRecord[]>>();
let issCache: CacheEntry<unknown> | null = null;
let issTrackCache: CacheEntry<unknown> | null = null;
let celestrakCache: CacheEntry<{ altitudeKm: number; velocityKmh: number; footprintKm: number }> | null = null;
let zamudilLiveCache: CacheEntry<unknown> | null = null;
const transitousCache = new Map<string, CacheEntry<Array<Record<string, unknown>>>>();
let ognDdbCache: CacheEntry<Map<string, { model: string; cn: string; type: string }>> | null = null;
let zamudilStationsCache: CacheEntry<Array<{ stopName: string; slug: string; lat: number; lon: number }>> | null = null;
let fireStateCache: CacheEntry<FireAppParsedState> | null = null;
let pnetCache: CacheEntry<Array<Record<string, unknown>>> | null = null;
const issHistory: Array<{ lat: number; lon: number; timestamp: number }> = [];

interface OgnParsedRecord {
  lat: number;
  lon: number;
  cn: string;
  reg: string;
  altM: number;
  utcTime: string;
  ageSec: number;
  trackDeg: number;
  speedKmh: number;
  varioMs: number;
  ognType: number;
  receiver: string;
  icaoHex: string;
  flarmId: string;
}

interface FusedAircraftRecord {
  hex: string;
  flight: string;
  r: string;
  t: string;
  desc: string;
  ownOp: string;
  lat: number;
  lon: number;
  alt_baro: number | 'ground' | null;
  alt_geom: number | null;
  gs: number | null;
  track: number | null;
  baro_rate: number | null;
  squawk: string;
  category: string;
  dbFlags: number;
  seen: number | null;
  rssi: number | null;
  isGlider?: boolean;
  ognType?: number;
  varioMs?: number | null;
  mlat?: boolean;
  mlatFields?: string[];
  sources: string[];
  receivers: string[];
  sourceCount: number;
  fusionMode: 'MLAT' | 'HYBRID' | 'FLARM' | 'ADSB';
  confidence: number;
}

interface FireStation {
  did: string;
  name: string;
  lat: number;
  lon: number;
}

interface FireGpsUnit {
  id: string;
  dept: string;
  title: string;
  kind: 'VEHICLE' | 'USER';
  lat: number;
  lon: number;
  speedKmh: number | null;
  updatedAt: number;
  timeText: string;
}

interface FireIntervention {
  id: string;
  source: 'fireapp' | 'pagernet';
  dept: string;
  group: string;
  alarmType: string;
  text: string;
  address: string;
  color: string;
  timestampMs: number;
  lat: number | null;
  lon: number | null;
}

interface FireAppParsedState {
  fetchedAt: number;
  stats: {
    departments: number;
    updated: number;
    units: number;
    tracks: number;
    activeDepts: number;
    interventions: number;
  };
  stations: FireStation[];
  stationLookup: Map<string, FireStation>;
  units: FireGpsUnit[];
  tracks: Array<{ id: string; dept: string; points: Array<[number, number]> }>;
  interventions: FireIntervention[];
}

function normalizeKey(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function computeBearingDeg(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function isPrivateOrBlockedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const normalized = ip.toLowerCase();
    if (normalized === '::1' || normalized === '::') return true;
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
    if (normalized.startsWith('fe80') || normalized.startsWith('ff')) return true;
    if (normalized.startsWith('::ffff:')) {
      return isPrivateOrBlockedIp(normalized.slice(7));
    }
    return false;
  }
  return true;
}

async function assertSafeHttpsUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Neveljaven URL naslov.');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('Dovoljeni so samo varni HTTPS naslovi.');
  }
  const hostname = parsed.hostname.toLowerCase();
  if (hostname === 'localhost' || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
    throw new Error('Lokalni naslovi niso dovoljeni.');
  }
  if (net.isIP(hostname) && isPrivateOrBlockedIp(hostname)) {
    throw new Error('Zasebni IP naslovi niso dovoljeni.');
  }
  const resolved = await dns.lookup(hostname, { all: true });
  if (!resolved.length || resolved.some((entry) => isPrivateOrBlockedIp(entry.address))) {
    throw new Error('Ciljni strežnik ni javen.');
  }
  return parsed;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 7000, userAgent?: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': userAgent || 'SkyRailLive/1.0 (+https://skyrail.local; contact@skyrail.local)',
      },
    });
    if (!res.ok) {
      throw new Error(`Upstream HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/** Decode Google Encoded Polyline (Transitous/MOTIS uses precision 1e5 or 1e6) into [lat, lon] points */
function decodePolyline(encoded: string, precision = 1e6): Array<[number, number]> {
  const points: Array<[number, number]> = [];
  let index = 0;
  let lat = 0;
  let lon = 0;
  const len = encoded.length;

  while (index < len) {
    let result = 0;
    let shift = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < len);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    if (index >= len) break;
    result = 0;
    shift = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < len);
    lon += result & 1 ? ~(result >> 1) : result >> 1;

    const pLat = lat / precision;
    const pLon = lon / precision;
    if (Math.abs(pLat) <= 90 && Math.abs(pLon) <= 180) {
      points.push([pLat, pLon]);
    }
  }
  return points;
}

/** Cached Open Glider Network Device Database (maps registration/hex -> glider model) */
async function loadOgnDdb(): Promise<Map<string, { model: string; cn: string; type: string }>> {
  const now = Date.now();
  if (ognDdbCache && ognDdbCache.expiresAt > now) {
    return ognDdbCache.data;
  }
  try {
    const raw = (await fetchJsonWithTimeout('https://ddb.glidernet.org/download/?j=1', 9000)) as {
      devices?: Array<{
        device_id?: string;
        aircraft_model?: string;
        registration?: string;
        cn?: string;
        device_type?: string;
      }>;
    };
    const map = new Map<string, { model: string; cn: string; type: string }>();
    for (const dev of raw.devices || []) {
      const model = String(dev.aircraft_model || '').trim();
      if (!model) continue;
      const entry = {
        model,
        cn: String(dev.cn || '').trim().toUpperCase(),
        type: String(dev.device_type || '').trim().toUpperCase(),
      };
      const id = String(dev.device_id || '').trim().toLowerCase();
      if (id && id !== '000000') map.set(id, entry);
      const reg = String(dev.registration || '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
      if (reg.length >= 4) map.set(`reg:${reg}`, entry);
    }
    ognDdbCache = { expiresAt: now + 6 * 3600_000, data: map };
    return map;
  } catch {
    return ognDdbCache?.data ?? new Map();
  }
}

const transitousAgencyCache = new Map<string, CacheEntry<string>>();

function prettifyBusAgency(raw: string, tripId: string, routeShort: string): string {
  const hay = `${raw} ${tripId} ${routeShort}`;
  if (/flix/i.test(hay)) return 'FlixBus';
  if (/murska\s*sobota|\bapms\b|\bap\s*ms\b/i.test(hay)) return 'AP Murska Sobota';
  if (/arriva/i.test(hay)) return 'Arriva';
  if (/nomago/i.test(hay)) return 'Nomago';
  if (/marprom/i.test(hay)) return 'Marprom';
  if (/\blpp\b|ljubljanski potni/i.test(hay)) return 'LPP Ljubljana';
  if (/alpetour/i.test(hay)) return 'Alpetour';
  if (/integral/i.test(hay)) return 'Integral';
  if (/volan/i.test(hay)) return 'Volánbusz';
  const cleaned = raw
    .replace(/,?\s*d\.?d\.?\s*$/i, '')
    .replace(/,?\s*d\.?o\.?o\.?\s*$/i, '')
    .trim();
  if (cleaned) return cleaned;
  if (/_si-murska-sobota:/i.test(tripId)) return 'SObus MS';
  if (/_si-ptuj:/i.test(tripId)) return 'Ptuj mestni';
  if (/_si-/i.test(tripId)) return 'IJPP avtobus';
  return 'Avtobusni prevoz';
}

async function fetchTransitousAgency(tripId: string): Promise<string> {
  const now = Date.now();
  const cached = transitousAgencyCache.get(tripId);
  if (cached && cached.expiresAt > now) return cached.data;
  try {
    const detail = (await fetchJsonWithTimeout(
      `https://api.transitous.org/api/v1/trip?tripId=${encodeURIComponent(tripId)}`,
      2600,
      'SkyRailLive/1.0 (+https://skyrail.local; telemetry@skyrail.local)',
    )) as { legs?: Array<{ agencyName?: string }> };
    const agency = String(detail?.legs?.[0]?.agencyName || '').trim();
    if (agency) {
      transitousAgencyCache.set(tripId, { expiresAt: now + 6 * 3600_000, data: agency });
      if (transitousAgencyCache.size > 600) {
        const oldest = transitousAgencyCache.keys().next().value;
        if (oldest) transitousAgencyCache.delete(oldest);
      }
    }
    return agency;
  } catch {
    return '';
  }
}

/** Live Slovenian IJPP Buses (AP Murska Sobota, Arriva, Nomago...) & FlixBus Coaches via api.transitous.org (MOTIS v2) */
async function loadTransitousBuses(lat: number, lon: number, radiusKm: number): Promise<Array<Record<string, unknown>>> {
  const latDeg = Math.min(0.45, Math.max(0.16, radiusKm / 180));
  const lonDeg = Math.min(0.6, Math.max(0.22, radiusKm / (180 * Math.max(0.3, Math.cos((lat * Math.PI) / 180)))));
  const maxLat = (lat + latDeg).toFixed(2);
  const minLat = (lat - latDeg).toFixed(2);
  const maxLon = (lon + lonDeg).toFixed(2);
  const minLon = (lon - lonDeg).toFixed(2);
  const cacheKey = `${maxLat},${maxLon},${minLat},${minLon}`;

  const cached = transitousCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const now = Date.now();
  const startIso = encodeURIComponent(new Date(now - 5 * 60_000).toISOString());
  const endIso = encodeURIComponent(new Date(now + 25 * 60_000).toISOString());
  const url = `https://api.transitous.org/api/v1/map/trips?min=${maxLat},${maxLon}&max=${minLat},${minLon}&startTime=${startIso}&endTime=${endIso}&zoom=12`;

  try {
    const raw = (await fetchJsonWithTimeout(
      url,
      9000,
      'SkyRailLive/1.0 (+https://skyrail.local; telemetry@skyrail.local)',
    )) as Array<{
      trips?: Array<{ tripId?: string; routeShortName?: string }>;
      routeColor?: string;
      mode?: string;
      from?: { name?: string; lat?: number; lon?: number; stopId?: string };
      to?: { name?: string; lat?: number; lon?: number; stopId?: string };
      departure?: string;
      arrival?: string;
      scheduledDeparture?: string;
      scheduledArrival?: string;
      realTime?: boolean;
      distance?: number;
      polyline?: string;
    }>;

    if (!Array.isArray(raw)) return [];

    const results: Array<Record<string, unknown>> = [];
    const seen = new Set<string>();

    for (const seg of raw) {
      if (seg.mode !== 'BUS' && seg.mode !== 'COACH') continue;
      const trip = seg.trips?.[0];
      const tripId = String(trip?.tripId || '');
      const routeShort = String(trip?.routeShortName || '').trim();
      if (!tripId || !routeShort || seen.has(tripId)) continue;

      const depMs = seg.departure ? Date.parse(seg.departure) : NaN;
      const arrMs = seg.arrival ? Date.parse(seg.arrival) : NaN;
      if (!Number.isFinite(depMs) || !Number.isFinite(arrMs) || arrMs <= depMs) continue;

      // Only show trips currently active or departing within 15 min
      if (now > arrMs + 60_000 || depMs > now + 15 * 60_000) continue;

      const schedDepMs = seg.scheduledDeparture ? Date.parse(seg.scheduledDeparture) : depMs;
      const delayMin = Math.max(0, Math.round((depMs - schedDepMs) / 60_000));

      const rawPoly = typeof seg.polyline === 'string' && seg.polyline.length > 4 ? seg.polyline : '';
      let polyPts: Array<[number, number]> = [];
      if (rawPoly) {
        polyPts = decodePolyline(rawPoly, 1e6);
        if (
          polyPts.length < 2 ||
          Math.abs(polyPts[0][0]) > 90 ||
          (seg.from?.lat && Math.abs(polyPts[0][0] - seg.from.lat) > 2)
        ) {
          polyPts = decodePolyline(rawPoly, 1e5);
        }
      }

      const progress = Math.max(0, Math.min(1, (now - depMs) / (arrMs - depMs)));
      let bLat = Number(seg.from?.lat ?? NaN);
      let bLon = Number(seg.from?.lon ?? NaN);
      let headingDeg = 0;

      if (polyPts.length >= 2) {
        const idx = Math.min(polyPts.length - 2, Math.floor(progress * (polyPts.length - 1)));
        const frac = progress * (polyPts.length - 1) - idx;
        const a = polyPts[idx];
        const b = polyPts[idx + 1];
        bLat = a[0] + (b[0] - a[0]) * frac;
        bLon = a[1] + (b[1] - a[1]) * frac;
        headingDeg = Math.round(computeBearingDeg(a[0], a[1], b[0], b[1]));
      } else if (seg.from?.lat && seg.from?.lon && seg.to?.lat && seg.to?.lon) {
        bLat = seg.from.lat + (seg.to.lat - seg.from.lat) * progress;
        bLon = seg.from.lon + (seg.to.lon - seg.from.lon) * progress;
        headingDeg = Math.round(computeBearingDeg(seg.from.lat, seg.from.lon, seg.to.lat, seg.to.lon));
      }

      if (!Number.isFinite(bLat) || !Number.isFinite(bLon)) continue;
      if (haversineKm(lat, lon, bLat, bLon) > Math.max(85, radiusKm)) continue;

      const isFlix = /flix/i.test(routeShort) || /flix/i.test(tripId);
      const isVolan = /volan/i.test(tripId);
      const isCoach = isFlix || seg.mode === 'COACH';
      const distKm = Number(seg.distance || 0) > 0
        ? Number(seg.distance) / 1000
        : seg.from?.lat && seg.from?.lon && seg.to?.lat && seg.to?.lon
          ? haversineKm(seg.from.lat, seg.from.lon, seg.to.lat, seg.to.lon)
          : 5;
      const hours = Math.max(0.05, (arrMs - depMs) / 3_600_000);
      const speedKmh = Math.min(isCoach ? 100 : 85, Math.max(18, Math.round(distKm / hours)));

      // Downsample trail to <= 36 crisp points for map performance
      let trail: Array<[number, number]> | undefined;
      if (polyPts.length >= 2) {
        const step = Math.max(1, Math.floor(polyPts.length / 32));
        trail = [];
        for (let i = 0; i < polyPts.length; i += step) trail.push(polyPts[i]);
        const lastPt = polyPts[polyPts.length - 1];
        if (trail[trail.length - 1] !== lastPt) trail.push(lastPt);
      }

      seen.add(tripId);
      const uniqueTripHash = createHash('sha1').update(tripId).digest('hex').slice(0, 12);
      const cachedAgency = transitousAgencyCache.get(tripId)?.data ?? '';
      const isSi = /_si-/i.test(tripId);
      const initialOp = cachedAgency
        ? prettifyBusAgency(cachedAgency, tripId, routeShort)
        : isFlix
          ? 'FlixBus'
          : isVolan
            ? 'Volánbusz'
            : /_si-murska-sobota/i.test(tripId)
              ? 'SObus MS'
              : /_si-ptuj/i.test(tripId)
                ? 'Ptuj mestni'
                : isSi
                  ? 'IJPP avtobus'
                  : 'Avtobusni prevoz';

      results.push({
        id: `tr-${uniqueTripHash}`,
        _tripId: tripId,
        _isSi: isSi,
        _isFlix: isFlix,
        operator: initialOp,
        callsign: routeShort,
        unit: isFlix ? 'COACH' : isVolan ? 'HU-BUS' : 'IJPP',
        model: `${seg.from?.name || '—'} → ${seg.to?.name || '—'}`,
        mode: 'BUS',
        serviceType: isFlix ? 'FLIX' : 'BUS',
        station: String(seg.to?.name || seg.from?.name || ''),
        platform: seg.realTime ? 'RT GPS' : 'Vozni red',
        from: String(seg.from?.name || '—'),
        to: String(seg.to?.name || '—'),
        lat: bLat,
        lon: bLon,
        speedKmh,
        headingDeg,
        delayMin,
        simulated: false,
        sourceLabel: 'transitous.org',
        trail,
      });
    }

    // Prioritize Slovenian IJPP & FlixBus trips closest to observer (so neighboring feeds don't crowd out AP Murska Sobota / Arriva / Nomago)
    results.sort((a, b) => {
      const aPrio = a._isSi ? 0 : a._isFlix ? 1 : 2;
      const bPrio = b._isSi ? 0 : b._isFlix ? 1 : 2;
      if (aPrio !== bPrio) return aPrio - bPrio;
      const da = haversineKm(lat, lon, Number(a.lat), Number(a.lon));
      const db = haversineKm(lat, lon, Number(b.lat), Number(b.lon));
      return da - db;
    });
    const trimmed = results.slice(0, 36);

    // Enrich real Slovenian operator names via /api/v1/trip (cached 6h per tripId)
    const needAgency = trimmed
      .filter((r) => r._isSi && !transitousAgencyCache.has(String(r._tripId)))
      .slice(0, 14);
    if (needAgency.length > 0) {
      await Promise.all(
        needAgency.map(async (r) => {
          const tId = String(r._tripId);
          const ag = await fetchTransitousAgency(tId);
          if (ag) {
            r.operator = prettifyBusAgency(ag, tId, String(r.callsign || ''));
          }
        }),
      );
    }

    // Strip internal helper keys before caching & returning
    const clean = trimmed.map(({ _tripId, _isSi, _isFlix, ...rest }) => rest);

    transitousCache.set(cacheKey, { expiresAt: now + 20_000, data: clean });
    if (transitousCache.size > 12) {
      const oldest = transitousCache.keys().next().value;
      if (oldest) transitousCache.delete(oldest);
    }
    return clean;
  } catch {
    return transitousCache.get(cacheKey)?.data ?? [];
  }
}

async function fetchIssOrbitalStats(): Promise<{ altitudeKm: number; velocityKmh: number; footprintKm: number }> {
  const now = Date.now();
  if (celestrakCache && celestrakCache.expiresAt > now) {
    return celestrakCache.data;
  }
  try {
    const raw = await fetchJsonWithTimeout(
      'https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=JSON',
      4500,
    );
    const entry = Array.isArray(raw) ? (raw[0] as Record<string, unknown> | undefined) : undefined;
    const meanMotion = Number(entry?.MEAN_MOTION);
    if (Number.isFinite(meanMotion) && meanMotion > 10 && meanMotion < 20) {
      const periodSec = 86400 / meanMotion;
      const GM = 3.986004418e14;
      const earthRadiusM = 6_371_000;
      const semiMajorM = Math.cbrt((GM * periodSec * periodSec) / (4 * Math.PI * Math.PI));
      const altitudeKm = (semiMajorM - earthRadiusM) / 1000;
      const velocityKmh = Math.sqrt(GM / semiMajorM) * 3.6;
      const centralAngle = Math.acos(earthRadiusM / semiMajorM);
      const footprintKm = 2 * (earthRadiusM / 1000) * centralAngle;

      const stats = { altitudeKm, velocityKmh, footprintKm };
      celestrakCache = { expiresAt: now + 10 * 60_000, data: stats };
      return stats;
    }
  } catch {
    // Fall back to nominal LEO stats
  }
  return { altitudeKm: 418, velocityKmh: 27580, footprintKm: 4520 };
}

async function loadZamudilStations(): Promise<Array<{ stopName: string; slug: string; lat: number; lon: number }>> {
  const now = Date.now();
  if (zamudilStationsCache && zamudilStationsCache.expiresAt > now) {
    return zamudilStationsCache.data;
  }
  try {
    const raw = (await fetchJsonWithTimeout('https://api.zamudil.si/api/map/snapshot', 7000)) as {
      stations?: Array<{ stopName?: string; slug?: string; lat?: number; lon?: number }>;
    };
    const stations = (raw.stations || [])
      .filter((s) => Number.isFinite(Number(s.lat)) && Number.isFinite(Number(s.lon)) && s.stopName)
      .map((s) => ({
        stopName: String(s.stopName),
        slug: String(s.slug || ''),
        lat: Number(s.lat),
        lon: Number(s.lon),
      }));
    zamudilStationsCache = { expiresAt: now + 10 * 60_000, data: stations };
    return stations;
  } catch {
    return zamudilStationsCache?.data ?? [];
  }
}

async function loadFireAppState(): Promise<FireAppParsedState> {
  const now = Date.now();
  if (fireStateCache && fireStateCache.expiresAt > now) {
    return fireStateCache.data;
  }

  const raw = (await fetchJsonWithTimeout(
    'https://testfireapplive-production.up.railway.app/api/state',
    8500,
  )) as {
    stats?: Record<string, number>;
    departments?: Array<{
      did?: string;
      name?: string;
      mk?: Array<{ id?: string; title?: string; lat?: number; lon?: number; speed?: number | null; te?: number; tt?: string }>;
      tr?: Array<{ id?: string; pts?: Array<[number, number]>; points?: Array<[number, number]> }>;
      st?: Array<{ lat?: number; lon?: number; title?: string }>;
      iv?: Array<{
        id?: string;
        dept?: string;
        time?: string;
        te?: number;
        vrstaAlarma?: string;
        text?: string;
        naslov?: string;
        lat?: number;
        lon?: number;
      }>;
    }>;
  };

  const stations: FireStation[] = [];
  const stationLookup = new Map<string, FireStation>();
  const units: FireGpsUnit[] = [];
  const tracks: Array<{ id: string; dept: string; points: Array<[number, number]> }> = [];
  const interventions: FireIntervention[] = [];

  for (const dep of raw.departments || []) {
    const deptName = String(dep.name || '').trim();
    const firstSt = dep.st?.[0];
    if (firstSt && Number.isFinite(Number(firstSt.lat)) && Number.isFinite(Number(firstSt.lon))) {
      const station: FireStation = {
        did: String(dep.did || ''),
        name: deptName || String(firstSt.title || ''),
        lat: Number(firstSt.lat),
        lon: Number(firstSt.lon),
      };
      stations.push(station);
      stationLookup.set(normalizeKey(station.name), station);
      // Also store stripped alias without "PGD " / "GARS " / "GRC "
      const stripped = normalizeKey(station.name.replace(/^(pgd|gars|grc|gb|gz|pge|aed|cz|grs)\s+/i, ''));
      if (stripped && !stationLookup.has(stripped)) {
        stationLookup.set(stripped, station);
      }
    }

    for (const mk of dep.mk || []) {
      const lat = Number(mk.lat);
      const lon = Number(mk.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      const rawId = String(mk.id || `${dep.did}-${mk.title || ''}`);
      const isVehicle = rawId.startsWith('v') || mk.speed !== null && mk.speed !== undefined;
      units.push({
        id: rawId,
        dept: deptName,
        title: String(mk.title || (isVehicle ? 'Gasilsko vozilo' : 'Gasilec GPS')).trim(),
        kind: isVehicle ? 'VEHICLE' : 'USER',
        lat,
        lon,
        speedKmh: mk.speed !== null && mk.speed !== undefined && Number.isFinite(Number(mk.speed))
          ? Math.round(Number(mk.speed))
          : null,
        updatedAt: Number(mk.te || 0) * 1000,
        timeText: String(mk.tt || ''),
      });
    }

    for (const tr of dep.tr || []) {
      const rawPts = Array.isArray(tr.pts) ? tr.pts : Array.isArray(tr.points) ? tr.points : [];
      if (rawPts.length >= 2) {
        tracks.push({
          id: String(tr.id || `${dep.did}-tr`),
          dept: deptName,
          points: rawPts.filter((p) => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1])),
        });
      }
    }

    for (const iv of dep.iv || []) {
      const lat = Number(iv.lat);
      const lon = Number(iv.lon);
      interventions.push({
        id: `fa-${String(iv.id || `${dep.did}-${iv.te || ''}`)}`,
        source: 'fireapp',
        dept: String(iv.dept || deptName).trim(),
        group: 'FireApp v živo',
        alarmType: String(iv.vrstaAlarma || 'Intervencija').trim(),
        text: String(iv.text || '').trim(),
        address: String(iv.naslov || '').trim(),
        color: '#ef4444',
        timestampMs: Number(iv.te || 0) * 1000,
        lat: Number.isFinite(lat) ? lat : null,
        lon: Number.isFinite(lon) ? lon : null,
      });
    }
  }

  const parsed: FireAppParsedState = {
    fetchedAt: now,
    stats: {
      departments: Number(raw.stats?.departments || stations.length),
      updated: Number(raw.stats?.updated || 0),
      units: units.length,
      tracks: tracks.length,
      activeDepts: Number(raw.stats?.active_depts || 0),
      interventions: interventions.length,
    },
    stations,
    stationLookup,
    units,
    tracks,
    interventions,
  };

  fireStateCache = { expiresAt: now + 10_000, data: parsed };
  return parsed;
}

async function loadPnetMessages(): Promise<Array<Record<string, unknown>>> {
  const now = Date.now();
  if (pnetCache && pnetCache.expiresAt > now) {
    return pnetCache.data;
  }
  const raw = (await fetchJsonWithTimeout(
    'https://pnet-production.up.railway.app/api/messages?limit=35',
    6500,
  )) as { data?: Array<Record<string, unknown>> };
  const list = Array.isArray(raw?.data) ? raw.data : [];
  pnetCache = { expiresAt: now + 12_000, data: list };
  return list;
}

async function fetchOgnMarkers(lat: number, lon: number, radiusKm: number): Promise<OgnParsedRecord[]> {
  const latDeg = Math.min(3.5, Math.max(0.6, radiusKm / 111));
  const lonDeg = Math.min(4.8, Math.max(0.8, radiusKm / (111 * Math.max(0.25, Math.cos((lat * Math.PI) / 180)))));
  const b = Math.min(90, lat + latDeg).toFixed(2);
  const c = Math.max(-90, lat - latDeg).toFixed(2);
  const d = Math.min(180, lon + lonDeg).toFixed(2);
  const e = Math.max(-180, lon - lonDeg).toFixed(2);
  const cacheKey = `${b},${c},${d},${e}`;

  const cached = ognCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const url = `http://live.glidernet.org/lxml.php?a=0&b=${b}&c=${c}&d=${d}&e=${e}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/xml,text/xml',
        'User-Agent': 'SKYRAIL-LIVE/1.0 (+https://skyrail.local)',
      },
    });
    if (!res.ok) throw new Error(`OGN HTTP ${res.status}`);
    const xml = await res.text();
    const records: OgnParsedRecord[] = [];
    const markerRe = /<m\s+a="([^"]{10,240})"/g;
    let match: RegExpExecArray | null;
    while ((match = markerRe.exec(xml)) !== null) {
      const parts = match[1].split(',');
      if (parts.length < 14) continue;
      const mLat = Number(parts[0]);
      const mLon = Number(parts[1]);
      if (!Number.isFinite(mLat) || !Number.isFinite(mLon)) continue;
      const altM = Number(parts[4]);
      const ageSec = Number(parts[6]);
      if (Number.isFinite(ageSec) && ageSec > 900) continue; // ignore stale >15m
      const icaoRaw = (parts[12] || '').trim().toUpperCase();
      records.push({
        lat: mLat,
        lon: mLon,
        cn: (parts[2] || '').trim().toUpperCase(),
        reg: (parts[3] || '').trim().toUpperCase(),
        altM: Number.isFinite(altM) ? altM : 0,
        utcTime: (parts[5] || '').trim(),
        ageSec: Number.isFinite(ageSec) ? ageSec : 0,
        trackDeg: Number.isFinite(Number(parts[7])) ? Number(parts[7]) : 0,
        speedKmh: Number.isFinite(Number(parts[8])) ? Number(parts[8]) : 0,
        varioMs: Number.isFinite(Number(parts[9])) ? Number(parts[9]) : 0,
        ognType: Number.isFinite(Number(parts[10])) ? Number(parts[10]) : 0,
        receiver: (parts[11] || '').trim(),
        icaoHex: icaoRaw && icaoRaw !== '0' ? icaoRaw.toLowerCase() : '',
        flarmId: (parts[13] || '').trim().toLowerCase(),
      });
      if (records.length >= 160) break;
    }

    ognCache.set(cacheKey, { expiresAt: Date.now() + 10_000, data: records });
    if (ognCache.size > 24) {
      const oldest = ognCache.keys().next().value;
      if (oldest) ognCache.delete(oldest);
    }
    return records;
  } finally {
    clearTimeout(timer);
  }
}

function getOgnTypeDescription(ognType: number): string {
  switch (ognType) {
    case 1: return 'Jadralno letalo (GLIDER)';
    case 2: return 'Vlečno letalo (TOW)';
    case 3: return 'Helikopter (OGN)';
    case 4: return 'Padalo (OGN)';
    case 5: return 'Padalsko letalo (DROP)';
    case 6: return 'Zmaj (HANG GLIDER)';
    case 7: return 'Jadralno padalo (PARAGLIDER)';
    case 8: return 'Športno letalo (OGN)';
    case 9: return 'Reaktivno letalo (OGN)';
    case 10: return 'NLP / Neznano (OGN)';
    case 11: return 'Balon (OGN)';
    case 12: return 'Zračna ladja (OGN)';
    case 13: return 'Brezpilotni zrakoplov (UAV)';
    default: return 'FLARM / OGN zrakoplov';
  }
}

function sanitizeAircraftRecord(raw: unknown, sourceName: string): FusedAircraftRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const ac = raw as Record<string, unknown>;
  const lat = Number(ac.lat);
  const lon = Number(ac.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;

  const mlatFields = Array.isArray(ac.mlat)
    ? ac.mlat.filter((x): x is string => typeof x === 'string')
    : [];
  const isMlat = ac.type === 'mlat' || mlatFields.length > 0;
  const receivers = typeof ac.r_dst === 'string' && ac.r_dst ? [ac.r_dst] : [];

  return {
    hex: typeof ac.hex === 'string' ? ac.hex.trim().toLowerCase() : '',
    flight: typeof ac.flight === 'string' ? ac.flight.trim() : '',
    r: typeof ac.r === 'string' ? ac.r.trim() : '',
    t: typeof ac.t === 'string' ? ac.t.trim() : '',
    desc: typeof ac.desc === 'string' ? ac.desc.trim() : '',
    ownOp: typeof ac.ownOp === 'string' ? ac.ownOp.trim() : '',
    lat,
    lon,
    alt_baro: ac.alt_baro === 'ground' ? 'ground' : (typeof ac.alt_baro === 'number' ? ac.alt_baro : null),
    alt_geom: typeof ac.alt_geom === 'number' ? ac.alt_geom : null,
    gs: typeof ac.gs === 'number' ? ac.gs : null,
    track: typeof ac.track === 'number' ? ac.track : null,
    baro_rate: typeof ac.baro_rate === 'number' ? ac.baro_rate : (typeof ac.geom_rate === 'number' ? ac.geom_rate : null),
    squawk: typeof ac.squawk === 'string' ? ac.squawk.trim() : '',
    category: typeof ac.category === 'string' ? ac.category.trim() : '',
    dbFlags: typeof ac.dbFlags === 'number' ? ac.dbFlags : 0,
    seen: typeof ac.seen === 'number' ? ac.seen : null,
    rssi: typeof ac.rssi === 'number' ? ac.rssi : null,
    mlat: isMlat,
    mlatFields,
    sources: [sourceName],
    receivers,
    sourceCount: 1,
    fusionMode: isMlat ? 'MLAT' : 'ADSB',
    confidence: isMlat ? 78 : 88,
  };
}

function finalizeFusion(rec: FusedAircraftRecord): FusedAircraftRecord {
  const uniqueSources = [...new Set(rec.sources)];
  const uniqueReceivers = [...new Set(rec.receivers.filter(Boolean))];
  rec.sources = uniqueSources;
  rec.receivers = uniqueReceivers;
  rec.sourceCount = uniqueSources.length;

  if (rec.mlat) {
    rec.fusionMode = 'MLAT';
    rec.confidence = Math.min(99, 76 + uniqueSources.length * 9 + Math.min(6, uniqueReceivers.length * 2));
  } else if (uniqueSources.length >= 2) {
    rec.fusionMode = 'HYBRID';
    rec.confidence = Math.min(99, 86 + uniqueSources.length * 4 + Math.min(5, uniqueReceivers.length * 2));
  } else if (uniqueSources[0] === 'OGN/FLARM') {
    rec.fusionMode = 'FLARM';
    rec.confidence = uniqueReceivers.length > 1 ? 89 : 82;
  } else {
    rec.fusionMode = 'ADSB';
    rec.confidence = 88;
  }
  return rec;
}

function mergeAircraftInto(target: FusedAircraftRecord, incoming: FusedAircraftRecord) {
  // Prefer richer metadata
  if (!target.flight && incoming.flight) target.flight = incoming.flight;
  if (!target.r && incoming.r) target.r = incoming.r;
  if (!target.t && incoming.t) target.t = incoming.t;
  if ((!target.desc || target.desc.length < incoming.desc.length) && incoming.desc) target.desc = incoming.desc;
  if (!target.ownOp && incoming.ownOp) target.ownOp = incoming.ownOp;
  if (!target.squawk && incoming.squawk) target.squawk = incoming.squawk;
  if (!target.category && incoming.category) target.category = incoming.category;
  target.dbFlags = target.dbFlags | incoming.dbFlags;
  if (target.alt_baro === null && incoming.alt_baro !== null) target.alt_baro = incoming.alt_baro;
  if (target.alt_geom === null && incoming.alt_geom !== null) target.alt_geom = incoming.alt_geom;
  if (target.gs === null && incoming.gs !== null) target.gs = incoming.gs;
  if (target.track === null && incoming.track !== null) target.track = incoming.track;
  if (target.baro_rate === null && incoming.baro_rate !== null) target.baro_rate = incoming.baro_rate;
  if (incoming.varioMs !== undefined && incoming.varioMs !== null) target.varioMs = incoming.varioMs;
  if (incoming.isGlider) target.isGlider = true;
  if (incoming.mlat) {
    target.mlat = true;
    target.mlatFields = [...new Set([...(target.mlatFields || []), ...(incoming.mlatFields || [])])];
  }

  // Weighted TDOA/hybrid position smoothing when distance is tight (< 4 km)
  const distKm = haversineKm(target.lat, target.lon, incoming.lat, incoming.lon);
  if (distKm < 4.0) {
    const wTarget = target.sourceCount;
    const wIn = incoming.seen !== null && incoming.seen > 15 ? 0.4 : 1.0;
    target.lat = (target.lat * wTarget + incoming.lat * wIn) / (wTarget + wIn);
    target.lon = (target.lon * wTarget + incoming.lon * wIn) / (wTarget + wIn);
  }
  target.sources.push(...incoming.sources);
  target.receivers.push(...incoming.receivers);
}

function fuseHybridAircraft(
  adsbFiList: FusedAircraftRecord[],
  adsbLolList: FusedAircraftRecord[],
  ognList: OgnParsedRecord[],
  observerLat: number,
  observerLon: number,
  radiusKm: number,
): FusedAircraftRecord[] {
  const byHex = new Map<string, FusedAircraftRecord>();
  const fused: FusedAircraftRecord[] = [];

  const registerRecord = (rec: FusedAircraftRecord) => {
    if (rec.hex && byHex.has(rec.hex)) {
      mergeAircraftInto(byHex.get(rec.hex)!, rec);
      return;
    }
    // Try registration match
    const normReg = rec.r.replace(/[^A-Z0-9]/gi, '').toUpperCase();
    if (normReg.length >= 4) {
      const regMatch = fused.find(
        (existing) => existing.r.replace(/[^A-Z0-9]/gi, '').toUpperCase() === normReg,
      );
      if (regMatch) {
        mergeAircraftInto(regMatch, rec);
        return;
      }
    }
    fused.push(rec);
    if (rec.hex) byHex.set(rec.hex, rec);
  };

  for (const r of adsbFiList) registerRecord(r);
  for (const r of adsbLolList) registerRecord(r);

  // Correlate OGN / FLARM targets (gliders, towplanes, helis, and cross-matched airliners)
  for (const o of ognList) {
    const dist = haversineKm(observerLat, observerLon, o.lat, o.lon);
    if (dist > radiusKm * 1.15) continue;

    // 1. Direct ICAO hex match
    if (o.icaoHex && byHex.has(o.icaoHex)) {
      const existing = byHex.get(o.icaoHex)!;
      existing.sources.push('OGN/FLARM');
      if (o.receiver) existing.receivers.push(o.receiver);
      if (o.varioMs) existing.varioMs = o.varioMs;
      if (o.ognType === 1 || o.ognType === 6 || o.ognType === 7) existing.isGlider = true;
      continue;
    }

    // 2. Spatial + altitude correlation (pseudo-MLAT cross-feed match)
    const oAltFt = o.altM / 0.3048;
    const spatialMatch = fused.find((ex) => {
      if (ex.sources.includes('OGN/FLARM')) return false;
      const d = haversineKm(ex.lat, ex.lon, o.lat, o.lon);
      if (d > 1.8) return false;
      const exAlt = typeof ex.alt_baro === 'number' ? ex.alt_baro : ex.alt_geom;
      if (exAlt !== null && Math.abs(exAlt - oAltFt) > 1200) return false;
      return true;
    });

    if (spatialMatch) {
      spatialMatch.sources.push('OGN/FLARM');
      if (o.receiver) spatialMatch.receivers.push(o.receiver);
      if (o.varioMs) spatialMatch.varioMs = o.varioMs;
      if (o.ognType === 1 || o.ognType === 6 || o.ognType === 7) spatialMatch.isGlider = true;
      continue;
    }

    // 3. Unique OGN / FLARM aircraft (keep gliders, towplanes, helis, balloons, and named traffic)
    const isGliderLike = o.ognType === 1 || o.ognType === 6 || o.ognType === 7 || o.ognType === 11;
    const hasIdentity = !o.cn.startsWith('_') || Boolean(o.icaoHex);
    if (!isGliderLike && !hasIdentity && o.altM > 8000) {
      // Skip anonymous ultra-high duplicate FLARM relays when already covered by ADS-B
      continue;
    }

    const ognRec: FusedAircraftRecord = {
      hex: o.icaoHex || `ogn-${o.flarmId}`,
      flight: o.cn.startsWith('_') ? '' : o.cn,
      r: o.reg || o.flarmId.toUpperCase(),
      t: isGliderLike ? 'GLID' : o.ognType === 3 ? 'EC35' : '',
      desc: getOgnTypeDescription(o.ognType),
      ownOp: o.receiver ? `OGN sprejemnik ${o.receiver}` : 'Open Glider Network',
      lat: o.lat,
      lon: o.lon,
      alt_baro: Math.round(oAltFt),
      alt_geom: Math.round(oAltFt),
      gs: Math.round(o.speedKmh / 1.852),
      track: o.trackDeg,
      baro_rate: Math.round(o.varioMs * 196.85),
      squawk: '',
      category: o.ognType === 3 ? 'A7' : isGliderLike ? 'B1' : '',
      dbFlags: 0,
      seen: o.ageSec,
      rssi: null,
      isGlider: isGliderLike,
      ognType: o.ognType,
      varioMs: o.varioMs,
      mlat: false,
      mlatFields: [],
      sources: ['OGN/FLARM'],
      receivers: o.receiver ? [o.receiver] : [],
      sourceCount: 1,
      fusionMode: 'FLARM',
      confidence: 84,
    };
    fused.push(ognRec);
  }

  return fused.map(finalizeFusion);
}

function parseCoordinateParams(req: Request): { lat: number; lon: number; radiusKm: number } | null {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  const radiusKmRaw = Number(req.query.radiusKm ?? 80);

  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return null;
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) return null;
  if (!Number.isFinite(radiusKmRaw)) return null;

  const radiusKm = Math.min(450, Math.max(10, Math.round(radiusKmRaw)));
  return { lat, lon, radiusKm };
}

function interpolateZamudilTrain(train: Record<string, unknown>, nowMs: number) {
  const prev = train.prev as { stopName?: string; lat?: number; lon?: number; ts?: string } | undefined;
  const next = train.next as { stopName?: string; lat?: number; lon?: number; ts?: string } | undefined;
  const origin = train.origin as { stopName?: string; lat?: number; lon?: number } | undefined;
  const destination = train.destination as { stopName?: string; lat?: number; lon?: number } | undefined;
  const shape = Array.isArray(train.shapeSegment) ? (train.shapeSegment as Array<[number, number]>) : [];

  const prevTs = prev?.ts ? Date.parse(prev.ts) : NaN;
  const nextTs = next?.ts ? Date.parse(next.ts) : NaN;
  const delaySec = Number(train.delaySec || 0);
  const adjustedNow = nowMs - delaySec * 1000;

  let progress = 0.5;
  if (Number.isFinite(prevTs) && Number.isFinite(nextTs) && nextTs > prevTs) {
    progress = Math.max(0.05, Math.min(0.95, (adjustedNow - prevTs) / (nextTs - prevTs)));
  }

  let lat = Number(prev?.lat ?? next?.lat ?? NaN);
  let lon = Number(prev?.lon ?? next?.lon ?? NaN);
  let headingDeg = 0;

  if (shape.length >= 2) {
    const segCount = shape.length - 1;
    const scaled = progress * segCount;
    const idx = Math.min(segCount - 1, Math.floor(scaled));
    const t = scaled - idx;
    const a = shape[idx]; // [lon, lat]
    const b = shape[idx + 1];
    lon = a[0] + (b[0] - a[0]) * t;
    lat = a[1] + (b[1] - a[1]) * t;
    headingDeg = Math.round(computeBearingDeg(a[1], a[0], b[1], b[0]));
  } else if (
    Number.isFinite(prev?.lat) &&
    Number.isFinite(prev?.lon) &&
    Number.isFinite(next?.lat) &&
    Number.isFinite(next?.lon)
  ) {
    lat = Number(prev!.lat) + (Number(next!.lat) - Number(prev!.lat)) * progress;
    lon = Number(prev!.lon) + (Number(next!.lon) - Number(prev!.lon)) * progress;
    headingDeg = Math.round(computeBearingDeg(Number(prev!.lat), Number(prev!.lon), Number(next!.lat), Number(next!.lon)));
  }

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;

  // Estimate speed (km/h) from segment distance / scheduled duration when available
  let speedKmh = 0;
  if (
    Number.isFinite(prev?.lat) &&
    Number.isFinite(prev?.lon) &&
    Number.isFinite(next?.lat) &&
    Number.isFinite(next?.lon) &&
    Number.isFinite(prevTs) &&
    Number.isFinite(nextTs) &&
    nextTs > prevTs
  ) {
    const segKm = haversineKm(Number(prev!.lat), Number(prev!.lon), Number(next!.lat), Number(next!.lon));
    const segHours = (nextTs - prevTs) / 3_600_000;
    if (segHours > 0) {
      speedKmh = Math.min(160, Math.max(15, Math.round(segKm / segHours)));
    }
  }

  const label = String(train.trainLabel || `Vlak ${train.trainNumber || ''}`).trim();
  const typePrefix = label.split(/\s+/)[0] || 'VLAK';

  return {
    id: `zmd-${String(train.tripInstanceId || train.trainNumber || label)}`,
    operator: `SŽ · ${label}`,
    callsign: label,
    unit: `SŽ · #${String(train.trainNumber || '')}`,
    model: `${prev?.stopName || '—'} → ${next?.stopName || '—'}`,
    mode: 'TRAIN' as const,
    serviceType: typePrefix,
    station: String(next?.stopName || prev?.stopName || ''),
    platform: train.hasRt ? 'RT signal' : 'Vozni red',
    from: String(origin?.stopName || prev?.stopName || '—'),
    to: String(destination?.stopName || next?.stopName || '—'),
    lat,
    lon,
    speedKmh,
    headingDeg,
    delayMin: Math.max(0, Math.round(delaySec / 60)),
    simulated: false,
    sourceLabel: 'zamudil.si',
    hasRt: Boolean(train.hasRt),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  // 1. Hybrid MLAT Radar: fuses adsb.fi + adsb.lol + Open Glider Network (OGN/FLARM)
  app.get('/api/aircraft', async (req: Request, res: Response) => {
    const params = parseCoordinateParams(req);
    if (!params) {
      res.status(400).json({ error: 'Neveljavne koordinate ali radij.' });
      return;
    }

    const radiusNm = Math.min(250, Math.max(5, Math.round(params.radiusKm / 1.852)));
    const latFixed = params.lat.toFixed(3);
    const lonFixed = params.lon.toFixed(3);
    const cacheKey = `${latFixed},${lonFixed},${radiusNm}`;

    const cached = aircraftCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json(cached.data);
      return;
    }

    const [fiRes, lolRes, ognRes, ddbRes] = await Promise.allSettled([
      fetchJsonWithTimeout(
        `https://opendata.adsb.fi/api/v2/lat/${encodeURIComponent(latFixed)}/lon/${encodeURIComponent(lonFixed)}/dist/${radiusNm}`,
        6500,
      ) as Promise<Record<string, unknown>>,
      fetchJsonWithTimeout(
        `https://api.adsb.lol/v2/point/${encodeURIComponent(latFixed)}/${encodeURIComponent(lonFixed)}/${radiusNm}`,
        6500,
      ) as Promise<Record<string, unknown>>,
      fetchOgnMarkers(params.lat, params.lon, params.radiusKm),
      loadOgnDdb(),
    ]);

    const fiList: FusedAircraftRecord[] =
      fiRes.status === 'fulfilled' && Array.isArray(fiRes.value?.aircraft)
        ? fiRes.value.aircraft
            .map((r) => sanitizeAircraftRecord(r, 'adsb.fi'))
            .filter((item): item is FusedAircraftRecord => item !== null)
        : [];

    const lolList: FusedAircraftRecord[] =
      lolRes.status === 'fulfilled' && Array.isArray(lolRes.value?.ac)
        ? lolRes.value.ac
            .map((r) => sanitizeAircraftRecord(r, 'adsb.lol'))
            .filter((item): item is FusedAircraftRecord => item !== null)
        : [];

    const ognList: OgnParsedRecord[] = ognRes.status === 'fulfilled' ? ognRes.value : [];
    const ognDdb = ddbRes.status === 'fulfilled' ? ddbRes.value : new Map();

    if (fiRes.status === 'rejected' && lolRes.status === 'rejected' && ognRes.status === 'rejected') {
      res.status(502).json({
        source: 'unavailable',
        fetchedAt: Date.now(),
        count: 0,
        ac: [],
        error: 'Zunanji ADS-B in OGN viri trenutno niso dosegljivi.',
      });
      return;
    }

    const fusedAll = fuseHybridAircraft(fiList, lolList, ognList, params.lat, params.lon, params.radiusKm)
      .map((ac) => {
        // Cross-enrich with official OGN Flarm Device Database (identifies gliders even if live.glidernet is down!)
        const normReg = ac.r.replace(/[^A-Z0-9]/gi, '').toUpperCase();
        const ddbHit = (ac.hex && ognDdb.get(ac.hex)) || (normReg ? ognDdb.get(`reg:${normReg}`) : undefined);
        if (ddbHit) {
          if (!ac.desc) ac.desc = ddbHit.model;
          if (/glid|duo|discus|ls[0-9]|dg-?\d|ask|asw|as\s*33|vent|lak|js[0-9]|arcus|ash|nimbus|pik|szd|blanik|twin\s*astir|astir/i.test(ddbHit.model)) {
            ac.isGlider = true;
            ac.t = ac.t || 'GLID';
            if (!ac.sources.includes('OGN-DDB')) ac.sources.push('OGN-DDB');
            ac.sourceCount = ac.sources.length;
            ac.fusionMode = 'FLARM';
          }
        }
        return ac;
      })
      .sort((a, b) => haversineKm(params.lat, params.lon, a.lat, a.lon) - haversineKm(params.lat, params.lon, b.lat, b.lon))
      .slice(0, 260);

    const activeSources: string[] = [];
    if (fiRes.status === 'fulfilled') activeSources.push('adsb.fi');
    if (lolRes.status === 'fulfilled') activeSources.push('adsb.lol');
    if (ognRes.status === 'fulfilled') activeSources.push('OGN');
    else if (ddbRes.status === 'fulfilled' && ognDdb.size > 0) activeSources.push('OGN-DDB');

    const mlatCount = fusedAll.filter((a) => a.fusionMode === 'MLAT').length;
    const hybridCount = fusedAll.filter((a) => a.fusionMode === 'HYBRID').length;
    const ognCount = fusedAll.filter((a) => a.sources.includes('OGN/FLARM') || a.sources.includes('OGN-DDB')).length;

    const payload = {
      source: activeSources.length > 1 ? `MLAT Hibrid (${activeSources.join(' + ')})` : activeSources[0] || 'adsb.fi',
      activeSources,
      fetchedAt: Date.now(),
      radiusNm,
      count: fusedAll.length,
      mlatCount,
      hybridCount,
      ognCount,
      ognOk: ognRes.status === 'fulfilled' || (ddbRes.status === 'fulfilled' && ognDdb.size > 0),
      ac: fusedAll,
    };

    aircraftCache.set(cacheKey, { expiresAt: Date.now() + 8000, data: payload });
    if (aircraftCache.size > 40) {
      const oldestKey = aircraftCache.keys().next().value;
      if (oldestKey) aircraftCache.delete(oldestKey);
    }
    res.json(payload);
  });

  // 1b. Dedicated Open Glider Network (OGN / FLARM) endpoint
  app.get('/api/gliders', async (req: Request, res: Response) => {
    const params = parseCoordinateParams(req);
    const lat = params?.lat ?? 46.6625;
    const lon = params?.lon ?? 16.1664;
    const radiusKm = params?.radiusKm ?? 120;
    try {
      const markers = await fetchOgnMarkers(lat, lon, radiusKm);
      res.json({
        source: 'live.glidernet.org',
        fetchedAt: Date.now(),
        count: markers.length,
        markers,
      });
    } catch {
      res.status(502).json({
        source: 'unavailable',
        fetchedAt: Date.now(),
        count: 0,
        markers: [],
        error: 'Open Glider Network trenutno ni dosegljiv.',
      });
    }
  });

  // 2. Live ISS: open-notify.org + celestrak.org Keplerian stats
  app.get('/api/iss', async (_req: Request, res: Response) => {
    const now = Date.now();
    if (issCache && issCache.expiresAt > now) {
      res.json(issCache.data);
      return;
    }

    try {
      const [posJson, stats] = await Promise.all([
        fetchJsonWithTimeout('http://api.open-notify.org/iss-now.json', 4500) as Promise<{
          iss_position?: { latitude?: string; longitude?: string };
        }>,
        fetchIssOrbitalStats(),
      ]);

      const latitude = Number(posJson?.iss_position?.latitude);
      const longitude = Number(posJson?.iss_position?.longitude);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        throw new Error('Malformed open-notify payload');
      }

      const utcDate = new Date(now);
      const utcHours = utcDate.getUTCHours() + utcDate.getUTCMinutes() / 60;
      const sunLon = ((12 - utcHours) * 15 + 540) % 360 - 180;
      const lonDiff = Math.abs(((longitude - sunLon + 540) % 360) - 180);
      const visibility = lonDiff < 95 ? 'daylight' : lonDiff > 115 ? 'eclipsed' : 'twilight';

      const issPayload = {
        source: 'open-notify.org',
        fetchedAt: now,
        latitude,
        longitude,
        altitude: stats.altitudeKm,
        velocity: stats.velocityKmh,
        visibility,
        footprint: stats.footprintKm,
      };

      issCache = { expiresAt: now + 5000, data: issPayload };
      const last = issHistory[issHistory.length - 1];
      if (!last || Math.abs(now - last.timestamp * 1000) > 10_000) {
        issHistory.push({ lat: latitude, lon: longitude, timestamp: Math.floor(now / 1000) });
        if (issHistory.length > 60) issHistory.shift();
      }
      res.json(issPayload);
      return;
    } catch {
      res.status(502).json({ error: 'Podatki o ISS trenutno niso dosegljivi.' });
    }
  });

  app.get('/api/iss/track', async (_req: Request, res: Response) => {
    const now = Date.now();
    if (issTrackCache && issTrackCache.expiresAt > now) {
      res.json(issTrackCache.data);
      return;
    }
    res.json({ source: 'observed', fetchedAt: now, points: issHistory });
  });

  // 3. REAL LIVE Slovenian Trains (zamudil.si) + IJPP Buses & FlixBus Coaches (api.transitous.org)
  app.get('/api/ijpp', async (req: Request, res: Response) => {
    const params = parseCoordinateParams(req);
    const lat = params?.lat ?? 46.6625;
    const lon = params?.lon ?? 16.1664;
    const radiusKm = params?.radiusKm ?? 80;

    const configuredUrl = process.env.IJPP_FEED_URL?.trim();
    if (configuredUrl) {
      try {
        const safeUrl = await assertSafeHttpsUrl(configuredUrl);
        const raw = await fetchJsonWithTimeout(safeUrl.toString(), 6000);
        const vehicles = normalizeExternalIjpp(raw, safeUrl.hostname);
        if (vehicles.length > 0) {
          res.json({ source: safeUrl.hostname, simulated: false, fetchedAt: Date.now(), vehicles });
          return;
        }
      } catch {
        // Continue to real zamudil.si + transitous.org feeds
      }
    }

    const now = Date.now();
    const [zmdRes, busRes] = await Promise.allSettled([
      zamudilLiveCache && zamudilLiveCache.expiresAt > now
        ? Promise.resolve(zamudilLiveCache.data as { vehicles?: Array<Record<string, unknown>> })
        : fetchJsonWithTimeout('https://api.zamudil.si/api/map/live', 7500).then((raw) => {
            const parsed = raw as { trains?: Array<Record<string, unknown>> };
            const trainList = (parsed.trains || [])
              .map((t) => interpolateZamudilTrain(t, now))
              .filter((v): v is NonNullable<typeof v> => v !== null);
            const data = { source: 'zamudil.si', vehicles: trainList };
            zamudilLiveCache = { expiresAt: now + 8000, data };
            return data;
          }),
      loadTransitousBuses(lat, lon, radiusKm),
    ]);

    const trains = zmdRes.status === 'fulfilled' && Array.isArray(zmdRes.value?.vehicles) ? zmdRes.value.vehicles : [];
    const buses = busRes.status === 'fulfilled' ? busRes.value : [];
    const combined = [...trains, ...buses];

    if (!combined.length && zmdRes.status === 'rejected' && busRes.status === 'rejected') {
      res.status(502).json({
        source: 'unavailable',
        simulated: false,
        fetchedAt: now,
        vehicles: [],
        error: 'Živi podatki vlakov in avtobusov trenutno niso dosegljivi.',
      });
      return;
    }

    const activeLabels: string[] = [];
    if (trains.length) activeLabels.push('zamudil.si');
    if (buses.length) activeLabels.push('transitous.org');

    res.json({
      source: activeLabels.join(' + ') || 'zamudil.si',
      simulated: false,
      fetchedAt: now,
      count: combined.length,
      trainCount: trains.length,
      busCount: buses.length,
      vehicles: combined,
    });
  });

  // 4. REAL LIVE Interventions: PagerNet (pnet-production) + FireApp geocoded interventions (testfireapplive)
  app.get('/api/interventions', async (_req: Request, res: Response) => {
    const now = Date.now();
    const [fireStateRes, pnetRes] = await Promise.allSettled([loadFireAppState(), loadPnetMessages()]);

    const fireState = fireStateRes.status === 'fulfilled' ? fireStateRes.value : null;
    const pnetList = pnetRes.status === 'fulfilled' ? pnetRes.value : [];

    const combined: FireIntervention[] = [];
    if (fireState) {
      combined.push(...fireState.interventions);
    }

    for (const msg of pnetList) {
      const cap = (msg.capcode as Record<string, unknown> | undefined) || {};
      const grp = (cap.group as Record<string, unknown> | undefined) || {};
      const alias = String(cap.alias || 'ReCO / PGD').trim();
      const message = String(msg.message || '').trim();
      const dateStr = String(msg.dateCreated || '');
      const timestampMs = dateStr ? Date.parse(dateStr) : now;

      let lat: number | null = null;
      let lon: number | null = null;

      if (fireState) {
        const keyFull = normalizeKey(alias);
        const keyStripped = normalizeKey(alias.replace(/^(pgd|gars|grc|gb|gz|pge|aed|cz|grs)\s+/i, ''));
        const matched =
          fireState.stationLookup.get(keyFull) ||
          fireState.stationLookup.get(keyStripped);
        if (matched) {
          lat = matched.lat;
          lon = matched.lon;
        }
      }

      combined.push({
        id: `pn-${String(msg.id || `${alias}-${timestampMs}`)}`,
        source: 'pagernet',
        dept: alias,
        group: String(grp.name || 'Gasilci'),
        alarmType: 'Poziv ReCO',
        text: message,
        address: alias,
        color: typeof grp.color === 'string' && /^#[0-9a-f]{3,8}$/i.test(grp.color) ? grp.color : '#f44336',
        timestampMs: Number.isFinite(timestampMs) ? timestampMs : now,
        lat,
        lon,
      });
    }

    combined.sort((a, b) => b.timestampMs - a.timestampMs);

    res.json({
      source: 'pnet + fireapp',
      fetchedAt: now,
      count: combined.length,
      interventions: combined.slice(0, 60),
    });
  });

  // 5. REAL LIVE Firefighter GPS & Vehicles from testfireapplive
  app.get('/api/fire-gps', async (_req: Request, res: Response) => {
    try {
      const state = await loadFireAppState();
      res.json({
        source: 'testfireapplive',
        fetchedAt: state.fetchedAt,
        stats: state.stats,
        units: state.units,
        tracks: state.tracks,
      });
    } catch {
      res.status(502).json({
        source: 'unavailable',
        fetchedAt: Date.now(),
        units: [],
        tracks: [],
        error: 'GPS podatki gasilcev (FireApp) trenutno niso dosegljivi.',
      });
    }
  });

  // 6. Real Rail Stations near observer (fire stations intentionally excluded per user preference)
  app.get('/api/stations', async (req: Request, res: Response) => {
    const params = parseCoordinateParams(req);
    const lat = params?.lat ?? 46.6625;
    const lon = params?.lon ?? 16.1664;
    const radiusKm = params?.radiusKm ?? 80;

    try {
      const railList = await loadZamudilStations();
      const railStations = railList
        .filter((s) => haversineKm(lat, lon, s.lat, s.lon) <= Math.min(100, radiusKm))
        .slice(0, 120);
      res.json({ railStations, fireStations: [] });
    } catch {
      res.json({ railStations: [], fireStations: [] });
    }
  });

  // 7. Multi-Satellite real-time SGP4 propagation (CelesTrak: Stations, Science, Weather, Galileo, Visual)
  app.get('/api/satellites', async (req: Request, res: Response) => {
    const params = parseCoordinateParams(req);
    const lat = params?.lat ?? 46.6625;
    const lon = params?.lon ?? 16.1664;
    try {
      const satellites = await loadSatellites(lat, lon);
      res.json({ source: 'celestrak.org + SGP4', fetchedAt: Date.now(), count: satellites.length, satellites });
    } catch {
      res.status(502).json({ source: 'unavailable', fetchedAt: Date.now(), count: 0, satellites: [] });
    }
  });

  // 8. Live Weather Balloons / Radiosondes (SondeHub)
  app.get('/api/balloons', async (req: Request, res: Response) => {
    const params = parseCoordinateParams(req);
    const lat = params?.lat ?? 46.6625;
    const lon = params?.lon ?? 16.1664;
    try {
      const balloons = await loadWeatherBalloons(lat, lon);
      res.json({ source: 'sondehub.org', fetchedAt: Date.now(), count: balloons.length, balloons });
    } catch {
      res.status(502).json({ source: 'unavailable', fetchedAt: Date.now(), count: 0, balloons: [] });
    }
  });

  // 9. Live Weather & Environmental Sensors (Sensor.Community + Open-Meteo)
  app.get('/api/sensors', async (req: Request, res: Response) => {
    const params = parseCoordinateParams(req);
    const lat = params?.lat ?? 46.6625;
    const lon = params?.lon ?? 16.1664;
    const radiusKm = params?.radiusKm ?? 80;
    try {
      const sensors = await loadSensors(lat, lon, radiusKm);
      res.json({ source: 'sensor.community + open-meteo', fetchedAt: Date.now(), count: sensors.length, sensors });
    } catch {
      res.status(502).json({ source: 'unavailable', fetchedAt: Date.now(), count: 0, sensors: [] });
    }
  });

  // 10. Live Decoded ACARS / VDL2 Messages (airframes.io)
  app.get('/api/acars', async (req: Request, res: Response) => {
    const params = parseCoordinateParams(req);
    const lat = params?.lat ?? 46.6625;
    const lon = params?.lon ?? 16.1664;
    const radiusKm = params?.radiusKm ?? 80;
    try {
      const messages = await loadAcarsMessages(lat, lon, radiusKm);
      res.json({ source: 'airframes.io', fetchedAt: Date.now(), count: messages.length, messages });
    } catch {
      res.status(502).json({ source: 'unavailable', fetchedAt: Date.now(), count: 0, messages: [] });
    }
  });

  // 11. Live Decoded Aviation Bulletins (METAR / TAF / ISIGMET via aviationweather.gov)
  app.get('/api/bulletins', async (req: Request, res: Response) => {
    const params = parseCoordinateParams(req);
    const lat = params?.lat ?? 46.6625;
    const lon = params?.lon ?? 16.1664;
    try {
      const bulletins = await loadAviationBulletins(lat, lon);
      res.json({ source: 'aviationweather.gov', fetchedAt: Date.now(), count: bulletins.length, bulletins });
    } catch {
      res.status(502).json({ source: 'unavailable', fetchedAt: Date.now(), count: 0, bulletins: [] });
    }
  });

  // Optional custom HTTPS feed proxy for extra bus/GTFS JSON feeds
  app.post('/api/ijpp/custom', async (req: Request, res: Response) => {
    const urlInput = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!urlInput) {
      res.status(400).json({ error: 'Manjka URL naslov vira.' });
      return;
    }

    try {
      const safeUrl = await assertSafeHttpsUrl(urlInput);
      const raw = await fetchJsonWithTimeout(safeUrl.toString(), 6000);
      const vehicles = normalizeExternalIjpp(raw, safeUrl.hostname);
      if (!vehicles.length) {
        res.status(422).json({ error: 'Vir ne vsebuje prepoznanih vozil (pričakovan JSON seznam s polji lat/lon).' });
        return;
      }
      res.json({ source: safeUrl.hostname, simulated: false, fetchedAt: Date.now(), vehicles });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Napaka pri branju zunanjega vira.';
      res.status(400).json({ error: msg });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });

    // When HMR is disabled in Express middleware mode behind a reverse proxy,
    // Vite 8's built-in /@vite/client still attempts a WebSocket connection and
    // rejects with "WebSocket closed without opened." Serve a clean ES module
    // preserving Vite's exact runtime exports (CSS injection & hot context no-ops).
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(`
const sheetsMap = new Map();

export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}

export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}

export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    decline() {},
    on() {},
    off() {},
    send() {},
  };
}

export function injectQuery(url, queryToInject) {
  if (typeof url !== 'string' || (url[0] !== '.' && url[0] !== '/')) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}

export class ErrorOverlay extends HTMLElement {}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SKYRAIL LIVE server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
