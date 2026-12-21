import type { TelemetryItem } from '../types/telemetry.ts';
import { lookupAircraftSpec } from './aircraftDatabase.ts';
import { OPERATOR_THEMES } from '../utils/operators.ts';

export type EasterEggId = 'CONCORDE' | 'SR71' | 'SANTA' | 'UFO' | 'REDBULL';

export const EASTER_EGG_ORDER: EasterEggId[] = ['CONCORDE', 'SR71', 'SANTA', 'UFO', 'REDBULL'];

export function buildEasterEggItem(
  eggId: EasterEggId,
  observerLat: number,
  observerLon: number,
): TelemetryItem {
  const offsetLat = observerLat + 0.04;
  const offsetLon = observerLon + 0.05;

  switch (eggId) {
    case 'CONCORDE': {
      const theme = OPERATOR_THEMES.CONCORDE;
      return {
        id: 'easter-concorde',
        category: 'AIR',
        categoryLabel: 'Easter Egg · Nadzvočni',
        source: 'Simulacija (EE)',
        simulated: true,
        isEasterEgg: true,
        operator: 'Air France / British Airways',
        operatorKey: 'CONCORDE',
        callsign: 'SPEEDBIRD 001',
        reg: 'G-BOAC',
        typeCode: 'CONC',
        silhouette: 'concorde',
        spec: lookupAircraftSpec('CONC', 'CONCORDE', 'AIR', 'CONCORDE'),
        model: 'Aérospatiale/BAC Concorde · Mach 2,02',
        lat: offsetLat,
        lon: offsetLon,
        distKm: 6.8,
        bearingDeg: 42,
        headingDeg: 278,
        altitudeM: 18300,
        speedKmh: 2179,
        from: 'LHR (London)',
        to: 'JFK (New York)',
        midLabel: 'Nadzvočni prelet · M 2,02',
        metrics: [
          { label: 'Višina', value: '18.300', unit: 'm' },
          { label: 'Hitrost', value: '2.179', unit: 'km/h', accent: true },
          { label: 'Mach', value: '2,02', unit: 'M', tone: 'sky' },
          { label: 'Azimut', value: '42° SV' },
        ],
        accentColor: theme.color,
        accentGlow: theme.glow,
        fusionMode: 'HYBRID',
        sources: ['Easter Egg'],
        confidence: 100,
      };
    }

    case 'SR71': {
      const theme = OPERATOR_THEMES.SR71;
      return {
        id: 'easter-sr71',
        category: 'MIL',
        categoryLabel: 'Easter Egg · Skunk Works',
        source: 'Simulacija (EE)',
        simulated: true,
        isEasterEgg: true,
        operator: 'Lockheed Skunk Works',
        operatorKey: 'SR71',
        callsign: 'ASPEN 20',
        reg: '61-7972',
        typeCode: 'SR71',
        silhouette: 'sr71',
        spec: lookupAircraftSpec('SR71', 'BLACKBIRD', 'MIL', 'SR71'),
        model: 'SR-71 Blackbird · Mach 3,24',
        lat: offsetLat + 0.02,
        lon: offsetLon - 0.03,
        distKm: 4.9,
        bearingDeg: 318,
        headingDeg: 112,
        altitudeM: 25900,
        speedKmh: 3530,
        from: 'Beale AFB',
        to: 'Prelet nad Prekmurjem',
        midLabel: 'Mach 3,24 · Stratosfera',
        metrics: [
          { label: 'Višina', value: '25.900', unit: 'm' },
          { label: 'Hitrost', value: '3.530', unit: 'km/h', accent: true },
          { label: 'Temperatura', value: '+316', unit: '°C', tone: 'amber' },
          { label: 'Azimut', value: '318° SZ' },
        ],
        accentColor: theme.color,
        accentGlow: theme.glow,
        fusionMode: 'MLAT',
        sources: ['Easter Egg'],
        confidence: 100,
      };
    }

    case 'SANTA': {
      const theme = OPERATOR_THEMES.SANTA;
      return {
        id: 'easter-santa',
        category: 'AIR',
        categoryLabel: 'Easter Egg · Praznični',
        source: 'Severni tečaj',
        simulated: true,
        isEasterEgg: true,
        operator: 'Božičkov ekspres',
        operatorKey: 'SANTA',
        callsign: 'SANTA 1',
        reg: 'HO-HO-1',
        typeCode: 'SLEIGH',
        silhouette: 'santa-sleigh',
        spec: null,
        model: 'Turbo sani z 9 jeleni (Rudolf spredaj)',
        lat: offsetLat - 0.02,
        lon: offsetLon + 0.01,
        distKm: 1.2,
        bearingDeg: 15,
        headingDeg: 180,
        altitudeM: 12500,
        speedKmh: 9850,
        from: 'Rovaniemi (NP)',
        to: 'Murska Sobota',
        midLabel: 'Dostava daril v teku',
        metrics: [
          { label: 'Višina', value: '12.500', unit: 'm' },
          { label: 'Hitrost', value: '9.850', unit: 'km/h', accent: true },
          { label: 'Jeleni', value: '9 / 9', tone: 'emerald' },
          { label: 'Azimut', value: '15° S' },
        ],
        accentColor: theme.color,
        accentGlow: theme.glow,
        fusionMode: 'HYBRID',
        sources: ['NORAD Track'],
        confidence: 100,
      };
    }

    case 'UFO': {
      const theme = OPERATOR_THEMES.UFO;
      return {
        id: 'easter-ufo',
        category: 'SAT',
        categoryLabel: 'Easter Egg · UAP / NLP',
        source: 'MLAT Anomalija',
        simulated: true,
        isEasterEgg: true,
        operator: 'Neznani leteči predmet',
        operatorKey: 'UFO',
        callsign: 'UAP-X1',
        reg: 'AREA-51',
        typeCode: 'UAP',
        silhouette: 'ufo-saucer',
        spec: null,
        model: 'Kovinski disk · Brez transponderja',
        lat: offsetLat + 0.01,
        lon: offsetLon - 0.06,
        distKm: 3.4,
        bearingDeg: 274,
        headingDeg: 45,
        altitudeM: 19400,
        speedKmh: 42000,
        squawk: '7700',
        squawkNote: 'Neznani signal',
        from: 'Orbita ???',
        to: 'Prekmurje',
        midLabel: 'Tiha gravitacijska levitacija',
        metrics: [
          { label: 'Višina', value: '19.400', unit: 'm' },
          { label: 'Hitrost', value: '42.000', unit: 'km/h', accent: true },
          { label: 'Signal', value: 'TDOA ?', tone: 'sky' },
          { label: 'Azimut', value: '274° Z' },
        ],
        accentColor: theme.color,
        accentGlow: theme.glow,
        fusionMode: 'MLAT',
        sources: ['MLAT Anomalija'],
        confidence: 99,
      };
    }

    case 'REDBULL': {
      const theme = OPERATOR_THEMES.REDBULL;
      return {
        id: 'easter-redbull',
        category: 'AIR',
        categoryLabel: 'Easter Egg · Akrobatski',
        source: 'Simulacija (EE)',
        simulated: true,
        isEasterEgg: true,
        operator: 'Red Bull Air Race',
        operatorKey: 'REDBULL',
        callsign: 'BULL 540',
        reg: 'OE-ARB',
        typeCode: 'E540',
        silhouette: 'edge540',
        spec: lookupAircraftSpec('E540', 'EDGE 540', 'AIR', 'REDBULL'),
        model: 'Zivko Edge 540 · Akrobatski prelet',
        lat: offsetLat - 0.01,
        lon: offsetLon - 0.01,
        distKm: 2.1,
        bearingDeg: 145,
        headingDeg: 65,
        altitudeM: 320,
        speedKmh: 410,
        from: 'LJSB / Sobota',
        to: 'Pyloni nad Muro',
        midLabel: '+10 G obrat · Dimna sled',
        metrics: [
          { label: 'Višina', value: '320', unit: 'm' },
          { label: 'Hitrost', value: '410', unit: 'km/h', accent: true },
          { label: 'Obremenitev', value: '+10,2', unit: 'G', tone: 'rose' },
          { label: 'Azimut', value: '145° JV' },
        ],
        accentColor: theme.color,
        accentGlow: theme.glow,
        fusionMode: 'FLARM',
        sources: ['Easter Egg'],
        confidence: 100,
      };
    }
  }
}
