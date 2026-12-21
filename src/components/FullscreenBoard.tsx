import { useEffect, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Grid3x3,
  Monitor,
  Pause,
  Play,
  RefreshCw,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import type { RadarSettings, TelemetryItem } from '../types/telemetry.ts';
import { formatDistanceSl, formatElapsedSl, formatIntSl, formatTimeSl } from '../utils/geo.ts';
import { OperatorLogo } from './OperatorLogo.tsx';
import { AircraftSilhouette } from './AircraftSilhouette.tsx';
import { PixelMatrixBoard } from './PixelMatrixBoard.tsx';

type BoardOrientation = 'auto' | 'portrait' | 'landscape';

interface FullscreenBoardProps {
  isOpen: boolean;
  item: TelemetryItem | null;
  nextItem: TelemetryItem | null;
  index: number;
  total: number;
  settings: RadarSettings;
  emptyMessage?: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleAutoRotate: () => void;
}

const PIXEL_OFFSETS: Array<[number, number]> = [
  [0, 0],
  [2, 1],
  [-1, 2],
  [-2, -1],
  [1, -2],
];

export function FullscreenBoard({
  isOpen,
  item,
  nextItem,
  index,
  total,
  settings,
  emptyMessage,
  onClose,
  onPrev,
  onNext,
  onToggleAutoRotate,
}: FullscreenBoardProps) {
  const [orientation, setOrientation] = useState<BoardOrientation>('auto');
  const [matrixMode, setMatrixMode] = useState(false);
  const [pixelRefreshEnabled, setPixelRefreshEnabled] = useState(true);
  const [shiftIdx, setShiftIdx] = useState(0);
  const [sweepKey, setSweepKey] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('sl-SI', { hour12: false }),
  );
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [winSize, setWinSize] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));

  const touchStartX = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onResize = () => setWinSize({ w: window.innerWidth, h: window.innerHeight });
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [isOpen]);

  const isWindowPortrait = winSize.h >= winSize.w;
  const isPhoneLandscape = winSize.w > winSize.h && winSize.h <= 540;
  const isTablet = winSize.w >= 768 && winSize.w <= 1180 && winSize.h > 540;

  useEffect(() => {
    if (!isOpen) return;
    const t = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      setClock(new Date(now).toLocaleTimeString('sl-SI', { hour12: false }));
    }, 1000);
    return () => window.clearInterval(t);
  }, [isOpen]);

  // Subtle OLED pixel-shift + sweep line when item changes
  useEffect(() => {
    if (!isOpen || !pixelRefreshEnabled) return;
    setSweepKey((k) => k + 1);
    setShiftIdx((s) => (s + 1) % PIXEL_OFFSETS.length);
  }, [isOpen, item?.id, pixelRefreshEnabled]);

  // Periodic gentle pixel-refresh even when paused
  useEffect(() => {
    if (!isOpen || !pixelRefreshEnabled) return;
    const t = window.setInterval(() => {
      setShiftIdx((s) => (s + 1) % PIXEL_OFFSETS.length);
      setSweepKey((k) => k + 1);
    }, 28_000);
    return () => window.clearInterval(t);
  }, [isOpen, pixelRefreshEnabled]);

  // Auto-dim corner controls after inactivity (tap/move reveals them)
  const revealControls = () => {
    setControlsVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => setControlsVisible(false), 3800);
  };

  useEffect(() => {
    if (isOpen) revealControls();
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isPortrait = orientation === 'auto' ? isWindowPortrait : orientation === 'portrait';
  const [shiftX, shiftY] = pixelRefreshEnabled ? PIXEL_OFFSETS[shiftIdx] : [0, 0];
  const accent = item?.accentColor || '#10b981';
  const glow = item?.accentGlow || 'rgba(16, 185, 129, 0.28)';
  const lastSeenElapsed = item?.lastSeenAt ? formatElapsedSl(item.lastSeenAt, nowMs) : '';
  const lastSeenTime = item?.lastSeenAt ? formatTimeSl(item.lastSeenAt) : '';

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    revealControls();
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const deltaX = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 48) {
      if (deltaX < 0) onNext();
      else onPrev();
    }
  };

  const triggerManualPixelRefresh = () => {
    setShiftIdx((s) => (s + 1) % PIXEL_OFFSETS.length);
    setSweepKey((k) => k + 1);
    revealControls();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#02050c] text-white overflow-hidden select-none flex items-center justify-center"
      onMouseMove={revealControls}
      onClick={revealControls}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="dialog"
      aria-modal="true"
      aria-label="Celozaslonska tabla v živo"
    >
      {/* Dynamic deep aura */}
      <div
        className="pointer-events-none fixed inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 68% 58% at 50% ${isPortrait ? '36%' : '45%'}, ${glow} 0%, transparent 66%), #02050c`,
        }}
        aria-hidden="true"
      />

      {/* Ultra-subtle OLED pixel matrix texture */}
      {pixelRefreshEnabled && (
        <div className="pointer-events-none fixed inset-0 board-pixel-grid z-[1]" aria-hidden="true" />
      )}

      {/* Pixel-refresh scanline sweep on target change */}
      {pixelRefreshEnabled && (
        <div
          key={sweepKey}
          className="pointer-events-none fixed inset-x-0 top-0 h-20 z-[5] pixel-refresh-sweep"
          style={{
            background: `linear-gradient(to bottom, transparent 0%, ${accent}33 50%, transparent 100%)`,
          }}
          aria-hidden="true"
        />
      )}

      {/* Inner display frame (Portrait phone frame preview on desktop OR true full screen) */}
      <div
        className={`relative z-10 flex flex-col transition-all duration-500 ${
          isPortrait && !isWindowPortrait
            ? 'h-[94dvh] w-[min(92vw,460px)] rounded-[36px] border border-white/15 bg-[#030712]/80 shadow-[0_0_90px_rgba(0,0,0,0.9)] px-5 py-5 overflow-hidden'
            : 'h-full w-full px-4 sm:px-8 lg:px-14 pt-4 sm:pt-6 pb-3 overflow-hidden'
        }`}
        style={{
          transform: `translate3d(${shiftX}px, ${shiftY}px, 0)`,
          transition: 'transform 1.1s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div className="flex-1 min-h-0 overflow-y-auto sky-scroll flex flex-col gap-3 sm:gap-5 pr-0.5">
        {/* Top quiet display header */}
        <div className="flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] sm:text-sm font-mono-tech text-slate-400 truncate">
              {settings.city} · {clock}
              {lastSeenElapsed ? ` · zaznano ${lastSeenElapsed}` : ''}
              {lastSeenTime ? ` (${lastSeenTime})` : ''}
            </div>
            <div className="text-xs sm:text-base font-semibold text-white mt-0.5 truncate">
              {item
                ? `${item.categoryLabel} · ${item.source}${
                    item.fusionMode === 'MLAT'
                      ? ' · MLAT'
                      : item.fusionMode === 'HYBRID' && !item.isEasterEgg
                        ? ' · Hibrid'
                        : ''
                  }`
                : 'Čakanje na signal…'}
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-[10px] sm:text-xs text-slate-400 font-mono-tech">
              {item?.category === 'INT' && item.distKm >= 900 ? 'Območje' : 'Razdalja'}
            </div>
            <div className="font-mono-tech text-2xl sm:text-4xl lg:text-5xl font-bold leading-none text-white mt-0.5">
              {item
                ? item.category === 'INT' && item.distKm >= 900
                  ? 'SI'
                  : formatDistanceSl(item.distKm)
                : '—'}
              {(!item || !(item.category === 'INT' && item.distKm >= 900)) && (
                <span className="text-xs sm:text-base text-slate-400 ml-1">km</span>
              )}
            </div>
          </div>
        </div>

        {/* Center Board Content */}
        {matrixMode ? (
          <div className="flex-1 flex flex-col items-center justify-center py-2 px-1 min-h-0">
            <PixelMatrixBoard
              item={item}
              index={index}
              total={total}
            />
            {!item && (
              <p className="text-sm text-slate-400 mt-4 text-center">
                {emptyMessage || 'Ni aktivnih tarč za prikaz.'}
              </p>
            )}
          </div>
        ) : item ? (
          isPortrait ? (
            /* VERTICAL PHONE / PORTRAIT FULLSCREEN BOARD */
            <div
              key={item.id}
              className="animate-float-in flex flex-col items-center text-center py-1 gap-2.5 sm:gap-3.5 shrink-0"
            >
              {/* Giant Free-Standing Operator Emblem */}
              <div
                className="logo-float w-36 h-20 sm:w-48 sm:h-28 flex items-center justify-center shrink-0"
                style={{ filter: `drop-shadow(0 0 36px ${glow})` }}
              >
                <OperatorLogo operatorKey={item.operatorKey} className="w-full h-full object-contain" />
              </div>

              {/* Operator Name & Callsign */}
              <div className="w-full px-1">
                <h2
                  className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {item.operator}
                </h2>
                <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 mt-1 font-mono-tech">
                  <span className="text-lg sm:text-2xl font-bold" style={{ color: accent }}>
                    {item.callsign}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-base sm:text-xl text-slate-200 font-semibold">
                    {item.reg}
                  </span>
                </div>
                {item.decodedDetail ? (
                  <div className="mt-2 w-full rounded-xl bg-[#0b1324]/90 border border-white/12 p-3 text-left space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="text-[10px] font-mono-tech font-bold px-2 py-0.5 rounded-md border"
                        style={{ color: accent, borderColor: `${accent}66`, backgroundColor: `${accent}1a` }}
                      >
                        {item.decodedDetail.badge}
                      </span>
                      <span className="text-[10px] font-mono-tech text-slate-400">{item.source}</span>
                    </div>
                    <p className="text-xs text-slate-100 leading-relaxed whitespace-normal break-words">
                      {item.decodedDetail.summary}
                    </p>
                    {item.decodedDetail.extraChips && item.decodedDetail.extraChips.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {item.decodedDetail.extraChips.map((chip) => (
                          <span
                            key={`${chip.label}-${chip.value}`}
                            className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[10px] font-mono-tech text-slate-200"
                          >
                            {chip.label}: <strong>{chip.value}</strong>
                          </span>
                        ))}
                      </div>
                    )}
                    <pre className="text-[10px] font-mono-tech text-slate-300 bg-black/45 rounded-lg p-2 whitespace-pre-wrap break-words max-h-20 overflow-y-auto sky-scroll m-0">
                      {item.decodedDetail.raw}
                    </pre>
                  </div>
                ) : item.category === 'INT' ? (
                  <p className="text-xs sm:text-sm text-rose-100 mt-1.5 max-h-28 overflow-y-auto sky-scroll leading-relaxed whitespace-normal break-words bg-rose-500/10 border border-rose-400/25 rounded-xl px-3 py-2 text-left">
                    {item.model}
                  </p>
                ) : (
                  <p className="text-xs sm:text-sm text-slate-400 mt-0.5 whitespace-normal break-words">
                    {item.model}
                  </p>
                )}
              </div>

              {/* Scenic Aircraft Type Silhouette — locked aspect ratio, zero overlap */}
              <div className="w-full max-w-[320px] sm:max-w-[370px] px-2 text-slate-100 shrink-0">
                <div className="w-full aspect-[360/128]">
                  <AircraftSilhouette silhouette={item.silhouette} color={accent} />
                </div>
                {item.spec && (
                  <div className="text-[11px] font-mono-tech text-slate-400 mt-1 leading-snug">
                    {item.spec.icao} · Razpon {item.spec.wingspanM.toLocaleString('sl-SI')} m · Dolžina{' '}
                    {item.spec.lengthM.toLocaleString('sl-SI')} m
                  </div>
                )}
              </div>

              {/* Animated Route Beam */}
              <div className="w-full rounded-2xl bg-white/[0.04] border border-white/[0.08] px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
                <span className="font-mono-tech text-xs font-bold text-white truncate max-w-[35%]">
                  {item.from}
                </span>
                <div className="flex-1 flex flex-col items-center gap-1 min-w-[60px]">
                  <div className="w-full h-[2px] bg-white/15 rounded-full route-beam-track">
                    <div className="route-beam-runner">
                      <span
                        className="block w-8 h-[3px] rounded-full"
                        style={{ backgroundColor: accent, boxShadow: `0 0 12px ${accent}` }}
                      />
                    </div>
                  </div>
                  <span className="text-[10px] font-mono-tech text-slate-300">{item.midLabel}</span>
                </div>
                <span className="font-mono-tech text-xs font-bold text-white truncate max-w-[35%] text-right">
                  {item.to}
                </span>
              </div>

              {/* Bold 2x2 Portrait Metric Grid */}
              <div className="w-full grid grid-cols-2 gap-2.5 shrink-0">
                {item.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-2xl bg-white/[0.04] border border-white/[0.09] px-3.5 py-3 text-left"
                  >
                    <div className="text-[11px] text-slate-400">{m.label}</div>
                    <div
                      className="font-mono-tech text-2xl sm:text-3xl font-extrabold leading-tight mt-0.5 truncate"
                      style={{ color: m.accent ? accent : '#ffffff' }}
                    >
                      {m.value}
                      {m.unit && (
                        <span className="text-xs font-medium text-slate-400 ml-1">{m.unit}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : isPhoneLandscape ? (
            /* ULTRA-COMPACT PHONE LANDSCAPE FULLSCREEN BOARD (max screen utilization) */
            <div
              key={item.id}
              className="animate-float-in flex-1 flex flex-col justify-center min-h-0 gap-2 my-auto"
            >
              <div className="grid grid-cols-12 items-center gap-3">
                <div className="col-span-3 flex items-center justify-center">
                  <div
                    className="logo-float w-28 h-20 flex items-center justify-center"
                    style={{ filter: `drop-shadow(0 0 28px ${glow})` }}
                  >
                    <OperatorLogo operatorKey={item.operatorKey} className="w-full h-full object-contain" />
                  </div>
                </div>
                <div className="col-span-5 flex flex-col items-start min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 font-mono-tech leading-tight">
                    <span className="text-base font-extrabold" style={{ color: accent }}>{item.callsign}</span>
                    <span className="text-xs text-slate-300 font-semibold">{item.reg}</span>
                  </div>
                  <h2 className="text-xl font-extrabold tracking-tight text-white leading-tight truncate w-full">
                    {item.operator}
                  </h2>
                  <p className="text-[11px] text-slate-300 mt-0.5 whitespace-normal break-words max-h-14 overflow-y-auto sky-scroll leading-snug w-full">
                    {item.decodedDetail ? item.decodedDetail.summary : item.model}
                  </p>
                </div>
                <div className="col-span-4 flex flex-col items-center justify-center min-w-0">
                  <div className="w-full max-w-[240px] aspect-[360/128]">
                    <AircraftSilhouette silhouette={item.silhouette} color={accent} />
                  </div>
                  <span className="text-[10px] font-mono-tech text-slate-400 truncate max-w-full">
                    {item.from} → {item.to}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {item.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl bg-white/[0.05] border border-white/[0.09] px-3 py-1.5"
                  >
                    <div className="text-[10px] text-slate-400">{m.label}</div>
                    <div
                      className="font-mono-tech text-lg font-extrabold leading-tight truncate"
                      style={{ color: m.accent ? accent : '#ffffff' }}
                    >
                      {m.value}
                      {m.unit && <span className="text-[10px] text-slate-400 ml-1">{m.unit}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* LANDSCAPE / DESKTOP / IPAD TABLET FULLSCREEN BOARD */
            <div
              key={item.id}
              className={`animate-float-in flex-1 flex flex-col justify-center min-h-0 my-auto ${
                isTablet ? 'gap-5' : 'gap-6 lg:gap-8'
              }`}
            >
              <div className={`grid grid-cols-12 items-center ${isTablet ? 'gap-5' : 'gap-6 lg:gap-10'}`}>
                {/* Left: Giant Free-Standing Emblem */}
                <div className={`${isTablet ? 'col-span-5' : 'col-span-4'} flex flex-col items-center justify-center`}>
                  <div
                    className={`logo-float flex items-center justify-center ${
                      isTablet ? 'w-52 h-36' : 'w-56 h-36 lg:w-72 lg:h-48 xl:w-80 xl:h-52'
                    }`}
                    style={{ filter: `drop-shadow(0 0 56px ${glow})` }}
                  >
                    <OperatorLogo operatorKey={item.operatorKey} className="w-full h-full object-contain" />
                  </div>
                </div>

                {/* Right: Identity + Scenic Aircraft Silhouette */}
                <div className={`${isTablet ? 'col-span-7' : 'col-span-8'} flex flex-col items-start min-w-0`}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech">
                    <span className={`${isTablet ? 'text-2xl' : 'text-2xl lg:text-4xl'} font-extrabold`} style={{ color: accent }}>
                      {item.callsign}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className={`${isTablet ? 'text-xl' : 'text-xl lg:text-3xl'} text-slate-200 font-bold`}>
                      {item.reg}
                    </span>
                    {item.typeCode && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span className="text-base lg:text-xl text-slate-400 font-semibold">
                          {item.typeCode}
                        </span>
                      </>
                    )}
                  </div>

                  <h2
                    className={`${isTablet ? 'text-3xl md:text-4xl' : 'text-4xl lg:text-6xl xl:text-7xl'} font-extrabold tracking-tight text-white leading-[1.05] mt-2`}
                    style={{ textWrap: 'balance' }}
                  >
                    {item.operator}
                  </h2>

                  {item.decodedDetail ? (
                    <div className="mt-2.5 w-full rounded-xl bg-[#0b1324]/90 border border-white/12 p-3.5 text-left space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="text-xs font-mono-tech font-bold px-2 py-0.5 rounded-md border"
                          style={{ color: accent, borderColor: `${accent}66`, backgroundColor: `${accent}1a` }}
                        >
                          {item.decodedDetail.badge}
                        </span>
                        <span className="text-xs font-mono-tech text-slate-400">{item.source}</span>
                      </div>
                      <p className="text-sm lg:text-base text-slate-100 leading-relaxed whitespace-normal break-words">
                        {item.decodedDetail.summary}
                      </p>
                      {item.decodedDetail.extraChips && item.decodedDetail.extraChips.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {item.decodedDetail.extraChips.map((chip) => (
                            <span
                              key={`${chip.label}-${chip.value}`}
                              className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-xs font-mono-tech text-slate-200"
                            >
                              {chip.label}: <strong>{chip.value}</strong>
                            </span>
                          ))}
                        </div>
                      )}
                      <pre className="text-xs font-mono-tech text-slate-300 bg-black/45 rounded-lg p-2.5 whitespace-pre-wrap break-words max-h-24 overflow-y-auto sky-scroll m-0">
                        {item.decodedDetail.raw}
                      </pre>
                    </div>
                  ) : item.category === 'INT' ? (
                    <div className="mt-2.5 max-w-full max-h-28 overflow-y-auto sky-scroll rounded-xl bg-rose-500/10 border border-rose-400/25 px-4 py-2.5">
                      <p className="text-sm lg:text-lg text-rose-50 leading-relaxed whitespace-normal break-words">
                        {item.model}
                      </p>
                    </div>
                  ) : (
                    <p className="text-base lg:text-xl text-slate-300 mt-2 whitespace-normal break-words max-w-full">
                      {item.model}
                    </p>
                  )}

                  {/* Scenic Aircraft Side Silhouette */}
                  <div className="mt-4 w-full max-w-[440px] lg:max-w-[540px] text-slate-100">
                    <AircraftSilhouette silhouette={item.silhouette} color={accent} />
                    {item.spec && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs lg:text-sm font-mono-tech text-slate-400 mt-1.5">
                        <span>{item.spec.manufacturer}</span>
                        <span>·</span>
                        <span>Razpon {item.spec.wingspanM.toLocaleString('sl-SI')} m</span>
                        <span>·</span>
                        <span>Dolžina {item.spec.lengthM.toLocaleString('sl-SI')} m</span>
                        {item.spec.ceilingM > 0 && (
                          <>
                            <span>·</span>
                            <span>Strop {formatIntSl(item.spec.ceilingM)} m</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bold 4-Column Telemetry Strip */}
              <div className={`grid grid-cols-4 ${isTablet ? 'gap-3' : 'gap-3 lg:gap-5'}`}>
                {item.metrics.map((m) => (
                  <div
                    key={m.label}
                    className={`rounded-2xl bg-white/[0.04] border border-white/[0.09] ${
                      isTablet ? 'px-4 py-3' : 'px-5 py-4 lg:py-5'
                    }`}
                  >
                    <div className="text-xs lg:text-sm text-slate-400">{m.label}</div>
                    <div
                      className={`font-mono-tech font-extrabold leading-none mt-2 truncate ${
                        isTablet ? 'text-2xl' : 'text-2xl lg:text-5xl'
                      }`}
                      style={{ color: m.accent ? accent : '#ffffff' }}
                    >
                      {m.value}
                      {m.unit && (
                        <span className="text-sm lg:text-xl font-medium text-slate-400 ml-1.5">
                          {m.unit}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400 text-center px-6 text-lg">
            {emptyMessage || 'Ni aktivnih tarč za prikaz.'}
          </div>
        )}

        {/* End scrollable content area */}
        </div>

        {/* Bottom Countdown Bar, Next Teaser & Docked Non-Overlapping Controls */}
        <div className="shrink-0 pt-2.5 space-y-2.5">
          <div>
            <div className="h-[3px] w-full rounded-full bg-white/10 overflow-hidden mb-2">
              {settings.autoRotate && total > 1 && (
                <div
                  key={`${item?.id ?? 'none'}-${settings.autoRotateSec}`}
                  className="h-full w-full countdown-progress"
                  style={{
                    backgroundColor: accent,
                    animationDuration: `${settings.autoRotateSec}s`,
                  }}
                />
              )}
            </div>
            <div className="flex items-center justify-between gap-3 text-[11px] sm:text-xs font-mono-tech text-slate-400">
              <span className="shrink-0">
                {total > 0 ? `${index + 1} / ${total}` : '0 / 0'}
                {pixelRefreshEnabled ? ' · OLED' : ''}
              </span>
              {nextItem && (
                <span className="truncate text-right">
                  Naslednji: <strong className="text-slate-200">{nextItem.callsign}</strong> ·{' '}
                  {nextItem.operator} (
                  {nextItem.category === 'INT' && nextItem.distKm >= 900
                    ? 'SI'
                    : `${formatDistanceSl(nextItem.distKm)} km`}
                  )
                </span>
              )}
            </div>
          </div>

          <div
            className={`mx-auto flex items-center justify-center gap-1 p-1.5 rounded-2xl bg-[#070d1a]/92 backdrop-blur-xl border border-white/15 shadow-2xl w-fit max-w-full transition-opacity duration-300 ${
              controlsVisible ? 'opacity-100' : 'opacity-45'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
        <button
          type="button"
          onClick={onPrev}
          aria-label="Prejšnji"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-200 hover:bg-white/10 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleAutoRotate}
          aria-label={settings.autoRotate ? 'Pavziraj preklop' : 'Zaženi preklop'}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-200 hover:bg-white/10 transition-colors"
        >
          {settings.autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label="Naslednji"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-200 hover:bg-white/10 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div className="w-px h-6 bg-white/15 mx-1" aria-hidden="true" />

        <button
          type="button"
          onClick={() =>
            setOrientation((prev) => (prev === 'portrait' ? 'landscape' : 'portrait'))
          }
          title={isPortrait ? 'Preklopi na vodoravni prikaz' : 'Preklopi na navpični telefonski prikaz'}
          className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
            isPortrait ? 'bg-emerald-500 text-slate-950' : 'text-slate-200 hover:bg-white/10'
          }`}
        >
          {isPortrait ? <Smartphone className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
          <span className="hidden sm:inline">{isPortrait ? 'Navpično' : 'Vodoravno'}</span>
        </button>

        <button
          type="button"
          onClick={() => setMatrixMode((v) => !v)}
          title="Minimalistični LED pixel prikaz (128×64)"
          className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
            matrixMode ? 'bg-sky-400 text-slate-950' : 'text-slate-200 hover:bg-white/10'
          }`}
        >
          <Grid3x3 className="w-4 h-4" />
          <span className="hidden sm:inline">LED</span>
        </button>

        <button
          type="button"
          onClick={() => setPixelRefreshEnabled((v) => !v)}
          title="Osveževanje pikslov (zaščita zaslona)"
          className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
            pixelRefreshEnabled ? 'bg-white/15 text-emerald-300' : 'text-slate-400 hover:bg-white/10'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span className="hidden md:inline">Piksli</span>
        </button>

        <button
          type="button"
          onClick={triggerManualPixelRefresh}
          title="Osveži sliko zdaj"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-200 hover:bg-white/10 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-white/15 mx-1" aria-hidden="true" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Zapri celozaslonski način"
          className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition-colors whitespace-nowrap"
        >
          <X className="w-4 h-4" />
          <span className="hidden sm:inline">Zapri</span>
        </button>
          </div>
        </div>
      </div>
    </div>
  );
}
