import type { AircraftSpec, SilhouetteId } from '../data/aircraftDatabase.ts';

export type TrafficMode = 'MIX' | 'AIR' | 'MIL' | 'GLID' | 'RAIL' | 'FIRE' | 'INT' | 'SAT' | 'WX' | 'ACARS' | 'NOTAM';

export type ItemCategory = 'AIR' | 'MIL' | 'GLID' | 'RAIL' | 'FIRE' | 'INT' | 'SAT' | 'WX' | 'ACARS' | 'NOTAM';

export type StageView = 'HERO' | 'MAP' | 'PIXEL';

export type SortOrder = 'DISTANCE' | 'NEWEST';

export type OperatorKey =
  | 'LUFTWAFFE'
  | 'NATO'
  | 'SLV_AF'
  | 'USAF'
  | 'MILITARY'
  | 'WIZZ'
  | 'RYANAIR'
  | 'LUFTHANSA'
  | 'AUSTRIAN'
  | 'EASYJET'
  | 'TURKISH'
  | 'KLM'
  | 'AIRFRANCE'
  | 'SWISS'
  | 'LOT'
  | 'EMIRATES'
  | 'QATAR'
  | 'CROATIA'
  | 'AIRSERBIA'
  | 'SMARTWINGS'
  | 'SUNEXPRESS'
  | 'PEGASUS'
  | 'ETIHAD'
  | 'DELTA'
  | 'BRITISH'
  | 'IBERIA'
  | 'VUELING'
  | 'EUROWINGS'
  | 'TAP'
  | 'CARGO'
  | 'SKYEXPRESS'
  | 'FINNAIR'
  | 'SAS'
  | 'VOLOTEA'
  | 'REDBULL'
  | 'GLIDER'
  | 'HELI'
  | 'PRIVATE'
  | 'AIR_DEFAULT'
  | 'IJPP_TRAIN'
  | 'IJPP_BUS'
  | 'FIRE_VEHICLE'
  | 'FIRE_USER'
  | 'INTERVENTION'
  | 'CONCORDE'
  | 'SR71'
  | 'SANTA'
  | 'UFO'
  | 'ISS'
  | 'SAT_GENERIC'
  | 'SAT_WEATHER'
  | 'SAT_GNSS'
  | 'BALLOON'
  | 'SENSOR'
  | 'ACARS_MSG'
  | 'NOTAM_MSG';

export interface TelemetryMetric {
  label: string;
  value: string;
  unit?: string;
  accent?: boolean;
  tone?: 'default' | 'sky' | 'amber' | 'rose' | 'emerald';
}

export interface TelemetryItem {
  id: string;
  category: ItemCategory;
  categoryLabel: string;
  source: string;
  simulated?: boolean;
  operator: string;
  operatorKey: OperatorKey;
  callsign: string;
  reg: string;
  typeCode: string;
  silhouette: SilhouetteId;
  spec: AircraftSpec | null;
  model: string;
  lat: number;
  lon: number;
  distKm: number;
  bearingDeg: number;
  headingDeg: number | null;
  altitudeM: number | null;
  speedKmh: number;
  squawk?: string;
  squawkNote?: string;
  emergency?: boolean;
  from: string;
  to: string;
  midLabel: string;
  metrics: [TelemetryMetric, TelemetryMetric, TelemetryMetric, TelemetryMetric];
  accentColor: string;
  accentGlow: string;
  fusionMode?: 'MLAT' | 'HYBRID' | 'FLARM' | 'ADSB';
  sources?: string[];
  receivers?: string[];
  sourceCount?: number;
  mlat?: boolean;
  confidence?: number;
  varioMs?: number | null;
  isEasterEgg?: boolean;
  lastSeenAt?: number;
  trail?: Array<[number, number]>;
  decodedDetail?: {
    kind: 'ACARS' | 'NOTAM' | 'METAR' | 'TAF' | 'SIGMET';
    badge: string;
    title: string;
    summary: string;
    raw: string;
    extraChips?: Array<{ label: string; value: string; tone?: 'emerald' | 'amber' | 'sky' | 'rose' | 'default' }>;
  };
}

export interface RadarSettings {
  lat: number;
  lon: number;
  city: string;
  radiusKm: number;
  autoRotate: boolean;
  autoRotateSec: number;
  showGround: boolean;
  showStations: boolean;
  showTrails: boolean;
  soundAlarmEnabled: boolean;
  alarmFilter: string;
  ijppFeedUrl: string;
}

export interface IssTrackPoint {
  lat: number;
  lon: number;
  timestamp: number;
}

export interface MapStation {
  name: string;
  lat: number;
  lon: number;
  kind: 'RAIL' | 'FIRE';
}

export interface FeedHealth {
  aircraftSource: string;
  aircraftOk: boolean;
  ognOk: boolean;
  ognCount: number;
  mlatCount: number;
  hybridCount: number;
  issOk: boolean;
  ijppSource: string;
  ijppOk: boolean;
  ijppCount: number;
  fireOk: boolean;
  fireCount: number;
  interventionsOk: boolean;
  interventionsCount: number;
  satCount: number;
  balloonOk: boolean;
  balloonCount: number;
  sensorOk: boolean;
  sensorCount: number;
  acarsOk: boolean;
  acarsCount: number;
  bulletinOk: boolean;
  bulletinCount: number;
  lastUpdated: number | null;
}

export interface PresetLocation {
  name: string;
  lat: number;
  lon: number;
  hint: string;
}

export interface RawAircraftApiRecord {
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
  sources?: string[];
  receivers?: string[];
  sourceCount?: number;
  fusionMode?: 'MLAT' | 'HYBRID' | 'FLARM' | 'ADSB';
  confidence?: number;
}

export interface RawIssApiRecord {
  source: string;
  fetchedAt: number;
  latitude: number;
  longitude: number;
  altitude: number;
  velocity: number;
  visibility: string;
  footprint: number;
}

export interface RawIjppVehicle {
  id: string;
  operator: string;
  callsign: string;
  unit: string;
  model: string;
  mode: 'TRAIN' | 'BUS';
  serviceType: string;
  station: string;
  platform: string;
  from: string;
  to: string;
  lat: number;
  lon: number;
  speedKmh: number;
  headingDeg: number;
  delayMin: number;
  simulated: boolean;
  sourceLabel: string;
  trail?: Array<[number, number]>;
}
