import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RefreshCw } from 'lucide-react';
import type { SortOrder, TelemetryItem, TelemetryMetric } from '../types/telemetry.ts';
import { formatDistanceSl, formatElapsedSl } from '../utils/geo.ts';

interface TelemetrySidebarProps {
  items: TelemetryItem[];
  selectedItem: TelemetryItem | null;
  selectedIndex: number;
  sortOrder: SortOrder;
  autoRotate: boolean;
  autoRotateSec: number;
  isRefreshing: boolean;
  onSelectIndex: (index: number) => void;
  onChangeSortOrder: (order: SortOrder) => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleAutoRotate: () => void;
  onRefresh: () => void;
}

function getMetricColorClass(metric: TelemetryMetric): string {
  if (metric.accent) return '';
  switch (metric.tone) {
    case 'emerald':
      return 'text-emerald-400';
    case 'amber':
      return 'text-amber-300';
    case 'sky':
      return 'text-sky-400';
    case 'rose':
      return 'text-rose-400';
    default:
      return 'text-white';
  }
}

export function TelemetrySidebar({
  items,
  selectedItem,
  selectedIndex,
  sortOrder,
  autoRotate,
  autoRotateSec,
  isRefreshing,
  onSelectIndex,
  onChangeSortOrder,
  onPrev,
  onNext,
  onToggleAutoRotate,
  onRefresh,
}: TelemetrySidebarProps) {
  const [clock, setClock] = useState(() => new Date().toLocaleTimeString('sl-SI', { hour12: false }));
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      setClock(new Date(now).toLocaleTimeString('sl-SI', { hour12: false }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const metrics: TelemetryMetric[] = selectedItem?.metrics ?? [
    { label: 'Višina', value: '—' },
    { label: 'Hitrost', value: '—', accent: true },
    { label: 'Vert. hitrost', value: '—' },
    { label: 'Azimut', value: '—' },
  ];

  return (
    <aside className="w-full lg:w-[340px] xl:w-[420px] bg-[#090f1d]/90 backdrop-blur-xl border-t lg:border-t-0 lg:border-l border-white/[0.08] p-3 sm:p-4 lg:p-5 flex flex-col justify-between shrink-0 lg:max-h-full z-20">
      {/* 100% Metric 4-cell readout grid */}
      <div className="grid grid-cols-2 gap-2 sm:gap-2.5 shrink-0">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl bg-white/[0.03] border border-white/[0.07] px-2.5 py-2 sm:px-3.5 sm:py-3 min-w-0"
          >
            <div className="text-[10px] sm:text-[11px] text-slate-400 truncate">
              {metric.label}
            </div>
            <div
              className={`font-mono-tech text-sm sm:text-xl lg:text-[26px] font-bold leading-tight mt-1 truncate ${getMetricColorClass(metric)}`}
              style={metric.accent && selectedItem ? { color: selectedItem.accentColor } : undefined}
            >
              {metric.value}
              {metric.unit && (
                <span className="text-[10px] sm:text-xs font-medium text-slate-400 ml-1">
                  {metric.unit}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Nearby traffic list */}
      <div className="mt-3 sm:mt-4 flex-1 flex flex-col min-h-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-0.5 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-semibold text-slate-300 whitespace-nowrap">
              V dosegu · <span className="font-mono-tech text-white">{items.length}</span>
            </span>
            <div
              role="group"
              aria-label="Razvrščanje seznama"
              className="inline-flex items-center p-0.5 rounded-lg bg-white/[0.05] border border-white/[0.08]"
            >
              <button
                type="button"
                onClick={() => onChangeSortOrder('DISTANCE')}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors whitespace-nowrap ${
                  sortOrder === 'DISTANCE'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Razdalja
              </button>
              <button
                type="button"
                onClick={() => onChangeSortOrder('NEWEST')}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors whitespace-nowrap ${
                  sortOrder === 'NEWEST'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Najnovejše
              </button>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onPrev}
              disabled={items.length <= 1}
              aria-label="Prejšnji zadetek"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.08] disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={items.length <= 1}
              aria-label="Naslednji zadetek"
              className="h-8 px-2 rounded-lg inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:bg-white/[0.08] disabled:opacity-30 transition-colors whitespace-nowrap"
            >
              Naslednji
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="sky-scroll space-y-1.5 overflow-y-auto flex-1 pr-1 min-h-0">
          {items.length === 0 ? (
            <div className="text-xs text-slate-500 py-6 text-center">
              Ni zadetkov za izbrani filter.
            </div>
          ) : (
            items.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                    active
                      ? 'bg-white/[0.11] border-white/25 text-white'
                      : 'bg-white/[0.02] border-white/[0.05] text-slate-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-semibold truncate">{item.operator}</span>
                      <span
                        className="font-mono-tech text-[11px] font-semibold shrink-0"
                        style={{ color: item.accentColor }}
                      >
                        {item.callsign}
                      </span>
                    </div>
                    <div
                      className={`text-[11px] text-slate-400 font-mono-tech mt-0.5 ${
                        item.category === 'INT' || item.category === 'ACARS' || item.category === 'NOTAM'
                          ? 'whitespace-normal break-words leading-snug'
                          : 'truncate'
                      }`}
                    >
                      {item.category === 'INT' || item.category === 'ACARS' || item.category === 'NOTAM'
                        ? item.model
                        : item.category === 'WX'
                          ? item.model
                          : item.category === 'FIRE'
                            ? `${item.categoryLabel} · ${item.midLabel}`
                            : `${item.reg} · ${item.metrics[1].value} km/h${
                                item.fusionMode === 'MLAT'
                                  ? ' · MLAT'
                                  : item.fusionMode === 'HYBRID' && !item.isEasterEgg
                                    ? ' · Hibrid'
                                    : item.isEasterEgg
                                      ? ' · EE'
                                      : item.category === 'RAIL'
                                        ? ` · ${item.midLabel}`
                                        : ''
                              }`}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono-tech font-bold text-white">
                      {item.distKm < 900 ? `${formatDistanceSl(item.distKm)} km` : item.category === 'NOTAM' ? 'FIR' : 'SI'}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {item.isEasterEgg
                        ? 'Easter Egg'
                        : item.category === 'MIL'
                          ? 'Vojska'
                          : item.category === 'GLID'
                            ? 'Jadralec'
                            : item.category === 'RAIL'
                              ? item.operatorKey === 'IJPP_BUS'
                                ? 'Avtobus'
                                : 'Vlak'
                              : item.category === 'FIRE'
                                ? 'Gasilci'
                                : item.category === 'INT'
                                  ? 'Interv.'
                                  : item.category === 'SAT'
                                    ? 'Satelit'
                                    : item.category === 'WX'
                                      ? item.operatorKey === 'BALLOON'
                                        ? 'Balon'
                                        : 'Senzor'
                                      : item.category === 'ACARS'
                                        ? 'ACARS'
                                        : item.category === 'NOTAM'
                                          ? item.typeCode || 'Bilten'
                                          : 'Letalo'}
                    </div>
                    {item.lastSeenAt && (
                      <div className="text-[9px] font-mono-tech text-slate-500 mt-0.5">
                        {formatElapsedSl(item.lastSeenAt, nowMs)}
                      </div>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom control strip */}
      <div className="mt-2.5 pt-2.5 border-t border-white/[0.08] flex items-center justify-between gap-2 text-xs text-slate-400 shrink-0">
        <button
          type="button"
          onClick={onToggleAutoRotate}
          className="inline-flex items-center gap-2 py-1 px-2 rounded-lg hover:bg-white/[0.06] text-slate-300 transition-colors whitespace-nowrap"
        >
          {autoRotate ? (
            <Pause className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
          ) : (
            <Play className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          )}
          <span>{autoRotate ? `Auto preklop (${autoRotateSec} s)` : 'Auto preklop pavziran'}</span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Osveži podatke zdaj"
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/[0.08] text-slate-300 hover:text-white transition-colors"
            title="Osveži zdaj (R)"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
          </button>
          <span className="font-mono-tech text-xs text-slate-300">{clock}</span>
        </div>
      </div>
    </aside>
  );
}
