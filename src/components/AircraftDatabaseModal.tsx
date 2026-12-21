import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  AIRCRAFT_DATABASE,
  CATEGORY_LABELS_SL,
  type AircraftCategory,
} from '../data/aircraftDatabase.ts';
import { formatIntSl } from '../utils/geo.ts';
import { AircraftSilhouette } from './AircraftSilhouette.tsx';

interface AircraftDatabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FILTER_CATS: Array<AircraftCategory | 'ALL'> = [
  'ALL',
  'GA',
  'BIZJET',
  'TURBOPROP',
  'NARROWBODY',
  'WIDEBODY',
  'MIL_FIGHTER',
  'MIL_TRANSPORT',
  'MIL_SUPPORT',
  'HELI',
  'UAV',
  'RAIL',
  'BUS',
  'SPACE',
];

function accentForCategory(cat: AircraftCategory): string {
  switch (cat) {
    case 'MIL_FIGHTER':
    case 'MIL_TRANSPORT':
    case 'MIL_SUPPORT':
    case 'UAV':
      return '#f59e0b';
    case 'GA':
    case 'TURBOPROP':
      return '#38bdf8';
    case 'BIZJET':
      return '#a78bfa';
    case 'HELI':
      return '#2dd4bf';
    case 'RAIL':
    case 'BUS':
      return '#06b6d4';
    case 'SPACE':
      return '#c084fc';
    default:
      return '#10b981';
  }
}

export function AircraftDatabaseModal({ isOpen, onClose }: AircraftDatabaseModalProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<AircraftCategory | 'ALL'>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AIRCRAFT_DATABASE.filter((spec) => {
      if (category !== 'ALL' && spec.category !== category) return false;
      if (!q) return true;
      return (
        spec.icao.toLowerCase().includes(q) ||
        spec.name.toLowerCase().includes(q) ||
        spec.manufacturer.toLowerCase().includes(q) ||
        (spec.aliases || []).some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aircraft-db-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl rounded-2xl bg-[#0b1120] border border-white/15 shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h3 id="aircraft-db-title" className="text-lg font-bold text-white">
              Baza letal, helikopterjev in vozil ({AIRCRAFT_DATABASE.length})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Scenske vektorske silhuete in tehnični podatki za vsak tip posebej
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zapri bazo letal"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search + category filter */}
        <div className="px-5 py-3 border-b border-white/[0.08] space-y-2.5 shrink-0 bg-[#080d1a]">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Išči po tipu ali proizvajalcu (npr. Cessna, Piper, A320, A321, F35, A400M)…"
              className="w-full rounded-xl bg-[#050811] border border-white/12 pl-9 pr-4 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sky-scroll">
            {FILTER_CATS.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.12]'
                  }`}
                >
                  {CATEGORY_LABELS_SL[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cards grid */}
        <div className="sky-scroll p-5 overflow-y-auto flex-1">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Ni zadetkov za iskani pojem.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filtered.map((spec) => {
                const accent = accentForCategory(spec.category);
                return (
                  <article
                    key={spec.icao}
                    className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-xs font-bold" style={{ color: accent }}>
                          {spec.icao}
                        </span>
                        <span className="text-[11px] text-slate-400">{spec.categorySl}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white mt-0.5 truncate">{spec.name}</h4>
                      <p className="text-[11px] text-slate-400 truncate">{spec.manufacturer}</p>
                    </div>

                    <div className="h-24 rounded-lg bg-[#050811]/70 border border-white/[0.05] px-2 py-1 flex items-center justify-center text-slate-100">
                      <AircraftSilhouette silhouette={spec.silhouette} color={accent} />
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-mono-tech text-slate-300">
                      <div>
                        <span className="text-slate-500">Razpon:</span>{' '}
                        {spec.wingspanM.toLocaleString('sl-SI')} m
                      </div>
                      <div>
                        <span className="text-slate-500">Dolžina:</span>{' '}
                        {spec.lengthM.toLocaleString('sl-SI')} m
                      </div>
                      <div>
                        <span className="text-slate-500">Hitrost:</span> {formatIntSl(spec.cruiseKmh)}{' '}
                        km/h
                      </div>
                      <div>
                        <span className="text-slate-500">Strop:</span>{' '}
                        {spec.ceilingM > 0 ? `${formatIntSl(spec.ceilingM)} m` : 'Tla'}
                      </div>
                    </div>

                    {spec.note && (
                      <p className="text-[11px] text-slate-400 leading-snug pt-1 border-t border-white/[0.06]">
                        {spec.note}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
