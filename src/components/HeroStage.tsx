import { useEffect, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, Grid3x3, Map as MapIcon, Radar } from 'lucide-react';
import type { IssTrackPoint, MapStation, RadarSettings, StageView, TelemetryItem } from '../types/telemetry.ts';
import { formatDistanceSl, formatElapsedSl, formatTimeSl } from '../utils/geo.ts';
import { OperatorLogo } from './OperatorLogo.tsx';
import { AircraftSilhouette } from './AircraftSilhouette.tsx';
import { LiveRadarMap } from './LiveRadarMap.tsx';
import { PixelMatrixBoard } from './PixelMatrixBoard.tsx';

interface HeroStageProps {
  item: TelemetryItem | null;
  selectedIndex?: number;
  filteredItems: TelemetryItem[];
  stations: MapStation[];
  trails: Record<string, Array<[number, number]>>;
  settings: RadarSettings;
  issTrack: IssTrackPoint[];
  stageView: StageView;
  isLoading: boolean;
  errorMessage: string | null;
  onChangeView: (view: StageView) => void;
  onSelectItem: (item: TelemetryItem) => void;
  onToggleTrails?: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function HeroStage({
  item,
  selectedIndex = 0,
  filteredItems,
  stations,
  trails,
  settings,
  issTrack,
  stageView,
  isLoading,
  errorMessage,
  onChangeView,
  onSelectItem,
  onToggleTrails,
  onPrev,
  onNext,
}: HeroStageProps) {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const lastSeenElapsed = item?.lastSeenAt ? formatElapsedSl(item.lastSeenAt, nowMs) : '';
  const lastSeenTime = item?.lastSeenAt ? formatTimeSl(item.lastSeenAt) : '';

  const silhouetteCue = (() => {
    switch (item?.silhouette) {
      case 'diamond-twin':
        return 'DA42: visok T-rep · 2× Austro dizel · panoramska kabina';
      case 'a319':
      case 'a320':
      case 'a321':
        return 'Airbus: zaobljen nos · Sharklet · ravna repna korenina';
      case 'a330':
        return 'Airbus A330: visok kotni winglet · raven nos';
      case 'a350':
        return 'Airbus A350: črna maska · ukrivljen scimitar';
      case 'a380':
        return 'Airbus A380: dvojna paluba po celi dolžini · 4 motorji';
      case 'b737':
        return 'Boeing 737: oster nos · dorzalna plavut · Split Scimitar';
      case 'b747':
        return 'Boeing 747: zgornja grba · 4 motorji';
      case 'b777-787':
        return 'Boeing 777/787: nazobčani chevron motorji · rezani konec repa';
      case 'train-ics':
        return 'SŽ 310 Pendolino · nagibni hitri vlak · aerodinamični nos';
      case 'train-flirt':
        return 'SŽ 510/610 Stadler FLIRT · nizkopodni · strešni moduli';
      case 'train-desiro':
        return 'SŽ 312 Siemens Desiro · zaobljeno čelo · rdeče-srebrn';
      case 'train-dmu':
        return 'SŽ 713/813 Zelenec · dizelski DMU · brez odjemnika toka';
      case 'train-ec':
        return 'SŽ 541 Taurus + EC vagoni · mednarodna lokomotiva';
      case 'bus-flixbus':
        return 'FlixBus Coach · visoki turistični avtobus · zeleno-oranžen';
      case 'bus-ijpp':
        return 'IJPP avtobus · nizkopodni linijski · LED prikazovalnik';
      default:
        return null;
    }
  })();

  const handleTouchStart = (e: TouchEvent<HTMLElement>) => {
    if (stageView !== 'HERO') return;
    const t = e.touches[0];
    touchStartRef.current = t ? { x: t.clientX, y: t.clientY } : null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLElement>) => {
    if (stageView !== 'HERO' || !touchStartRef.current) return;
    const t = e.changedTouches[0];
    if (!t) {
      touchStartRef.current = null;
      return;
    }
    const deltaX = t.clientX - touchStartRef.current.x;
    const deltaY = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    // Trigger horizontal target swipe ONLY when clearly horizontal so vertical mobile scroll works freely
    if (Math.abs(deltaX) > 64 && Math.abs(deltaX) > Math.abs(deltaY) * 1.6) {
      if (deltaX < 0) onNext();
      else onPrev();
    }
  };

  return (
    <section
      className="relative flex-none lg:flex-1 flex flex-col justify-between gap-4 p-4 sm:p-6 lg:p-8 xl:p-10 lg:min-h-0 lg:overflow-hidden radar-grid"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Subtle concentric radar range rings in Hero mode */}
      {stageView === 'HERO' && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          aria-hidden="true"
        >
          <div className="relative w-[min(78vw,620px)] h-[min(78vw,620px)] opacity-55">
            <div className="absolute inset-0 rounded-full border border-white/[0.04]" />
            <div className="absolute inset-[16%] rounded-full border border-white/[0.045]" />
            <div className="absolute inset-[34%] rounded-full border border-white/[0.055]" />
            <div className="absolute inset-0 rounded-full radar-sweep opacity-25" />
          </div>
        </div>
      )}

      {/* Top row: Unboxed metadata + View switcher + Distance */}
      <div className="relative z-10 flex items-start justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-[13px] text-slate-300">
            <span className="font-semibold text-white">
              {item ? item.categoryLabel : isLoading ? 'Iskanje prometa' : 'Ni aktivnih tarč'}
            </span>
            {item && (
              <>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="font-mono-tech text-slate-400 text-[11px] sm:text-xs">
                  {item.source}
                </span>
              </>
            )}
            {item?.fusionMode === 'MLAT' && (
              <>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="font-mono-tech text-sky-300 text-[11px] font-semibold">
                  MLAT{item.confidence ? ` ${item.confidence}%` : ''}
                </span>
              </>
            )}
            {item?.fusionMode === 'HYBRID' && !item.isEasterEgg && (
              <>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="font-mono-tech text-emerald-300 text-[11px] font-semibold">
                  Hibrid ({item.sourceCount ?? 2}×)
                </span>
              </>
            )}
            {item?.fusionMode === 'FLARM' && !item.isEasterEgg && (
              <>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="font-mono-tech text-teal-300 text-[11px] font-semibold">
                  OGN / FLARM
                </span>
              </>
            )}
            {item?.isEasterEgg ? (
              <>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-fuchsia-300 text-[11px] font-semibold">Easter Egg</span>
              </>
            ) : item?.simulated ? (
              <>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-amber-300/90 text-[11px] font-medium">Simulacija</span>
              </>
            ) : null}
            {item && lastSeenElapsed && (
              <>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span
                  className="font-mono-tech text-[11px] text-slate-300"
                  title={lastSeenTime ? `Zadnja zaznava: ${lastSeenTime}` : undefined}
                >
                  {lastSeenElapsed}
                  {lastSeenTime ? ` (${lastSeenTime})` : ''}
                </span>
              </>
            )}
          </div>

          <div className="mt-2 inline-flex items-center gap-1 p-0.5 rounded-lg bg-white/[0.06] border border-white/[0.1]">
            <button
              type="button"
              onClick={() => onChangeView('HERO')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                stageView === 'HERO'
                  ? 'bg-white/[0.16] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Radar className="w-3.5 h-3.5" aria-hidden="true" />
              Tabla
            </button>
            <button
              type="button"
              onClick={() => onChangeView('MAP')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                stageView === 'MAP'
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
              Zemljevid
            </button>
            <button
              type="button"
              onClick={() => onChangeView('PIXEL')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                stageView === 'PIXEL'
                  ? 'bg-sky-400 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Grid3x3 className="w-3.5 h-3.5" aria-hidden="true" />
              LED
            </button>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[11px] text-slate-400">
            {item?.category === 'INT' && item.distKm >= 900 ? 'Območje' : 'Razdalja'}
          </div>
          <div className="font-mono-tech text-2xl sm:text-4xl font-bold leading-none text-white mt-0.5">
            {item
              ? item.category === 'INT' && item.distKm >= 900
                ? 'SI'
                : formatDistanceSl(item.distKm)
              : '—'}
            {(!item || !(item.category === 'INT' && item.distKm >= 900)) && (
              <span className="text-xs sm:text-sm font-medium text-slate-400 ml-1">km</span>
            )}
          </div>
        </div>
      </div>

      {/* Center focal stage */}
      {stageView === 'MAP' ? (
        <div className="relative z-10 h-[360px] sm:h-[420px] lg:h-auto lg:flex-1 lg:min-h-[260px]">
          <div className="absolute inset-0">
            <LiveRadarMap
              settings={settings}
              items={filteredItems}
              stations={stations}
              trails={trails}
              selectedId={item?.id ?? null}
              issTrack={issTrack}
              onSelectItem={(selected) => onSelectItem(selected)}
              onToggleTrails={onToggleTrails}
            />
          </div>
        </div>
      ) : stageView === 'PIXEL' ? (
        <div className="relative z-10 lg:my-auto flex flex-col items-center justify-center py-3 sm:py-5">
          <PixelMatrixBoard
            item={item}
            index={selectedIndex}
            total={filteredItems.length}
            compact
          />
        </div>
      ) : (
        <div className="relative z-10 lg:my-auto flex flex-col items-center justify-center text-center py-2 sm:py-3">
          {filteredItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={onPrev}
                aria-label="Prejšnja tarča"
                className="hidden sm:flex items-center justify-center absolute left-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.08] text-slate-300 hover:text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Naslednja tarča"
                className="hidden sm:flex items-center justify-center absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.08] text-slate-300 hover:text-white transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {item ? (
            <div key={item.id} className="animate-float-in flex flex-col items-center max-w-2xl w-full px-1 sm:px-2">
              <div
                className="logo-float w-40 h-20 sm:w-52 sm:h-28 lg:w-64 lg:h-36 flex items-center justify-center mb-3 shrink-0"
                style={{ filter: `drop-shadow(0 0 32px ${item.accentGlow})` }}
              >
                <OperatorLogo operatorKey={item.operatorKey} className="w-full h-full object-contain" />
              </div>

              <h2
                className="text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {item.operator}
              </h2>

              <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 mt-1 font-mono-tech">
                <span
                  className="text-base sm:text-xl font-bold"
                  style={{ color: item.accentColor }}
                >
                  {item.callsign}
                </span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-sm sm:text-lg text-slate-200 font-semibold">
                  {item.reg}
                </span>
                {item.typeCode && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="text-xs sm:text-sm text-slate-400 font-semibold">
                      {item.typeCode}
                    </span>
                  </>
                )}
                {item.squawkNote && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className={`text-xs sm:text-sm font-medium ${item.emergency ? 'text-rose-400' : 'text-slate-300'}`}>
                      {item.squawkNote}
                    </span>
                  </>
                )}
              </div>

              {item.category === 'INT' ? (
                <div className="mt-2 max-w-2xl w-full max-h-24 sm:max-h-28 overflow-y-auto sky-scroll rounded-xl bg-rose-500/10 border border-rose-400/25 px-3.5 py-2 text-left">
                  <p className="text-xs sm:text-sm text-rose-50 leading-relaxed whitespace-normal break-words select-text">
                    {item.model}
                  </p>
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl whitespace-normal break-words">
                  {item.model}
                </p>
              )}

              {/* Scenic Aircraft Type Silhouette — locked aspect ratio so tail/wingtips never clip */}
              <div className="mt-3 sm:mt-4 w-full max-w-[330px] sm:max-w-[390px] lg:max-w-[440px] text-slate-100 shrink-0">
                <div className="w-full aspect-[360/128]">
                  <AircraftSilhouette silhouette={item.silhouette} color={item.accentColor} />
                </div>
                {item.spec && (
                  <div className="text-[10px] sm:text-[11px] font-mono-tech text-slate-400 mt-1.5 leading-snug">
                    Razpon {item.spec.wingspanM.toLocaleString('sl-SI')} m · Dolžina{' '}
                    {item.spec.lengthM.toLocaleString('sl-SI')} m
                    {item.spec.capacity ? ` · ${item.spec.capacity}` : ''}
                  </div>
                )}
                {silhouetteCue && (
                  <div className="text-[10px] sm:text-[11px] text-slate-300/85 mt-0.5 leading-snug">
                    {silhouetteCue}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center py-8 text-center max-w-md">
              <div className="w-20 h-20 rounded-full border border-white/10 flex items-center justify-center mb-4 text-slate-500">
                <Radar className="w-9 h-9" aria-hidden="true" />
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-white">
                {isLoading ? 'Povezovanje na vire v živo…' : 'Trenutno ni zadetkov v tem filtru'}
              </h2>
              <p className="text-sm text-slate-400 mt-2">
                {errorMessage
                  ? errorMessage
                  : 'Povečaj radij zaznavanja v nastavitvah radarja ali preklopi na zavihek MIX.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Bottom subtle neon animated route / observer strip */}
      <div className="relative z-10 rounded-2xl bg-[#0b1120]/82 backdrop-blur-md border border-white/[0.08] px-4 sm:px-5 py-3 flex items-center justify-between gap-3 sm:gap-6 shrink-0">
        <div className="min-w-0 max-w-[34%]">
          <div className="text-[10px] sm:text-[11px] text-slate-400">
            {item?.category === 'RAIL'
              ? 'Začetna postaja'
              : item?.category === 'SAT'
                ? 'Orbitalna lega'
                : item?.category === 'GLID'
                  ? 'OGN / FLARM'
                  : item?.category === 'FIRE'
                    ? 'Društvo / PGD'
                    : item?.category === 'INT'
                      ? 'Enota / GZ'
                      : 'Transponder / Od'}
          </div>
          <div className="text-xs sm:text-base font-bold font-mono-tech text-white truncate mt-0.5">
            {item ? item.from : '—'}
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center gap-1.5 min-w-[84px]">
          <div className="relative w-full flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor: item?.accentColor || '#10b981',
                boxShadow: `0 0 8px ${item?.accentColor || '#10b981'}`,
              }}
              aria-hidden="true"
            />
            <div className="flex-1 h-[2px] bg-white/15 rounded-full route-beam-track">
              <div className="route-beam-runner">
                <span
                  className="block w-10 h-[3px] rounded-full"
                  style={{
                    backgroundColor: item?.accentColor || '#10b981',
                    boxShadow: `0 0 12px ${item?.accentColor || '#10b981'}`,
                  }}
                />
              </div>
            </div>
            <span
              className="w-2 h-2 rounded-full border border-white/70 bg-emerald-400 shrink-0"
              title={`Moja lokacija: ${settings.city}`}
              aria-hidden="true"
            />
          </div>
          <span className="text-[10px] sm:text-xs font-mono-tech text-slate-300 whitespace-nowrap truncate max-w-full">
            {item ? item.midLabel : '—'}
            <span className="hidden sm:inline text-slate-500"> · {settings.city}</span>
          </span>
        </div>

        <div className="text-right min-w-0 max-w-[34%]">
          <div className="text-[10px] sm:text-[11px] text-slate-400">
            {item?.category === 'RAIL'
              ? 'Ciljna postaja'
              : item?.category === 'SAT'
                ? 'Doseg signala'
                : item?.category === 'INT'
                  ? 'Oddaljenost'
                  : 'Položaj od tebe'}
          </div>
          <div className="text-xs sm:text-base font-bold font-mono-tech text-white truncate mt-0.5">
            {item ? item.to : '—'}
          </div>
        </div>
      </div>
    </section>
  );
}
