import type { PresetLocation } from '../types/telemetry.ts';

export const PRESET_LOCATIONS: PresetLocation[] = [
  { name: 'Murska Sobota', lat: 46.6625, lon: 16.1664, hint: 'Pomurje · SŽ Hodoš–MB' },
  { name: 'Ljubljana', lat: 46.0569, lon: 14.5058, hint: 'Osrednja Slovenija · LJLJ' },
  { name: 'Maribor', lat: 46.5547, lon: 15.6459, hint: 'Štajerska · LJMB' },
  { name: 'Koper', lat: 45.5481, lon: 13.7302, hint: 'Obala · Jadran' },
  { name: 'Graz', lat: 47.0707, lon: 15.4395, hint: 'Štajerska (AT) · LOWG' },
  { name: 'Budimpešta', lat: 47.4979, lon: 19.0402, hint: 'Madžarska · LHBP' },
  { name: 'München', lat: 48.1351, lon: 11.582, hint: 'Bavarska · EDDM' },
  { name: 'Dunaj', lat: 48.2082, lon: 16.3738, hint: 'Avstrija · LOWW' },
];

const TO_RAD = Math.PI / 180;
const TO_DEG = 180 / Math.PI;

export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const earthR = 6371;
  const dLat = (lat2 - lat1) * TO_RAD;
  const dLon = (lon2 - lon1) * TO_RAD;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * TO_RAD) * Math.cos(lat2 * TO_RAD) * Math.sin(dLon / 2) ** 2;
  return earthR * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function bearingDeg(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLon = (lon2 - lon1) * TO_RAD;
  const y = Math.sin(dLon) * Math.cos(lat2 * TO_RAD);
  const x =
    Math.cos(lat1 * TO_RAD) * Math.sin(lat2 * TO_RAD) -
    Math.sin(lat1 * TO_RAD) * Math.cos(lat2 * TO_RAD) * Math.cos(dLon);
  return ((Math.atan2(y, x) * TO_DEG) + 360) % 360;
}

const COMPASS_SL = ['S', 'SV', 'V', 'JV', 'J', 'JZ', 'Z', 'SZ'];

export function formatCompass(deg: number | null): string {
  if (deg === null || !Number.isFinite(deg)) return '—';
  const normalized = ((deg % 360) + 360) % 360;
  const dir = COMPASS_SL[Math.round(normalized / 45) % 8];
  return `${Math.round(normalized)}° ${dir}`;
}

export function formatCompassShort(deg: number | null): string {
  if (deg === null || !Number.isFinite(deg)) return '—';
  const normalized = ((deg % 360) + 360) % 360;
  return COMPASS_SL[Math.round(normalized / 45) % 8];
}

export function feetToMeters(ft: number): number {
  return Math.round(ft * 0.3048);
}

export function knotsToKmh(kt: number): number {
  return Math.round(kt * 1.852);
}

export function fpmToMs(fpm: number): number {
  return Number((fpm * 0.00508).toFixed(1));
}

export function formatIntSl(value: number): string {
  return Math.round(value).toLocaleString('sl-SI');
}

export function formatDistanceSl(km: number): string {
  if (km >= 100) return formatIntSl(km);
  return km.toLocaleString('sl-SI', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function formatCoordSl(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'S' : 'J';
  const ew = lon >= 0 ? 'V' : 'Z';
  return `${Math.abs(lat).toFixed(2)}° ${ns}, ${Math.abs(lon).toFixed(2)}° ${ew}`;
}

export function interpretSquawk(code?: string): { note?: string; emergency: boolean } {
  if (!code) return { emergency: false };
  switch (code) {
    case '7700':
      return { note: 'Splošni klic v sili', emergency: true };
    case '7600':
      return { note: 'Izpad radijske zveze', emergency: true };
    case '7500':
      return { note: 'Protizakonito posredovanje', emergency: true };
    case '7000':
      return { note: 'VFR let', emergency: false };
    case '2000':
      return { note: 'IFR nekontroliran', emergency: false };
    default:
      return { emergency: false };
  }
}

export function estimateMach(speedKmh: number, altM: number | null): string {
  // Approximate speed of sound by altitude in ISA (m/s)
  const altClamped = Math.max(0, Math.min(11000, altM ?? 0));
  const tempK = 288.15 - 0.0065 * altClamped;
  const speedOfSoundKmh = Math.sqrt(1.4 * 287.05 * tempK) * 3.6;
  const mach = speedKmh / speedOfSoundKmh;
  if (!Number.isFinite(mach) || mach < 0.15) return '';
  return `M ${mach.toFixed(2)}`;
}

export function formatElapsedSl(tsMs: number | undefined, nowMs: number): string {
  if (!tsMs || !Number.isFinite(tsMs)) return '';
  const diffSec = Math.max(0, Math.round((nowMs - tsMs) / 1000));
  if (diffSec < 3) return 'pravkar';
  if (diffSec < 60) return `pred ${diffSec} s`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `pred ${diffMin} min`;
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  return m > 0 ? `pred ${h} h ${m} min` : `pred ${h} h`;
}

export function formatTimeSl(tsMs: number | undefined): string {
  if (!tsMs || !Number.isFinite(tsMs)) return '';
  return new Date(tsMs).toLocaleTimeString('sl-SI', { hour12: false });
}

