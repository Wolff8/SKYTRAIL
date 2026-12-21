import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  FeedHealth,
  IssTrackPoint,
  MapStation,
  RadarSettings,
  RawAircraftApiRecord,
  RawIjppVehicle,
  RawIssApiRecord,
  TelemetryItem,
} from '../types/telemetry.ts';
import {
  bearingDeg,
  distanceKm,
  estimateMach,
  feetToMeters,
  formatCompass,
  formatCompassShort,
  formatCoordSl,
  formatDistanceSl,
  formatIntSl,
  fpmToMs,
  interpretSquawk,
  knotsToKmh,
} from '../utils/geo.ts';
import { OPERATOR_THEMES, resolveAircraftOperator } from '../utils/operators.ts';
import { getFallbackSilhouette, lookupAircraftSpec } from '../data/aircraftDatabase.ts';
import { playInterventionAlarm } from '../utils/alarm.ts';

interface RawFireUnit {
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

interface RawIntervention {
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

interface RawSatellite {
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

interface RawBalloon {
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

interface RawSensor {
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

interface RawAcarsMessage {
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

interface RawBulletin {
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

interface UseSkyRailDataResult {
  items: TelemetryItem[];
  issTrack: IssTrackPoint[];
  stations: MapStation[];
  trails: Record<string, Array<[number, number]>>;
  health: FeedHealth;
  isLoading: boolean;
  isRefreshing: boolean;
  errorMessage: string | null;
  activeAlert: TelemetryItem | null;
  dismissAlert: () => void;
  testAlarm: () => void;
  refresh: () => Promise<void>;
}

function formatAgeSl(tsMs: number): string {
  if (!tsMs || !Number.isFinite(tsMs)) return '—';
  const diffMin = Math.max(0, Math.round((Date.now() - tsMs) / 60_000));
  if (diffMin < 1) return 'pravkar';
  if (diffMin < 60) return `pred ${diffMin} min`;
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  return m > 0 ? `pred ${h}h ${m}m` : `pred ${h}h`;
}

function formatTimeSl(tsMs: number): string {
  if (!tsMs || !Number.isFinite(tsMs)) return '—';
  return new Date(tsMs).toLocaleTimeString('sl-SI', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function mapAircraftToItem(
  ac: RawAircraftApiRecord,
  source: string,
  observerLat: number,
  observerLon: number,
): TelemetryItem {
  const operator = resolveAircraftOperator(ac);
  const isGlider = operator.key === 'GLIDER' || Boolean(ac.isGlider);
  const category = isGlider ? 'GLID' : operator.isMilitary ? 'MIL' : 'AIR';
  const dist = distanceKm(observerLat, observerLon, ac.lat, ac.lon);
  const azimuth = bearingDeg(observerLat, observerLon, ac.lat, ac.lon);

  const isGround = ac.alt_baro === 'ground';
  const altFt = typeof ac.alt_baro === 'number' ? ac.alt_baro : ac.alt_geom;
  const altM = isGround ? 0 : altFt !== null ? feetToMeters(altFt) : null;
  const speedKmh = ac.gs !== null ? knotsToKmh(ac.gs) : 0;
  const vsMs = ac.baro_rate !== null ? fpmToMs(ac.baro_rate) : null;

  const squawkInfo = interpretSquawk(ac.squawk);
  const mach = !isGround && altM !== null && altM > 4500 ? estimateMach(speedKmh, altM) : '';

  const callsign = (ac.flight || ac.r || ac.hex || 'N/A').trim().toUpperCase();
  const reg = (ac.r || ac.hex || '—').trim().toUpperCase();
  const typeCode = (ac.t || '').trim().toUpperCase();
  const lookupCat = category === 'GLID' ? 'AIR' : category;
  const spec = lookupAircraftSpec(typeCode, ac.desc, lookupCat, operator.key);
  const silhouette = isGlider ? 'glider-ogn' : spec ? spec.silhouette : getFallbackSilhouette(lookupCat, operator.key);

  const modelBase = spec ? spec.name : ac.desc || typeCode || (operator.isMilitary ? 'Vojaško letalo' : 'Letalo');
  const model = mach ? `${modelBase} · ${mach}` : modelBase;

  const vsFormatted =
    vsMs === null
      ? '—'
      : vsMs > 0
        ? `+${vsMs.toFixed(1).replace('.', ',')}`
        : vsMs.toFixed(1).replace('.', ',');

  return {
    id: `ac-${ac.hex || callsign}`,
    category,
    categoryLabel: squawkInfo.emergency
      ? `Nujni signal ${ac.squawk}`
      : isGlider
        ? 'Jadralec · OGN / FLARM'
        : spec
          ? spec.categorySl
          : operator.isMilitary
            ? 'Vojaško / NATO'
            : isGround
              ? 'Na tleh'
              : 'Letalski promet',
    source,
    operator: operator.name,
    operatorKey: operator.key,
    callsign,
    reg,
    typeCode: typeCode || spec?.icao || '',
    silhouette,
    spec,
    model,
    lat: ac.lat,
    lon: ac.lon,
    distKm: dist,
    bearingDeg: azimuth,
    headingDeg: ac.track,
    altitudeM: altM,
    speedKmh,
    squawk: ac.squawk || undefined,
    squawkNote: squawkInfo.note,
    emergency: squawkInfo.emergency,
    from: ac.squawk ? `SQK ${ac.squawk}` : 'ADS-B v živo',
    to: `${formatDistanceSl(dist)} km · ${formatCompassShort(azimuth)}`,
    midLabel: `Kurs ${formatCompass(ac.track)}`,
    metrics: [
      {
        label: 'Višina',
        value: isGround ? 'TLA' : altM !== null ? formatIntSl(altM) : '—',
        unit: isGround || altM === null ? undefined : 'm',
      },
      {
        label: 'Hitrost',
        value: formatIntSl(speedKmh),
        unit: 'km/h',
        accent: true,
      },
      {
        label: 'Vert. hitrost',
        value: vsFormatted,
        unit: vsMs === null ? undefined : 'm/s',
        tone: vsMs !== null && vsMs > 1 ? 'emerald' : vsMs !== null && vsMs < -1 ? 'amber' : 'sky',
      },
      {
        label: 'Azimut',
        value: formatCompass(azimuth),
        tone: squawkInfo.emergency ? 'rose' : 'default',
      },
    ],
    accentColor: squawkInfo.emergency ? '#ef4444' : operator.color,
    accentGlow: squawkInfo.emergency ? 'rgba(239, 68, 68, 0.30)' : operator.glow,
    fusionMode: ac.fusionMode || 'ADSB',
    sources: ac.sources || [source],
    receivers: ac.receivers || [],
    sourceCount: ac.sourceCount || 1,
    mlat: Boolean(ac.mlat),
    confidence: ac.confidence ?? 88,
    varioMs: ac.varioMs ?? vsMs,
    lastSeenAt: Date.now() - Math.max(0, Math.min(3600, ac.seen ?? 0)) * 1000,
  };
}

function mapIssToItem(
  iss: RawIssApiRecord,
  observerLat: number,
  observerLon: number,
): TelemetryItem {
  const dist = distanceKm(observerLat, observerLon, iss.latitude, iss.longitude);
  const azimuth = bearingDeg(observerLat, observerLon, iss.latitude, iss.longitude);
  const theme = OPERATOR_THEMES.ISS;
  const visibilityLabel = iss.visibility === 'daylight' ? 'Dan' : iss.visibility === 'eclipsed' ? 'Noč' : 'Somrak';
  const spec = lookupAircraftSpec('ISS', undefined, 'SAT', 'ISS');

  return {
    id: 'iss-25544',
    category: 'SAT',
    categoryLabel: 'Satelit / orbita',
    source: iss.source || 'open-notify.org',
    operator: 'Mednarodna vesoljska postaja',
    operatorKey: 'ISS',
    callsign: 'ISS (ZARYA)',
    reg: 'NORAD 25544',
    typeCode: 'ISS',
    silhouette: 'space-iss',
    spec,
    model: `Nadir: ${formatCoordSl(iss.latitude, iss.longitude)}`,
    lat: iss.latitude,
    lon: iss.longitude,
    distKm: dist,
    bearingDeg: azimuth,
    headingDeg: null,
    altitudeM: Math.round(iss.altitude * 1000),
    speedKmh: Math.round(iss.velocity),
    from: 'Orbita LEO',
    to: `Radij vidnosti ${formatIntSl(iss.footprint / 2)} km`,
    midLabel: `${formatIntSl(iss.velocity)} km/h`,
    metrics: [
      {
        label: 'Višina',
        value: formatIntSl(iss.altitude),
        unit: 'km',
      },
      {
        label: 'Hitrost',
        value: formatIntSl(iss.velocity),
        unit: 'km/h',
        accent: true,
      },
      {
        label: 'Osvetlitev',
        value: visibilityLabel,
        tone: iss.visibility === 'daylight' ? 'amber' : 'sky',
      },
      {
        label: 'Azimut',
        value: formatCompass(azimuth),
      },
    ],
    accentColor: theme.color,
    accentGlow: theme.glow,
    lastSeenAt: iss.fetchedAt || Date.now(),
  };
}

function resolveTrainModelAndSilhouette(serviceType: string, isBus: boolean): {
  silhouette: 'train-ics' | 'train-flirt' | 'train-desiro' | 'train-dmu' | 'train-ec' | 'bus-ijpp' | 'bus-coach' | 'bus-flixbus';
  specCode: string;
} {
  const s = serviceType.toUpperCase();
  if (isBus) {
    if (s === 'FLIX' || s === 'COACH') return { silhouette: 'bus-flixbus', specCode: 'FLIX' };
    return { silhouette: 'bus-ijpp', specCode: 'BUS' };
  }
  if (s === 'ICS') return { silhouette: 'train-ics', specCode: 'SZ310' };
  if (s === 'EC' || s === 'IC' || s === 'MV' || s === 'EN') return { silhouette: 'train-ec', specCode: 'SZ541' };
  if (s === 'LPV') return { silhouette: 'train-desiro', specCode: 'SZ312' };
  if (s === 'LP') return { silhouette: 'train-dmu', specCode: 'SZ713' };
  return { silhouette: 'train-flirt', specCode: 'SZ510' };
}

function resolveFireSilhouette(title: string, isVehicle: boolean): {
  silhouette: 'fire-alc' | 'fire-gvm' | 'fire-gvc' | 'fire-unit';
  specCode: string | null;
} {
  if (!isVehicle) return { silhouette: 'fire-unit', specCode: null };
  const t = title.toUpperCase();
  if (/\b(ALC|AL|ALK|LEST|LESTEV|AB)\b/.test(t)) return { silhouette: 'fire-alc', specCode: 'ALC' };
  if (/\b(GVM|PV|PV-1|GV-1|KOMB|HTV|HVT)\b/.test(t)) return { silhouette: 'fire-gvm', specCode: 'GVM' };
  return { silhouette: 'fire-gvc', specCode: 'GVC' };
}

function mapIjppToItem(
  v: RawIjppVehicle,
  observerLat: number,
  observerLon: number,
): TelemetryItem {
  const dist = distanceKm(observerLat, observerLon, v.lat, v.lon);
  const azimuth = bearingDeg(observerLat, observerLon, v.lat, v.lon);
  const isBus = v.mode === 'BUS';
  const operatorKey = isBus ? 'IJPP_BUS' : 'IJPP_TRAIN';
  const theme = isBus ? OPERATOR_THEMES.IJPP_BUS : OPERATOR_THEMES.IJPP_TRAIN;
  const delayLabel = v.delayMin === 0 ? 'Točno' : `+${v.delayMin} min`;
  const trainModel = resolveTrainModelAndSilhouette(v.serviceType, isBus);
  const spec = lookupAircraftSpec(trainModel.specCode, v.model, 'RAIL', operatorKey);

  const opLower = v.operator.toLowerCase();
  const isFlix = v.serviceType?.toUpperCase() === 'FLIX' || opLower.includes('flixbus');
  const isApMs = opLower.includes('murska sobota') || opLower.includes('sobus');
  const isArriva = opLower.includes('arriva');
  const isNomago = opLower.includes('nomago');
  const isMarprom = opLower.includes('marprom');
  const isLpp = opLower.includes('lpp');
  const isVolan = opLower.includes('volán') || opLower.includes('volan');

  const accentColor = isFlix
    ? '#73d700'
    : isApMs
      ? '#f59e0b'
      : isArriva
        ? '#00b4d8'
        : isNomago
          ? '#818cf8'
          : isMarprom
            ? '#e879f9'
            : isLpp
              ? '#22c55e'
              : isVolan
                ? '#eab308'
                : theme.color;

  const accentGlow = isFlix
    ? 'rgba(115, 215, 0, 0.32)'
    : isApMs
      ? 'rgba(245, 158, 11, 0.34)'
      : isArriva
        ? 'rgba(0, 180, 216, 0.32)'
        : isNomago
          ? 'rgba(129, 140, 248, 0.32)'
          : isMarprom
            ? 'rgba(232, 121, 249, 0.3)'
            : isLpp
              ? 'rgba(34, 197, 94, 0.32)'
              : isVolan
                ? 'rgba(234, 179, 8, 0.3)'
                : theme.glow;

  const categoryLabel = isFlix
    ? 'FlixBus · mednarodni'
    : isApMs
      ? 'IJPP · Prekmurje'
      : isVolan
        ? 'Avtobus · Madžarska'
        : isBus
          ? `IJPP · ${v.operator}`
          : spec?.categorySl || 'SŽ vlak v živo';

  return {
    id: `ijpp-${v.id}`,
    category: 'RAIL',
    categoryLabel,
    source: v.sourceLabel,
    simulated: false,
    operator: v.operator,
    operatorKey,
    callsign: v.callsign,
    reg: v.unit,
    typeCode: v.serviceType || (isBus ? 'BUS' : 'SŽ'),
    silhouette: trainModel.silhouette,
    spec,
    model: spec ? `${spec.name} · ${v.model}` : v.model,
    lat: v.lat,
    lon: v.lon,
    distKm: dist,
    bearingDeg: azimuth,
    headingDeg: v.headingDeg,
    altitudeM: 0,
    speedKmh: Math.round(v.speedKmh),
    from: v.from,
    to: v.to,
    midLabel: delayLabel,
    metrics: [
      {
        label: 'Zamuda',
        value: String(v.delayMin),
        unit: 'min',
        tone: v.delayMin === 0 ? 'emerald' : 'amber',
      },
      {
        label: 'Hitrost',
        value: formatIntSl(v.speedKmh),
        unit: 'km/h',
        accent: true,
      },
      {
        label: 'Tip linije',
        value: v.serviceType,
        tone: isFlix ? 'emerald' : 'sky',
      },
      {
        label: 'Azimut',
        value: formatCompass(azimuth),
      },
    ],
    accentColor,
    accentGlow,
    lastSeenAt: Date.now(),
    trail: Array.isArray(v.trail) && v.trail.length >= 2 ? v.trail : undefined,
  };
}

function mapFireUnitToItem(
  u: RawFireUnit,
  observerLat: number,
  observerLon: number,
): TelemetryItem {
  const dist = distanceKm(observerLat, observerLon, u.lat, u.lon);
  const azimuth = bearingDeg(observerLat, observerLon, u.lat, u.lon);
  const isVehicle = u.kind === 'VEHICLE';
  const theme = isVehicle ? OPERATOR_THEMES.FIRE_VEHICLE : OPERATOR_THEMES.FIRE_USER;
  const speed = u.speedKmh ?? 0;
  const fireModel = resolveFireSilhouette(u.title, isVehicle);
  const spec = fireModel.specCode ? lookupAircraftSpec(fireModel.specCode, u.title, 'AIR', operatorKeyFromFire(isVehicle)) : null;

  return {
    id: `fire-${u.id}`,
    category: 'FIRE',
    categoryLabel: isVehicle ? (spec?.categorySl || 'Gasilsko vozilo GPS') : 'Gasilec GPS',
    source: 'FireApp v živo',
    operator: u.dept || 'Gasilska enota',
    operatorKey: isVehicle ? 'FIRE_VEHICLE' : 'FIRE_USER',
    callsign: u.title,
    reg: isVehicle ? (fireModel.specCode || 'VOZILO') : 'ENOTA',
    typeCode: fireModel.specCode || 'GPS',
    silhouette: fireModel.silhouette,
    spec,
    model: `${u.dept || 'PGD'} · ${formatCoordSl(u.lat, u.lon)}`,
    lat: u.lat,
    lon: u.lon,
    distKm: dist,
    bearingDeg: azimuth,
    headingDeg: null,
    altitudeM: 0,
    speedKmh: speed,
    from: u.dept || 'PGD',
    to: `${formatDistanceSl(dist)} km · ${formatCompassShort(azimuth)}`,
    midLabel: speed > 0 ? `${speed} km/h` : 'V stanju pripravljenosti',
    metrics: [
      {
        label: 'Tip',
        value: isVehicle ? 'Vozilo' : 'Gasilec',
        tone: 'amber',
      },
      {
        label: 'Hitrost',
        value: u.speedKmh !== null ? formatIntSl(u.speedKmh) : '—',
        unit: u.speedKmh !== null ? 'km/h' : undefined,
        accent: true,
      },
      {
        label: 'Zadnji GPS',
        value: formatTimeSl(u.updatedAt),
        tone: 'sky',
      },
      {
        label: 'Azimut',
        value: formatCompass(azimuth),
      },
    ],
    accentColor: theme.color,
    accentGlow: theme.glow,
    lastSeenAt: u.updatedAt || Date.now(),
  };
}

function operatorKeyFromFire(isVehicle: boolean): string {
  return isVehicle ? 'FIRE_VEHICLE' : 'FIRE_USER';
}

function mapInterventionToItem(
  iv: RawIntervention,
  observerLat: number,
  observerLon: number,
): TelemetryItem {
  const hasCoords = iv.lat !== null && iv.lon !== null;
  const lat = hasCoords ? iv.lat! : observerLat;
  const lon = hasCoords ? iv.lon! : observerLon;
  const dist = hasCoords ? distanceKm(observerLat, observerLon, lat, lon) : 999;
  const azimuth = hasCoords ? bearingDeg(observerLat, observerLon, lat, lon) : 0;

  const isRecent = Date.now() - iv.timestampMs < 3 * 3600_000;
  const accentColor = iv.color || '#ff3b5c';

  return {
    id: `int-${iv.id}`,
    category: 'INT',
    categoryLabel: iv.source === 'fireapp' ? 'Intervencija FireApp' : 'Poziv ReCO / PagerNet',
    source: iv.source === 'fireapp' ? 'FireApp' : 'pnet-production',
    operator: iv.dept,
    operatorKey: 'INTERVENTION',
    callsign: iv.alarmType.toUpperCase(),
    reg: iv.group,
    typeCode: iv.source === 'fireapp' ? 'SPIN' : 'RECO',
    silhouette: 'fire-alert',
    spec: null,
    model: iv.text || iv.address || 'Intervencija v teku',
    lat,
    lon,
    distKm: dist,
    bearingDeg: azimuth,
    headingDeg: null,
    altitudeM: 0,
    speedKmh: 0,
    emergency: isRecent,
    from: iv.group,
    to: hasCoords ? `${formatDistanceSl(dist)} km · ${formatCompassShort(azimuth)}` : 'Brez koordinat',
    midLabel: formatAgeSl(iv.timestampMs),
    metrics: [
      {
        label: 'Čas poziva',
        value: formatTimeSl(iv.timestampMs),
        tone: isRecent ? 'rose' : 'default',
      },
      {
        label: 'Starost',
        value: formatAgeSl(iv.timestampMs).replace('pred ', ''),
        accent: true,
      },
      {
        label: 'Vir',
        value: iv.source === 'fireapp' ? 'FireApp' : 'ReCO',
        tone: 'sky',
      },
      {
        label: 'Azimut',
        value: hasCoords ? formatCompass(azimuth) : '—',
      },
    ],
    accentColor,
    accentGlow: 'rgba(255, 59, 92, 0.30)',
    lastSeenAt: iv.timestampMs || Date.now(),
  };
}

function mapSatelliteToItem(s: RawSatellite): TelemetryItem {
  const isIss = s.satKind === 'ISS' || s.noradId === 25544;
  const isWeather = s.satKind === 'WEATHER';
  const isGnss = s.satKind === 'GNSS';
  const operatorKey = isIss
    ? 'ISS'
    : isWeather
      ? 'SAT_WEATHER'
      : isGnss
        ? 'SAT_GNSS'
        : 'SAT_GENERIC';
  const silhouette =
    s.satKind === 'ISS'
      ? 'space-iss'
      : s.satKind === 'CSS'
        ? 'sat-css'
        : s.satKind === 'HST'
          ? 'sat-hst'
          : s.satKind === 'STARLINK'
            ? 'sat-starlink'
            : s.satKind === 'WEATHER'
              ? 'sat-weather'
              : s.satKind === 'GNSS'
                ? 'sat-gnss'
                : s.satKind === 'ROCKET'
                  ? 'sat-rocket'
                  : 'sat-cubesat';

  const specCode =
    s.satKind === 'ISS'
      ? 'ISS'
      : s.satKind === 'CSS'
        ? 'CSS'
        : s.satKind === 'HST'
          ? 'HST'
          : s.satKind === 'STARLINK'
            ? 'STLK'
            : s.satKind === 'WEATHER'
              ? 'METEO'
              : s.satKind === 'GNSS'
                ? 'GAL'
                : s.satKind === 'ROCKET'
                  ? 'RKB'
                  : 'CUBE';
  const spec = lookupAircraftSpec(specCode, s.name, 'SAT', operatorKey);
  const accentColor = isIss
    ? '#a78bfa'
    : isWeather
      ? '#38bdf8'
      : isGnss
        ? '#facc15'
        : s.satKind === 'CSS'
          ? '#fb7185'
          : s.satKind === 'ROCKET'
            ? '#fb923c'
            : '#818cf8';
  const accentGlow = isWeather
    ? 'rgba(56, 189, 248, 0.30)'
    : isGnss
      ? 'rgba(250, 204, 21, 0.28)'
      : 'rgba(167, 139, 250, 0.32)';

  return {
    id: isIss ? 'iss-25544' : s.id,
    category: 'SAT',
    categoryLabel:
      s.satKind === 'ISS'
        ? 'Vesoljska postaja · SGP4'
        : s.satKind === 'CSS'
          ? 'Vesoljska postaja · CSS'
          : s.satKind === 'WEATHER'
            ? 'Vremenski satelit'
            : s.satKind === 'GNSS'
              ? 'Navigacijski satelit'
              : s.satKind === 'ROCKET'
                ? 'Raketna stopnja'
                : `Satelit · ${s.orbitClass}`,
    source: s.source || 'celestrak.org + SGP4',
    operator: s.name,
    operatorKey,
    callsign: `NORAD ${s.noradId}`,
    reg: s.orbitClass,
    typeCode: s.satKind,
    silhouette,
    spec,
    model: `Nadir: ${formatCoordSl(s.lat, s.lon)} · Obhod ${s.periodMin} min`,
    lat: s.lat,
    lon: s.lon,
    distKm: s.distKm,
    bearingDeg: s.bearingDeg,
    headingDeg: s.headingDeg,
    altitudeM: Math.round(s.altitudeKm * 1000),
    speedKmh: s.velocityKmh,
    from: `Orbita ${s.orbitClass}`,
    to: `Vidnost ${formatIntSl(Math.round(s.footprintKm / 2))} km`,
    midLabel: `${formatIntSl(s.velocityKmh)} km/h`,
    metrics: [
      { label: 'Višina', value: formatIntSl(Math.round(s.altitudeKm)), unit: 'km' },
      { label: 'Hitrost', value: formatIntSl(s.velocityKmh), unit: 'km/h', accent: true },
      { label: 'Obhod', value: String(s.periodMin).replace('.', ','), unit: 'min', tone: 'sky' },
      { label: 'Azimut', value: formatCompass(s.bearingDeg) },
    ],
    accentColor,
    accentGlow,
    lastSeenAt: Date.now(),
  };
}

function mapBalloonToItem(b: RawBalloon): TelemetryItem {
  const accentColor = '#2dd4bf';
  const tempLabel = b.tempC !== null ? `${String(b.tempC).replace('.', ',')} °C` : null;
  const freqLabel = b.freqMhz !== null ? `${b.freqMhz.toFixed(2)} MHz` : null;
  const spec = lookupAircraftSpec('RS41', b.subtype, 'WX', 'BALLOON');

  return {
    id: b.id,
    category: 'WX',
    categoryLabel: 'Vremenski balon · SondeHub',
    source: b.source || 'sondehub.org',
    operator: `Radiosonda ${b.subtype}`,
    operatorKey: 'BALLOON',
    callsign: b.serial,
    reg: freqLabel || b.uploader,
    typeCode: b.subtype,
    silhouette: 'balloon-sonde',
    spec,
    model: [
      `Sprejemnik: ${b.uploader}`,
      tempLabel ? `Temp ${tempLabel}` : null,
      b.humidityPct !== null ? `Vlaga ${b.humidityPct}%` : null,
      b.pressureHpa !== null ? `Tlak ${b.pressureHpa} hPa` : null,
    ]
      .filter(Boolean)
      .join(' · '),
    lat: b.lat,
    lon: b.lon,
    distKm: b.distKm,
    bearingDeg: b.bearingDeg,
    headingDeg: b.headingDeg,
    altitudeM: b.altitudeM,
    speedKmh: b.speedKmh,
    from: freqLabel || 'SondeHub',
    to: `${formatDistanceSl(b.distKm)} km · ${formatCompassShort(b.bearingDeg)}`,
    midLabel: `${b.ascentMs >= 0 ? '+' : ''}${String(b.ascentMs).replace('.', ',')} m/s`,
    metrics: [
      { label: 'Višina', value: formatIntSl(b.altitudeM), unit: 'm' },
      { label: 'Hitrost', value: formatIntSl(b.speedKmh), unit: 'km/h', accent: true },
      {
        label: 'Vzpenjanje',
        value: `${b.ascentMs >= 0 ? '+' : ''}${String(b.ascentMs).replace('.', ',')}`,
        unit: 'm/s',
        tone: b.ascentMs >= 0 ? 'emerald' : 'amber',
      },
      { label: 'Temperatura', value: b.tempC !== null ? String(b.tempC).replace('.', ',') : '—', unit: b.tempC !== null ? '°C' : undefined, tone: 'sky' },
    ],
    accentColor,
    accentGlow: 'rgba(45, 212, 191, 0.30)',
    lastSeenAt: b.timestampMs || Date.now(),
  };
}

function mapSensorToItem(s: RawSensor): TelemetryItem {
  const isOpenMeteo = s.kind === 'OPEN_METEO';
  const accentColor = isOpenMeteo ? '#38bdf8' : s.pm25 !== null && s.pm25 > 25 ? '#fb923c' : '#34d399';
  const spec = lookupAircraftSpec('IOT', s.chipModel, 'WX', 'SENSOR');
  const details = [
    s.chipModel,
    s.tempC !== null ? `Temp ${String(s.tempC).replace('.', ',')} °C` : null,
    s.humidityPct !== null ? `Vlaga ${s.humidityPct}%` : null,
    s.pressureHpa !== null ? `Tlak ${s.pressureHpa} hPa` : null,
    s.pm25 !== null ? `PM2.5: ${s.pm25} µg/m³` : null,
    s.pm10 !== null ? `PM10: ${s.pm10} µg/m³` : null,
    s.windKmh !== null ? `Veter ${s.windKmh} km/h` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return {
    id: s.id,
    category: 'WX',
    categoryLabel: isOpenMeteo ? 'Vremenska postaja · Open-Meteo' : 'Okoljski senzor · IoT',
    source: s.source,
    operator: s.name,
    operatorKey: 'SENSOR',
    callsign: s.chipModel.slice(0, 14).toUpperCase(),
    reg: isOpenMeteo ? 'METEO' : 'IoT',
    typeCode: s.kind === 'OPEN_METEO' ? 'WX' : 'AQI',
    silhouette: 'sensor-lora',
    spec,
    model: details,
    lat: s.lat,
    lon: s.lon,
    distKm: s.distKm,
    bearingDeg: s.bearingDeg,
    headingDeg: s.windDirDeg,
    altitudeM: 0,
    speedKmh: s.windKmh ?? 0,
    from: s.source,
    to: `${formatDistanceSl(s.distKm)} km · ${formatCompassShort(s.bearingDeg)}`,
    midLabel: s.tempC !== null ? `${String(s.tempC).replace('.', ',')} °C` : s.pm25 !== null ? `PM2.5 ${s.pm25}` : 'Aktivno',
    metrics: [
      {
        label: 'Temperatura',
        value: s.tempC !== null ? String(s.tempC).replace('.', ',') : '—',
        unit: s.tempC !== null ? '°C' : undefined,
        tone: 'sky',
      },
      {
        label: s.pm25 !== null ? 'PM2.5' : 'Veter',
        value: s.pm25 !== null ? String(s.pm25).replace('.', ',') : s.windKmh !== null ? String(s.windKmh) : '—',
        unit: s.pm25 !== null ? 'µg/m³' : s.windKmh !== null ? 'km/h' : undefined,
        accent: true,
      },
      {
        label: 'Vlaga',
        value: s.humidityPct !== null ? String(s.humidityPct) : '—',
        unit: s.humidityPct !== null ? '%' : undefined,
        tone: 'emerald',
      },
      {
        label: 'Tlak',
        value: s.pressureHpa !== null ? String(Math.round(s.pressureHpa)) : '—',
        unit: s.pressureHpa !== null ? 'hPa' : undefined,
      },
    ],
    accentColor,
    accentGlow: isOpenMeteo ? 'rgba(56, 189, 248, 0.28)' : 'rgba(52, 211, 153, 0.28)',
    lastSeenAt: s.timestampMs || Date.now(),
  };
}

function mapAcarsToItem(m: RawAcarsMessage, observerLat: number, observerLon: number): TelemetryItem {
  const hasCoords = m.lat !== null && m.lon !== null;
  const lat = hasCoords ? m.lat! : observerLat;
  const lon = hasCoords ? m.lon! : observerLon;
  const distKm = m.distKm ?? 999;
  const azimuth = hasCoords ? bearingDeg(observerLat, observerLon, lat, lon) : 0;
  const catTone: 'emerald' | 'amber' | 'sky' | 'rose' | 'default' =
    m.labelCategory === 'WEATHER'
      ? 'sky'
      : m.labelCategory === 'CPDLC'
        ? 'amber'
        : m.labelCategory === 'OOOI'
          ? 'emerald'
          : m.labelCategory === 'POSITION'
            ? 'emerald'
            : 'default';
  const accentColor =
    m.labelCategory === 'WEATHER'
      ? '#38bdf8'
      : m.labelCategory === 'CPDLC'
        ? '#facc15'
        : '#a78bfa';

  const chips: Array<{ label: string; value: string; tone?: 'emerald' | 'amber' | 'sky' | 'rose' | 'default' }> = [
    { label: 'Oznaka', value: `${m.label} · ${m.labelCategory}`, tone: catTone },
    { label: 'Način', value: m.mode, tone: 'sky' },
  ];
  if (m.frequencyMhz !== null) chips.push({ label: 'Frekvenca', value: `${m.frequencyMhz.toFixed(3)} MHz` });
  if (m.signalDb !== null) chips.push({ label: 'Signal', value: `${m.signalDb} dB` });
  if (m.fromIcao || m.toIcao) chips.push({ label: 'Relacija', value: `${m.fromIcao || '?'} → ${m.toIcao || '?'}`, tone: 'emerald' });
  if (m.altitudeM !== null) chips.push({ label: 'Višina', value: `${formatIntSl(m.altitudeM)} m` });
  chips.push({ label: 'Postaja', value: m.stationIdent });

  return {
    id: m.id,
    category: 'ACARS',
    categoryLabel: `ACARS / ${m.mode} · ${m.labelCategory}`,
    source: m.source || 'airframes.io',
    operator: m.labelTitleSl,
    operatorKey: 'ACARS_MSG',
    callsign: m.flightNumber,
    reg: m.tail,
    typeCode: m.label,
    silhouette: 'acars-signal',
    spec: null,
    model: m.decodedSummarySl,
    lat,
    lon,
    distKm,
    bearingDeg: azimuth,
    headingDeg: null,
    altitudeM: m.altitudeM,
    speedKmh: 0,
    from: m.fromIcao || m.stationIdent,
    to: m.toIcao || (hasCoords ? `${formatDistanceSl(distKm)} km` : 'Svet'),
    midLabel: m.frequencyMhz ? `${m.frequencyMhz.toFixed(3)} MHz` : m.mode,
    metrics: [
      { label: 'Oznaka', value: m.label, tone: catTone },
      { label: 'Način', value: m.mode, accent: true },
      { label: 'Frekvenca', value: m.frequencyMhz ? m.frequencyMhz.toFixed(3) : '—', unit: m.frequencyMhz ? 'MHz' : undefined, tone: 'sky' },
      { label: 'Čas', value: formatTimeSl(m.timestampMs) },
    ],
    accentColor,
    accentGlow: 'rgba(167, 139, 250, 0.30)',
    lastSeenAt: m.timestampMs || Date.now(),
    decodedDetail: {
      kind: 'ACARS',
      badge: `${m.label} · ${m.labelCategory}`,
      title: m.labelTitleSl,
      summary: m.decodedSummarySl,
      raw: m.rawText,
      extraChips: chips,
    },
  };
}

function mapBulletinToItem(b: RawBulletin, observerLat: number, observerLon: number): TelemetryItem {
  const hasCoords = b.lat !== null && b.lon !== null;
  const lat = hasCoords ? b.lat! : observerLat;
  const lon = hasCoords ? b.lon! : observerLon;
  const distKm = b.distKm ?? 999;
  const azimuth = hasCoords ? bearingDeg(observerLat, observerLon, lat, lon) : 0;

  const badgeTone: 'emerald' | 'amber' | 'sky' | 'rose' | 'default' =
    b.flightCat === 'VFR'
      ? 'emerald'
      : b.flightCat === 'MVFR'
        ? 'sky'
        : b.flightCat === 'IFR'
          ? 'amber'
          : 'rose';
  const accentColor =
    b.flightCat === 'VFR'
      ? '#10b981'
      : b.flightCat === 'MVFR'
        ? '#38bdf8'
        : b.flightCat === 'IFR'
          ? '#f59e0b'
          : '#f43f5e';

  const chips: Array<{ label: string; value: string; tone?: 'emerald' | 'amber' | 'sky' | 'rose' | 'default' }> = [
    { label: 'Kategorija', value: b.flightCat, tone: badgeTone },
    { label: 'Tip', value: b.kind, tone: 'sky' },
  ];
  if (b.tempC !== null) chips.push({ label: 'Temperatura', value: `${b.tempC} °C` });
  if (b.dewC !== null) chips.push({ label: 'Rosišče', value: `${b.dewC} °C` });
  if (b.windKmh !== null) {
    chips.push({
      label: 'Veter',
      value: `${b.windKmh} km/h${b.windDirDeg !== null ? ` (${b.windDirDeg}°)` : ''}${b.gustKmh ? ` sunki ${b.gustKmh}` : ''}`,
    });
  }
  if (b.visKm !== null) chips.push({ label: 'Vidljivost', value: `${String(b.visKm).replace('.', ',')} km`, tone: b.visKm < 5 ? 'amber' : 'emerald' });
  if (b.qnhHpa !== null) chips.push({ label: 'QNH', value: `${b.qnhHpa} hPa` });
  if (b.hazard) chips.push({ label: 'Nevarnost', value: b.hazard, tone: 'rose' });
  if (b.baseM !== null) {
    chips.push({
      label: b.kind === 'SIGMET' ? 'Plast' : 'Baza oblakov',
      value: b.topM !== null ? `${formatIntSl(b.baseM)}–${formatIntSl(b.topM)} m` : `${formatIntSl(b.baseM)} m`,
    });
  }
  for (const c of b.clouds.slice(0, 3)) {
    chips.push({ label: c.cover, value: `${c.coverSl} @ ${formatIntSl(c.baseM)} m` });
  }

  return {
    id: b.id,
    category: 'NOTAM',
    categoryLabel: `${b.kind} · aviationweather.gov`,
    source: b.source || 'aviationweather.gov',
    operator: b.name,
    operatorKey: 'NOTAM_MSG',
    callsign: b.icao,
    reg: b.flightCat,
    typeCode: b.kind,
    silhouette: 'bulletin-wx',
    spec: null,
    model: b.summarySl,
    lat,
    lon,
    distKm,
    bearingDeg: azimuth,
    headingDeg: b.windDirDeg,
    altitudeM: b.baseM ?? 0,
    speedKmh: b.windKmh ?? 0,
    emergency: b.kind === 'SIGMET',
    from: b.icao,
    to: hasCoords ? `${formatDistanceSl(distKm)} km · ${formatCompassShort(azimuth)}` : 'FIR',
    midLabel: b.flightCat,
    metrics: [
      { label: 'Kategorija', value: b.flightCat, tone: badgeTone },
      {
        label: b.kind === 'SIGMET' ? 'Nevarnost' : 'Veter',
        value: b.kind === 'SIGMET' ? (b.hazard || 'SIGMET').slice(0, 10) : b.windKmh !== null ? String(b.windKmh) : '—',
        unit: b.kind === 'SIGMET' ? undefined : b.windKmh !== null ? 'km/h' : undefined,
        accent: true,
      },
      {
        label: b.kind === 'SIGMET' ? 'Plast' : 'QNH',
        value: b.kind === 'SIGMET' ? (b.baseM !== null ? `${b.baseM}` : '0') : b.qnhHpa !== null ? String(b.qnhHpa) : '—',
        unit: b.kind === 'SIGMET' ? 'm' : b.qnhHpa !== null ? 'hPa' : undefined,
        tone: 'sky',
      },
      {
        label: b.kind === 'METAR' ? 'Temp' : 'Vidlj.',
        value: b.kind === 'METAR' ? (b.tempC !== null ? `${b.tempC}` : '—') : b.visKm !== null ? String(b.visKm).replace('.', ',') : '—',
        unit: b.kind === 'METAR' ? (b.tempC !== null ? '°C' : undefined) : b.visKm !== null ? 'km' : undefined,
      },
    ],
    accentColor,
    accentGlow: b.flightCat === 'WARN' ? 'rgba(244, 63, 94, 0.32)' : 'rgba(16, 185, 129, 0.28)',
    lastSeenAt: b.validFromMs || Date.now(),
    decodedDetail: {
      kind: b.kind,
      badge: `${b.kind} · ${b.flightCat}`,
      title: b.titleSl,
      summary: b.summarySl,
      raw: b.rawText,
      extraChips: chips,
    },
  };
}

export function useSkyRailData(settings: RadarSettings): UseSkyRailDataResult {
  const [items, setItems] = useState<TelemetryItem[]>([]);
  const [issTrack, setIssTrack] = useState<IssTrackPoint[]>([]);
  const [stations, setStations] = useState<MapStation[]>([]);
  const [trails, setTrails] = useState<Record<string, Array<[number, number]>>>({});
  const [activeAlert, setActiveAlert] = useState<TelemetryItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [health, setHealth] = useState<FeedHealth>({
    aircraftSource: 'adsb.fi',
    aircraftOk: false,
    ognOk: false,
    ognCount: 0,
    mlatCount: 0,
    hybridCount: 0,
    issOk: false,
    ijppSource: 'zamudil.si',
    ijppOk: false,
    ijppCount: 0,
    fireOk: false,
    fireCount: 0,
    interventionsOk: false,
    interventionsCount: 0,
    satCount: 0,
    balloonOk: false,
    balloonCount: 0,
    sensorOk: false,
    sensorCount: 0,
    acarsOk: false,
    acarsCount: 0,
    bulletinOk: false,
    bulletinCount: 0,
    lastUpdated: null,
  });

  const abortRef = useRef<AbortController | null>(null);
  const hasLoadedRef = useRef(false);
  const seenIntIdsRef = useRef<Set<string>>(new Set());
  const trailsRef = useRef<Record<string, Array<[number, number]>>>({});

  const refresh = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (!hasLoadedRef.current) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }

    const { lat, lon, radiusKm, showGround, ijppFeedUrl } = settings;
    const nextItems: TelemetryItem[] = [];
    let aircraftSource = 'adsb.fi';
    let aircraftOk = false;
    let ognOk = false;
    let ognCount = 0;
    let mlatCount = 0;
    let hybridCount = 0;
    let issOk = false;
    let ijppSource = 'zamudil.si';
    let ijppOk = false;
    let ijppCount = 0;
    let fireOk = false;
    let fireCount = 0;
    let interventionsOk = false;
    let interventionsCount = 0;
    let satCount = 0;
    let balloonOk = false;
    let balloonCount = 0;
    let sensorOk = false;
    let sensorCount = 0;
    let acarsOk = false;
    let acarsCount = 0;
    let bulletinOk = false;
    let bulletinCount = 0;
    const errors: string[] = [];

    const aircraftPromise = fetch(
      `/api/aircraft?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&radiusKm=${encodeURIComponent(radiusKm)}`,
      { signal: controller.signal },
    ).then(async (res) => {
      if (!res.ok) throw new Error('ADS-B');
      return (await res.json()) as {
        source: string;
        ognOk?: boolean;
        ognCount?: number;
        mlatCount?: number;
        hybridCount?: number;
        ac: RawAircraftApiRecord[];
      };
    });

    const issPromise = fetch('/api/iss', { signal: controller.signal }).then(async (res) => {
      if (!res.ok) throw new Error('ISS');
      return (await res.json()) as RawIssApiRecord;
    });

    const ijppQuery = `?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&radiusKm=${encodeURIComponent(radiusKm)}`;
    const ijppPromise = ijppFeedUrl.trim()
      ? fetch('/api/ijpp/custom', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: ijppFeedUrl.trim() }),
          signal: controller.signal,
        }).then(async (res) => {
          if (!res.ok) {
            const fallback = await fetch(`/api/ijpp${ijppQuery}`, { signal: controller.signal });
            if (!fallback.ok) throw new Error('zamudil.si');
            return (await fallback.json()) as { source: string; vehicles: RawIjppVehicle[] };
          }
          return (await res.json()) as { source: string; vehicles: RawIjppVehicle[] };
        })
      : fetch(`/api/ijpp${ijppQuery}`, { signal: controller.signal }).then(async (res) => {
          if (!res.ok) throw new Error('zamudil.si');
          return (await res.json()) as { source: string; vehicles: RawIjppVehicle[] };
        });

    const firePromise = fetch('/api/fire-gps', { signal: controller.signal }).then(async (res) => {
      if (!res.ok) throw new Error('FireApp');
      return (await res.json()) as {
        source: string;
        units: RawFireUnit[];
        tracks?: Array<{ id: string; dept: string; points: Array<[number, number]> }>;
      };
    });

    const intPromise = fetch('/api/interventions', { signal: controller.signal }).then(async (res) => {
      if (!res.ok) throw new Error('Interventions');
      return (await res.json()) as { source: string; interventions: RawIntervention[] };
    });

    const satPromise = fetch(
      `/api/satellites?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`,
      { signal: controller.signal },
    ).then(async (res) => {
      if (!res.ok) throw new Error('Satellites');
      return (await res.json()) as { satellites: RawSatellite[] };
    });

    const balloonPromise = fetch(
      `/api/balloons?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`,
      { signal: controller.signal },
    ).then(async (res) => {
      if (!res.ok) throw new Error('Balloons');
      return (await res.json()) as { balloons: RawBalloon[] };
    });

    const sensorPromise = fetch(
      `/api/sensors?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&radiusKm=${encodeURIComponent(radiusKm)}`,
      { signal: controller.signal },
    ).then(async (res) => {
      if (!res.ok) throw new Error('Sensors');
      return (await res.json()) as { sensors: RawSensor[] };
    });

    const acarsPromise = fetch(
      `/api/acars?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&radiusKm=${encodeURIComponent(radiusKm)}`,
      { signal: controller.signal },
    ).then(async (res) => {
      if (!res.ok) throw new Error('ACARS');
      return (await res.json()) as { messages: RawAcarsMessage[] };
    });

    const bulletinPromise = fetch(
      `/api/bulletins?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`,
      { signal: controller.signal },
    ).then(async (res) => {
      if (!res.ok) throw new Error('Bulletins');
      return (await res.json()) as { bulletins: RawBulletin[] };
    });

    const [
      aircraftRes,
      issRes,
      ijppRes,
      fireRes,
      intRes,
      satRes,
      balloonRes,
      sensorRes,
      acarsRes,
      bulletinRes,
    ] = await Promise.allSettled([
      aircraftPromise,
      issPromise,
      ijppPromise,
      firePromise,
      intPromise,
      satPromise,
      balloonPromise,
      sensorPromise,
      acarsPromise,
      bulletinPromise,
    ]);

    if (controller.signal.aborted) return;

    if (aircraftRes.status === 'fulfilled') {
      aircraftOk = true;
      aircraftSource = aircraftRes.value.source || 'adsb.fi';
      ognOk = Boolean(aircraftRes.value.ognOk);
      ognCount = Number(aircraftRes.value.ognCount || 0);
      mlatCount = Number(aircraftRes.value.mlatCount || 0);
      hybridCount = Number(aircraftRes.value.hybridCount || 0);
      const mapped = (aircraftRes.value.ac || [])
        .filter((ac) => showGround || ac.alt_baro !== 'ground')
        .map((ac) => mapAircraftToItem(ac, ac.sources?.join(' + ') || aircraftSource, lat, lon));
      nextItems.push(...mapped);
    } else {
      errors.push('Letalski vir nedosegljiv');
    }

    if (satRes.status === 'fulfilled' && Array.isArray(satRes.value.satellites) && satRes.value.satellites.length > 0) {
      const mappedSats = satRes.value.satellites.map((s) => mapSatelliteToItem(s));
      satCount = mappedSats.length;
      issOk = mappedSats.some((s) => s.id === 'iss-25544');
      nextItems.push(...mappedSats);
    }
    if (issRes.status === 'fulfilled' && !issOk) {
      issOk = true;
      satCount = Math.max(satCount, 1);
      nextItems.push(mapIssToItem(issRes.value, lat, lon));
    }

    if (balloonRes.status === 'fulfilled') {
      balloonOk = true;
      const mappedB = (balloonRes.value.balloons || []).map((b) => mapBalloonToItem(b));
      balloonCount = mappedB.length;
      nextItems.push(...mappedB);
    }

    if (sensorRes.status === 'fulfilled') {
      sensorOk = true;
      const mappedS = (sensorRes.value.sensors || []).map((s) => mapSensorToItem(s));
      sensorCount = mappedS.length;
      nextItems.push(...mappedS);
    }

    if (acarsRes.status === 'fulfilled') {
      acarsOk = true;
      const mappedA = (acarsRes.value.messages || []).map((m) => mapAcarsToItem(m, lat, lon));
      acarsCount = mappedA.length;
      nextItems.push(...mappedA);
    }

    if (bulletinRes.status === 'fulfilled') {
      bulletinOk = true;
      const mappedBul = (bulletinRes.value.bulletins || []).map((b) => mapBulletinToItem(b, lat, lon));
      bulletinCount = mappedBul.length;
      nextItems.push(...mappedBul);
    }

    if (ijppRes.status === 'fulfilled') {
      ijppOk = true;
      ijppSource = ijppRes.value.source || 'zamudil.si';
      const mapped = (ijppRes.value.vehicles || []).map((v) => mapIjppToItem(v, lat, lon));
      ijppCount = mapped.length;
      nextItems.push(...mapped);
    }

    if (fireRes.status === 'fulfilled') {
      fireOk = true;
      const mapped = (fireRes.value.units || []).map((u) => mapFireUnitToItem(u, lat, lon));
      fireCount = mapped.length;
      nextItems.push(...mapped);

      // Attach real FireApp GPS tracks by department / unit
      for (const tr of fireRes.value.tracks || []) {
        if (tr.points && tr.points.length >= 2) {
          trailsRef.current[`dept-${tr.dept}`] = tr.points.slice(-80);
          trailsRef.current[`fire-${tr.id}`] = tr.points.slice(-80);
        }
      }
    }

    if (intRes.status === 'fulfilled') {
      interventionsOk = true;
      const mapped = (intRes.value.interventions || []).map((iv) => mapInterventionToItem(iv, lat, lon));
      interventionsCount = mapped.length;
      nextItems.push(...mapped);

      // Check for brand-new interventions matching user's alarm watchlist
      const keywords = settings.alarmFilter
        .split(',')
        .map((k) => k.trim().toLowerCase())
        .filter(Boolean);
      if (hasLoadedRef.current) {
        for (const ivItem of mapped) {
          if (!seenIntIdsRef.current.has(ivItem.id)) {
            const hay = `${ivItem.operator} ${ivItem.model} ${ivItem.from} ${ivItem.callsign}`.toLowerCase();
            const matched = keywords.length === 0 || keywords.some((kw) => hay.includes(kw));
            if (matched) {
              setActiveAlert(ivItem);
              if (settings.soundAlarmEnabled) {
                playInterventionAlarm(true);
              }
              break;
            }
          }
        }
      }
      for (const ivItem of mapped) seenIntIdsRef.current.add(ivItem.id);
    }

    // Accumulate live rolling GPS trails for every moving entity (plus real Transitous route polylines!)
    for (const item of nextItems) {
      if (item.category === 'INT' || item.category === 'ACARS' || item.category === 'NOTAM') continue;
      if (!Number.isFinite(item.lat) || !Number.isFinite(item.lon)) continue;
      if (item.trail && item.trail.length >= 2) {
        trailsRef.current[item.id] = item.trail.slice(-48);
        continue;
      }
      const existing = trailsRef.current[item.id] ? [...trailsRef.current[item.id]] : [];
      const last = existing[existing.length - 1];
      if (!last || Math.abs(last[0] - item.lat) > 0.00012 || Math.abs(last[1] - item.lon) > 0.00012) {
        existing.push([item.lat, item.lon]);
        if (existing.length > 48) existing.shift();
        trailsRef.current[item.id] = existing;
      }
    }
    setTrails({ ...trailsRef.current });

    // Sort: active squawk emergencies first, then by distance from observer
    nextItems.sort((a, b) => {
      const aSquawkEm = a.category !== 'INT' && a.category !== 'NOTAM' && Boolean(a.emergency);
      const bSquawkEm = b.category !== 'INT' && b.category !== 'NOTAM' && Boolean(b.emergency);
      if (aSquawkEm !== bSquawkEm) return aSquawkEm ? -1 : 1;
      return a.distKm - b.distKm;
    });

    // Guarantee unique item ids across all upstream feeds for stable React keys
    const seenIds = new Set<string>();
    const uniqueItems: TelemetryItem[] = [];
    for (const item of nextItems) {
      if (seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      uniqueItems.push(item);
    }

    setItems(uniqueItems);
    setHealth({
      aircraftSource,
      aircraftOk,
      ognOk,
      ognCount,
      mlatCount,
      hybridCount,
      issOk,
      ijppSource,
      ijppOk,
      ijppCount,
      fireOk,
      fireCount,
      interventionsOk,
      interventionsCount,
      satCount,
      balloonOk,
      balloonCount,
      sensorOk,
      sensorCount,
      acarsOk,
      acarsCount,
      bulletinOk,
      bulletinCount,
      lastUpdated: Date.now(),
    });
    setErrorMessage(errors.length > 0 && !aircraftOk && !ijppOk && !fireOk ? errors.join(' · ') : null);
    setIsLoading(false);
    setIsRefreshing(false);
    hasLoadedRef.current = true;
  }, [settings]);

  // Load real rail & fire stations near observer
  useEffect(() => {
    let active = true;
    const loadStations = async () => {
      try {
        const res = await fetch(
          `/api/stations?lat=${encodeURIComponent(settings.lat)}&lon=${encodeURIComponent(settings.lon)}&radiusKm=${encodeURIComponent(settings.radiusKm)}`,
        );
        if (!res.ok) return;
        const json = (await res.json()) as {
          railStations?: Array<{ stopName: string; lat: number; lon: number }>;
          fireStations?: Array<{ name: string; lat: number; lon: number }>;
        };
        if (!active) return;
        const list: MapStation[] = [];
        for (const r of json.railStations || []) {
          list.push({ name: r.stopName, lat: r.lat, lon: r.lon, kind: 'RAIL' });
        }
        for (const f of json.fireStations || []) {
          list.push({ name: f.name, lat: f.lat, lon: f.lon, kind: 'FIRE' });
        }
        setStations(list);
      } catch {
        // Non-blocking optional map layer
      }
    };
    loadStations();
    return () => {
      active = false;
    };
  }, [settings.lat, settings.lon, settings.radiusKm]);

  // Load ISS observed trail every 30s
  useEffect(() => {
    let active = true;
    const loadTrack = async () => {
      try {
        const res = await fetch('/api/iss/track');
        if (!res.ok) return;
        const json = (await res.json()) as { points?: IssTrackPoint[] };
        if (active && Array.isArray(json.points)) setIssTrack(json.points);
      } catch {
        // Optional
      }
    };
    loadTrack();
    const timer = window.setInterval(loadTrack, 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  // Poll all live feeds every 15s
  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 15_000);
    return () => {
      window.clearInterval(timer);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [refresh]);

  const dismissAlert = useCallback(() => setActiveAlert(null), []);

  const testAlarm = useCallback(() => {
    playInterventionAlarm(true);
    setActiveAlert({
      id: `test-alarm-${Date.now()}`,
      category: 'INT',
      categoryLabel: 'Testni zvočni alarm',
      source: 'PGD Test',
      operator: settings.alarmFilter.split(',')[0]?.trim() || 'PGD Murska Sobota',
      operatorKey: 'INTERVENTION',
      callsign: 'TEST ALARM',
      reg: 'ReCO Test',
      typeCode: 'RECO',
      silhouette: 'fire-alert',
      spec: null,
      model: 'Testno proženje zvočnega in vizualnega alarma za intervencije v vašem filtru.',
      lat: settings.lat,
      lon: settings.lon,
      distKm: 0.4,
      bearingDeg: 0,
      headingDeg: null,
      altitudeM: 0,
      speedKmh: 0,
      emergency: true,
      from: 'ReCO Murska Sobota',
      to: '0,4 km',
      midLabel: 'pravkar',
      metrics: [
        { label: 'Čas poziva', value: formatTimeSl(Date.now()), tone: 'rose' },
        { label: 'Starost', value: 'pravkar', accent: true },
        { label: 'Vir', value: 'Test', tone: 'sky' },
        { label: 'Azimut', value: '—' },
      ],
      accentColor: '#ff3b5c',
      accentGlow: 'rgba(255, 59, 92, 0.35)',
      lastSeenAt: Date.now(),
    });
  }, [settings.alarmFilter, settings.lat, settings.lon]);

  return {
    items,
    issTrack,
    stations,
    trails,
    health,
    isLoading,
    isRefreshing,
    errorMessage,
    activeAlert,
    dismissAlert,
    testAlarm,
    refresh,
  };
}
