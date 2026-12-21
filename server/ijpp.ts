/**
 * IJPP / Slovenske železnice (SŽ) adapter module.
 *
 * Tukaj lahko priklopiš svoj dejanski GTFS-RT ali JSON endpoint za vlake in avtobuse
 * (npr. preko okoljske spremenljivke IJPP_FEED_URL ali prek lastnega URL-ja v nastavitvah).
 * Dokler zunanji vir ni nastavljen, modul generira časovno usklajeno simulirano tablo
 * za Mursko Soboto, Hodoš, Maribor in Ljubljano, z realističnimi koordinatami postaj in linij.
 */

export interface IjppVehiclePayload {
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
}

interface TransitCorridor {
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
  speedKmh: number;
  waypoints: Array<[number, number]>;
  cycleMinutes: number;
  phaseOffset: number;
}

const CORRIDORS: TransitCorridor[] = [
  {
    id: 'sz-ic-517',
    operator: 'SŽ · IC 517 Mura',
    callsign: 'IC 517',
    unit: 'SŽ 310 / 510',
    model: 'InterCity vlak · Stadler FLIRT',
    mode: 'TRAIN',
    serviceType: 'IC VLAK',
    station: 'Murska Sobota',
    platform: 'Tir 2',
    from: 'HODOŠ',
    to: 'LJUBLJANA',
    speedKmh: 112,
    waypoints: [
      [46.8241, 16.3228], // Hodoš
      [46.7544, 16.2456], // Mačkovci
      [46.6625, 16.1664], // Murska Sobota
      [46.5194, 16.0772], // Ljutomer / Ormož smer
      [46.4214, 15.8705], // Ptuj
      [46.3924, 15.6542], // Pragersko
      [46.2309, 15.2604], // Celje
      [46.0582, 14.5094], // Ljubljana
    ],
    cycleMinutes: 110,
    phaseOffset: 0.24,
  },
  {
    id: 'sz-ec-246',
    operator: 'SŽ · EC 246 Citadella',
    callsign: 'EC 246',
    unit: 'SŽ 541 · Taurus',
    model: 'EuroCity mednarodni vlak',
    mode: 'TRAIN',
    serviceType: 'EC VLAK',
    station: 'Murska Sobota',
    platform: 'Tir 1',
    from: 'LJUBLJANA',
    to: 'BUDIMPEŠTA',
    speedKmh: 120,
    waypoints: [
      [46.0582, 14.5094], // Ljubljana
      [46.2309, 15.2604], // Celje
      [46.3924, 15.6542], // Pragersko
      [46.4214, 15.8705], // Ptuj
      [46.6625, 16.1664], // Murska Sobota
      [46.8241, 16.3228], // Hodoš
      [46.8428, 16.8416], // Zalaegerszeg
    ],
    cycleMinutes: 125,
    phaseOffset: 0.62,
  },
  {
    id: 'sz-lpv-4402',
    operator: 'SŽ · LP 4402 Pomurje',
    callsign: 'LP 4402',
    unit: 'SŽ 610',
    model: 'Potniški vlak · Stadler FLIRT',
    mode: 'TRAIN',
    serviceType: 'LP VLAK',
    station: 'Murska Sobota',
    platform: 'Tir 3',
    from: 'MURSKA SOBOTA',
    to: 'MARIBOR',
    speedKmh: 84,
    waypoints: [
      [46.6625, 16.1664], // Murska Sobota
      [46.5194, 16.0772], // Ljutomer
      [46.4106, 16.1536], // Ormož
      [46.4214, 15.8705], // Ptuj
      [46.3924, 15.6542], // Pragersko
      [46.5579, 15.6579], // Maribor
    ],
    cycleMinutes: 72,
    phaseOffset: 0.14,
  },
  {
    id: 'ijpp-bus-ms-mb',
    operator: 'Arriva / IJPP · Linija MS–MB',
    callsign: 'IJPP 4201',
    unit: 'MB · Iveco Crossway',
    model: 'Medkrajevni avtobus (A5)',
    mode: 'BUS',
    serviceType: 'IJPP BUS',
    station: 'Murska Sobota AP',
    platform: 'Peron 4',
    from: 'MURSKA SOBOTA',
    to: 'MARIBOR AP',
    speedKmh: 88,
    waypoints: [
      [46.6612, 16.1652], // MS AP
      [46.6194, 15.9896], // Sv. Jurij / Cerkvenjak
      [46.5782, 15.8336], // Lenart
      [46.5576, 15.6455], // Maribor AP
    ],
    cycleMinutes: 56,
    phaseOffset: 0.45,
  },
  {
    id: 'sz-ics-21',
    operator: 'SŽ · ICS 21 Pohorje',
    callsign: 'ICS 21',
    unit: 'SŽ 310 Pendolino',
    model: 'InterCity Slovenia · hitri vlak',
    mode: 'TRAIN',
    serviceType: 'ICS VLAK',
    station: 'Ljubljana',
    platform: 'Tir 4',
    from: 'MARIBOR',
    to: 'LJUBLJANA',
    speedKmh: 138,
    waypoints: [
      [46.5579, 15.6579], // Maribor
      [46.3924, 15.6542], // Pragersko
      [46.2309, 15.2604], // Celje
      [46.1538, 15.0522], // Trbovlje
      [46.0582, 14.5094], // Ljubljana
    ],
    cycleMinutes: 86,
    phaseOffset: 0.58,
  },
];

function computeHeading(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function interpolateCorridor(corridor: TransitCorridor, nowMs: number) {
  const cycleMs = corridor.cycleMinutes * 60 * 1000;
  const raw = ((nowMs / cycleMs) + corridor.phaseOffset) % 2;
  const forward = raw < 1;
  const progress = forward ? raw : 2 - raw;

  const pts = corridor.waypoints;
  const segCount = pts.length - 1;
  const scaled = progress * segCount;
  const segIdx = Math.min(segCount - 1, Math.floor(scaled));
  const t = scaled - segIdx;

  const a = pts[segIdx];
  const b = pts[segIdx + 1];
  const lat = a[0] + (b[0] - a[0]) * t;
  const lon = a[1] + (b[1] - a[1]) * t;

  const headingDeg = forward
    ? computeHeading(a[0], a[1], b[0], b[1])
    : computeHeading(b[0], b[1], a[0], a[1]);

  const from = forward ? corridor.from : corridor.to;
  const to = forward ? corridor.to : corridor.from;

  return { lat, lon, headingDeg, from, to };
}

export function buildSimulatedIjppBoard(nowMs: number = Date.now()): IjppVehiclePayload[] {
  const minuteBucket = Math.floor(nowMs / (60 * 1000));
  return CORRIDORS.map((corridor, idx) => {
    const pos = interpolateCorridor(corridor, nowMs);
    // Deterministic gentle schedule jitter (0–3 min)
    const delayMin = (minuteBucket + idx * 7) % 11 === 0 ? 3 : (minuteBucket + idx * 3) % 9 === 0 ? 1 : 0;
    const speedJitter = Math.round(Math.sin(nowMs / 18000 + idx) * 6);

    return {
      id: corridor.id,
      operator: corridor.operator,
      callsign: corridor.callsign,
      unit: corridor.unit,
      model: corridor.model,
      mode: corridor.mode,
      serviceType: corridor.serviceType,
      station: corridor.station,
      platform: corridor.platform,
      from: pos.from,
      to: pos.to,
      lat: pos.lat,
      lon: pos.lon,
      speedKmh: Math.max(0, corridor.speedKmh + speedJitter),
      headingDeg: Math.round(pos.headingDeg),
      delayMin,
      simulated: true,
      sourceLabel: 'IJPP · Demo vozni red',
    };
  });
}

/**
 * Normalizes an external JSON array (if user configures IJPP_FEED_URL) into IjppVehiclePayload[].
 * Supported object shape:
 * { id, operator, callsign, unit?, model?, mode?: 'TRAIN'|'BUS', station?, platform?, from, to, lat, lon, speedKmh?, headingDeg?, delayMin? }
 */
export function normalizeExternalIjpp(raw: unknown, sourceLabel: string): IjppVehiclePayload[] {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray((raw as { vehicles?: unknown }).vehicles)
      ? (raw as { vehicles: unknown[] }).vehicles
      : raw && typeof raw === 'object' && Array.isArray((raw as { data?: unknown }).data)
        ? (raw as { data: unknown[] }).data
        : [];

  const result: IjppVehiclePayload[] = [];
  for (let i = 0; i < Math.min(list.length, 60); i++) {
    const entry = list[i];
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;
    const lat = Number(item.lat ?? item.latitude);
    const lon = Number(item.lon ?? item.lng ?? item.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) continue;

    const callsign = String(item.callsign ?? item.line ?? item.id ?? `IJPP ${i + 1}`).slice(0, 24);
    const mode = String(item.mode ?? '').toUpperCase() === 'BUS' ? 'BUS' : 'TRAIN';

    result.push({
      id: String(item.id ?? `ext-${i}-${callsign}`).slice(0, 64),
      operator: String(item.operator ?? (mode === 'BUS' ? 'IJPP Avtobus' : 'SŽ Potniški promet')).slice(0, 64),
      callsign,
      unit: String(item.unit ?? item.vehicleId ?? (mode === 'BUS' ? 'IJPP BUS' : 'SŽ')).slice(0, 32),
      model: String(item.model ?? (mode === 'BUS' ? 'Medkrajevni avtobus' : 'Potniški vlak')).slice(0, 64),
      mode,
      serviceType: String(item.serviceType ?? (mode === 'BUS' ? 'IJPP BUS' : 'VLAK')).slice(0, 20),
      station: String(item.station ?? item.stop ?? 'Postaja v bližini').slice(0, 48),
      platform: String(item.platform ?? item.track ?? '').slice(0, 20),
      from: String(item.from ?? item.origin ?? 'ODHOD').slice(0, 32),
      to: String(item.to ?? item.destination ?? 'CILJ').slice(0, 32),
      lat,
      lon,
      speedKmh: Math.max(0, Math.min(350, Number(item.speedKmh ?? item.speed ?? 0) || 0)),
      headingDeg: ((Number(item.headingDeg ?? item.heading ?? 0) || 0) % 360 + 360) % 360,
      delayMin: Math.max(0, Math.min(240, Math.round(Number(item.delayMin ?? item.delay ?? 0) || 0))),
      simulated: false,
      sourceLabel,
    });
  }
  return result;
}
