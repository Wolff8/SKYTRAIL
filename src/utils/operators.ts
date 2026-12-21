import type { OperatorKey, RawAircraftApiRecord } from '../types/telemetry.ts';

export interface OperatorTheme {
  key: OperatorKey;
  name: string;
  color: string;
  glow: string;
  isMilitary: boolean;
}

export const OPERATOR_THEMES: Record<OperatorKey, { color: string; glow: string; label: string }> = {
  LUFTWAFFE: { color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.30)', label: 'Luftwaffe (DE)' },
  NATO: { color: '#3b82f6', glow: 'rgba(59, 130, 246, 0.32)', label: 'NATO Force' },
  SLV_AF: { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.30)', label: 'Slovenska vojska' },
  USAF: { color: '#eab308', glow: 'rgba(234, 179, 8, 0.28)', label: 'US Air Force' },
  MILITARY: { color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.28)', label: 'Vojaški let' },
  WIZZ: { color: '#ec4899', glow: 'rgba(236, 72, 153, 0.32)', label: 'Wizz Air' },
  RYANAIR: { color: '#facc15', glow: 'rgba(250, 204, 21, 0.28)', label: 'Ryanair' },
  LUFTHANSA: { color: '#60a5fa', glow: 'rgba(96, 165, 250, 0.28)', label: 'Lufthansa' },
  AUSTRIAN: { color: '#f43f5e', glow: 'rgba(244, 63, 94, 0.30)', label: 'Austrian Airlines' },
  EASYJET: { color: '#f97316', glow: 'rgba(249, 115, 22, 0.32)', label: 'easyJet' },
  TURKISH: { color: '#ef4444', glow: 'rgba(239, 68, 68, 0.30)', label: 'Turkish Airlines' },
  KLM: { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.30)', label: 'KLM Royal Dutch' },
  AIRFRANCE: { color: '#f43f5e', glow: 'rgba(244, 63, 94, 0.26)', label: 'Air France' },
  SWISS: { color: '#ef4444', glow: 'rgba(239, 68, 68, 0.28)', label: 'Swiss International' },
  LOT: { color: '#60a5fa', glow: 'rgba(96, 165, 250, 0.28)', label: 'LOT Polish Airlines' },
  EMIRATES: { color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.28)', label: 'Emirates' },
  QATAR: { color: '#c084fc', glow: 'rgba(192, 132, 252, 0.30)', label: 'Qatar Airways' },
  CROATIA: { color: '#3b82f6', glow: 'rgba(59, 130, 246, 0.30)', label: 'Croatia Airlines' },
  AIRSERBIA: { color: '#60a5fa', glow: 'rgba(96, 165, 250, 0.28)', label: 'Air Serbia' },
  SMARTWINGS: { color: '#fb923c', glow: 'rgba(251, 146, 60, 0.28)', label: 'Smartwings' },
  SUNEXPRESS: { color: '#fbbf24', glow: 'rgba(251, 191, 36, 0.30)', label: 'SunExpress' },
  PEGASUS: { color: '#facc15', glow: 'rgba(250, 204, 21, 0.28)', label: 'Pegasus Airlines' },
  ETIHAD: { color: '#d4af37', glow: 'rgba(212, 175, 55, 0.30)', label: 'Etihad Airways' },
  DELTA: { color: '#ef4444', glow: 'rgba(239, 68, 68, 0.30)', label: 'Delta Air Lines' },
  BRITISH: { color: '#3b82f6', glow: 'rgba(59, 130, 246, 0.30)', label: 'British Airways' },
  IBERIA: { color: '#f97316', glow: 'rgba(249, 115, 22, 0.30)', label: 'Iberia' },
  VUELING: { color: '#facc15', glow: 'rgba(250, 204, 21, 0.28)', label: 'Vueling' },
  EUROWINGS: { color: '#d946ef', glow: 'rgba(217, 70, 239, 0.30)', label: 'Eurowings' },
  TAP: { color: '#22c55e', glow: 'rgba(34, 197, 94, 0.28)', label: 'TAP Air Portugal' },
  CARGO: { color: '#facc15', glow: 'rgba(250, 204, 21, 0.28)', label: 'Cargo Express' },
  SKYEXPRESS: { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.28)', label: 'Sky Express' },
  FINNAIR: { color: '#60a5fa', glow: 'rgba(96, 165, 250, 0.28)', label: 'Finnair' },
  SAS: { color: '#93c5fd', glow: 'rgba(147, 197, 253, 0.26)', label: 'SAS Scandinavian' },
  VOLOTEA: { color: '#f43f5e', glow: 'rgba(244, 63, 94, 0.28)', label: 'Volotea' },
  REDBULL: { color: '#ef4444', glow: 'rgba(239, 68, 68, 0.32)', label: 'Red Bull Air' },
  GLIDER: { color: '#34d399', glow: 'rgba(52, 211, 153, 0.32)', label: 'OGN / Jadralec' },
  HELI: { color: '#2dd4bf', glow: 'rgba(45, 212, 191, 0.28)', label: 'Helikopter' },
  PRIVATE: { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.26)', label: 'Privatni let' },
  AIR_DEFAULT: { color: '#10b981', glow: 'rgba(16, 185, 129, 0.28)', label: 'Komercialni let' },
  IJPP_TRAIN: { color: '#06b6d4', glow: 'rgba(6, 182, 212, 0.30)', label: 'SŽ / zamudil.si' },
  IJPP_BUS: { color: '#14b8a6', glow: 'rgba(20, 184, 166, 0.28)', label: 'IJPP Avtobus' },
  FIRE_VEHICLE: { color: '#ef4444', glow: 'rgba(239, 68, 68, 0.34)', label: 'Gasilsko vozilo' },
  FIRE_USER: { color: '#f97316', glow: 'rgba(249, 115, 22, 0.30)', label: 'Gasilec GPS' },
  INTERVENTION: { color: '#ff3b5c', glow: 'rgba(255, 59, 92, 0.36)', label: 'Intervencija' },
  CONCORDE: { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.38)', label: 'Concorde Supersonic' },
  SR71: { color: '#94a3b8', glow: 'rgba(56, 189, 248, 0.34)', label: 'SR-71 Blackbird' },
  SANTA: { color: '#ef4444', glow: 'rgba(250, 204, 21, 0.40)', label: 'Božiček / North Pole' },
  UFO: { color: '#22d3ee', glow: 'rgba(34, 211, 238, 0.44)', label: 'UAP / NLP' },
  ISS: { color: '#a78bfa', glow: 'rgba(167, 139, 250, 0.34)', label: 'ISS (Zarya)' },
  SAT_GENERIC: { color: '#818cf8', glow: 'rgba(129, 140, 248, 0.32)', label: 'Satelit' },
  SAT_WEATHER: { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.32)', label: 'Vremenski satelit' },
  SAT_GNSS: { color: '#facc15', glow: 'rgba(250, 204, 21, 0.30)', label: 'GNSS / Galileo' },
  BALLOON: { color: '#2dd4bf', glow: 'rgba(45, 212, 191, 0.30)', label: 'Vremenski balon' },
  SENSOR: { color: '#34d399', glow: 'rgba(52, 211, 153, 0.28)', label: 'Okoljski senzor' },
  ACARS_MSG: { color: '#a78bfa', glow: 'rgba(167, 139, 250, 0.30)', label: 'ACARS / VDL2' },
  NOTAM_MSG: { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.30)', label: 'METAR / TAF / SIGMET' },
};

const PREFIX_MAP: Array<{ prefixes: string[]; key: OperatorKey; name: string }> = [
  { prefixes: ['WZZ', 'WMT', 'WAZ', 'WUK'], key: 'WIZZ', name: 'Wizz Air' },
  { prefixes: ['RYR', 'RUK', 'MAY', 'LDM', 'LDA', 'RYS'], key: 'RYANAIR', name: 'Ryanair' },
  { prefixes: ['DLH', 'CLH', 'GEC', 'OCN', 'DLA'], key: 'LUFTHANSA', name: 'Lufthansa' },
  { prefixes: ['AUA', 'TYR'], key: 'AUSTRIAN', name: 'Austrian Airlines' },
  { prefixes: ['EZY', 'EJU', 'EZS'], key: 'EASYJET', name: 'easyJet' },
  { prefixes: ['THY', 'TKJ', 'TUI'], key: 'TURKISH', name: 'Turkish Airlines' },
  { prefixes: ['KLM', 'KLC', 'TRA'], key: 'KLM', name: 'KLM' },
  { prefixes: ['AFR', 'HOP'], key: 'AIRFRANCE', name: 'Air France' },
  { prefixes: ['SWR', 'EDW', 'SWU'], key: 'SWISS', name: 'Swiss' },
  { prefixes: ['LOT'], key: 'LOT', name: 'LOT Polish Airlines' },
  { prefixes: ['UAE'], key: 'EMIRATES', name: 'Emirates' },
  { prefixes: ['QTR', 'QQE'], key: 'QATAR', name: 'Qatar Airways' },
  { prefixes: ['CTN'], key: 'CROATIA', name: 'Croatia Airlines' },
  { prefixes: ['ASL'], key: 'AIRSERBIA', name: 'Air Serbia' },
  { prefixes: ['TVS', 'TVL'], key: 'SMARTWINGS', name: 'Smartwings' },
  { prefixes: ['SXS', 'SXD'], key: 'SUNEXPRESS', name: 'SunExpress' },
  { prefixes: ['PGT'], key: 'PEGASUS', name: 'Pegasus Airlines' },
  { prefixes: ['ETD'], key: 'ETIHAD', name: 'Etihad Airways' },
  { prefixes: ['DAL', 'DEL'], key: 'DELTA', name: 'Delta Air Lines' },
  { prefixes: ['BAW', 'CFE', 'SHT'], key: 'BRITISH', name: 'British Airways' },
  { prefixes: ['IBE', 'IBS', 'ANE'], key: 'IBERIA', name: 'Iberia' },
  { prefixes: ['VLG'], key: 'VUELING', name: 'Vueling' },
  { prefixes: ['EWG', 'EWL'], key: 'EUROWINGS', name: 'Eurowings' },
  { prefixes: ['TAP', 'PGA'], key: 'TAP', name: 'TAP Air Portugal' },
  { prefixes: ['BCS', 'DHK', 'DHL', 'FDX', 'UPS', 'CGF', 'MNB', 'TAY', 'ABR', 'SWN'], key: 'CARGO', name: 'Cargo Express' },
  { prefixes: ['SEH'], key: 'SKYEXPRESS', name: 'Sky Express' },
  { prefixes: ['FIN'], key: 'FINNAIR', name: 'Finnair' },
  { prefixes: ['SAS', 'SZS'], key: 'SAS', name: 'SAS' },
  { prefixes: ['VOE'], key: 'VOLOTEA', name: 'Volotea' },
  { prefixes: ['RBL', 'XRB'], key: 'REDBULL', name: 'Red Bull' },
];

export function resolveAircraftOperator(ac: RawAircraftApiRecord): OperatorTheme {
  const cs = (ac.flight || '').trim().toUpperCase();
  const reg = (ac.r || '').trim().toUpperCase();
  const owner = (ac.ownOp || '').trim();
  const desc = (ac.desc || '').toUpperCase();
  const cat = (ac.category || '').toUpperCase();

  // Open Glider Network / Sailplanes
  if (ac.isGlider || ac.t === 'GLID' || cat === 'B1' || desc.includes('GLIDER') || desc.includes('SAILPLANE') || desc.includes('PARAGLIDER')) {
    const t = OPERATOR_THEMES.GLIDER;
    return { key: 'GLIDER', name: owner || 'Open Glider Network', color: t.color, glow: t.glow, isMilitary: false };
  }

  const dbMilitary = Boolean(ac.dbFlags && (ac.dbFlags & 1));

  if (cs.startsWith('GAF') || reg.startsWith('54+') || reg.startsWith('30+') || reg.startsWith('10+') || reg.startsWith('15+')) {
    const t = OPERATOR_THEMES.LUFTWAFFE;
    return { key: 'LUFTWAFFE', name: owner || t.label, color: t.color, glow: t.glow, isMilitary: true };
  }
  if (cs.startsWith('NATO') || reg.startsWith('LX-N')) {
    const t = OPERATOR_THEMES.NATO;
    return { key: 'NATO', name: owner || t.label, color: t.color, glow: t.glow, isMilitary: true };
  }
  if (cs.startsWith('SLV') || (dbMilitary && reg.startsWith('S5-'))) {
    const t = OPERATOR_THEMES.SLV_AF;
    return { key: 'SLV_AF', name: owner || t.label, color: t.color, glow: t.glow, isMilitary: true };
  }
  if (cs.startsWith('RCH') || cs.startsWith('SAM') || cs.startsWith('HKY') || cs.startsWith('CNV') || cs.startsWith('LAGR')) {
    const t = OPERATOR_THEMES.USAF;
    return { key: 'USAF', name: owner || t.label, color: t.color, glow: t.glow, isMilitary: true };
  }
  if (dbMilitary || cs.startsWith('HUAF') || cs.startsWith('HRZ') || cs.startsWith('IAM') || cs.startsWith('PLF') || cs.startsWith('BAF') || cs.startsWith('FAF')) {
    const t = OPERATOR_THEMES.MILITARY;
    return { key: 'MILITARY', name: owner || 'Vojaško letalo', color: t.color, glow: t.glow, isMilitary: true };
  }

  for (const rule of PREFIX_MAP) {
    if (rule.prefixes.some((p) => cs.startsWith(p))) {
      const t = OPERATOR_THEMES[rule.key];
      return { key: rule.key, name: owner && rule.key === 'CARGO' ? owner : rule.name, color: t.color, glow: t.glow, isMilitary: false };
    }
  }

  // Fallback match by ownOp text if callsign prefix wasn't recognized
  const ownerUp = owner.toUpperCase();
  if (ownerUp.includes('LUFTHANSA')) return { key: 'LUFTHANSA', name: 'Lufthansa', ...OPERATOR_THEMES.LUFTHANSA, isMilitary: false };
  if (ownerUp.includes('RYANAIR')) return { key: 'RYANAIR', name: 'Ryanair', ...OPERATOR_THEMES.RYANAIR, isMilitary: false };
  if (ownerUp.includes('WIZZ')) return { key: 'WIZZ', name: 'Wizz Air', ...OPERATOR_THEMES.WIZZ, isMilitary: false };
  if (ownerUp.includes('AUSTRIAN')) return { key: 'AUSTRIAN', name: 'Austrian Airlines', ...OPERATOR_THEMES.AUSTRIAN, isMilitary: false };
  if (ownerUp.includes('EMIRATES')) return { key: 'EMIRATES', name: 'Emirates', ...OPERATOR_THEMES.EMIRATES, isMilitary: false };
  if (ownerUp.includes('QATAR')) return { key: 'QATAR', name: 'Qatar Airways', ...OPERATOR_THEMES.QATAR, isMilitary: false };
  if (ownerUp.includes('RED BULL')) return { key: 'REDBULL', name: 'Red Bull Air', ...OPERATOR_THEMES.REDBULL, isMilitary: false };
  if (ownerUp.includes('DHL') || ownerUp.includes('CARGO')) return { key: 'CARGO', name: owner, ...OPERATOR_THEMES.CARGO, isMilitary: false };

  if (cat === 'A7' || desc.includes('HELI') || desc.includes('EC135') || desc.includes('AW139') || desc.includes('BELL ') || ac.ognType === 3) {
    const t = OPERATOR_THEMES.HELI;
    return { key: 'HELI', name: owner || 'Helikopter', color: t.color, glow: t.glow, isMilitary: false };
  }

  if (!cs || cs === reg || (cs.length <= 5 && /^[A-Z0-9-]+$/.test(cs) && (reg.startsWith('S5-') || reg.startsWith('OE-') || reg.startsWith('D-') || reg.startsWith('N') || reg.startsWith('9A-')))) {
    const t = OPERATOR_THEMES.PRIVATE;
    return { key: 'PRIVATE', name: owner || 'Privatno letalo', color: t.color, glow: t.glow, isMilitary: false };
  }

  const t = OPERATOR_THEMES.AIR_DEFAULT;
  const fallbackName = owner || (cs.length >= 3 ? `${cs.slice(0, 3)} Let` : 'Komercialno letalo');
  return { key: 'AIR_DEFAULT', name: fallbackName, color: t.color, glow: t.glow, isMilitary: false };
}
