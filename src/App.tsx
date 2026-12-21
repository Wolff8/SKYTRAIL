import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, BellOff, BookOpen, Maximize2, Minimize2, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import type { RadarSettings, SortOrder, StageView, TelemetryItem, TrafficMode } from './types/telemetry.ts';
import { useSkyRailData } from './hooks/useSkyRailData.ts';
import { HeroStage } from './components/HeroStage.tsx';
import { TelemetrySidebar } from './components/TelemetrySidebar.tsx';
import { RadarSetupModal } from './components/RadarSetupModal.tsx';
import { FullscreenBoard } from './components/FullscreenBoard.tsx';
import { AircraftDatabaseModal } from './components/AircraftDatabaseModal.tsx';
import { EASTER_EGG_ORDER, buildEasterEggItem } from './data/easterEggs.ts';
import type { EasterEggId } from './data/easterEggs.ts';
import { unlockAudioForAlarms } from './utils/alarm.ts';
import { formatTimeSl } from './utils/geo.ts';

const STORAGE_KEY = 'skyrail_live_settings_v1';
const BOARD_MAX_INTERVENTION_AGE_MS = 30 * 60_000;

function isFreshForBoard(item: TelemetryItem, nowMs: number): boolean {
  if (item.category !== 'INT') return true;
  if (!item.lastSeenAt) return false;
  return nowMs - item.lastSeenAt <= BOARD_MAX_INTERVENTION_AGE_MS;
}

const DEFAULT_SETTINGS: RadarSettings = {
  lat: 46.6625,
  lon: 16.1664,
  city: 'Murska Sobota',
  radiusKm: 80,
  autoRotate: true,
  autoRotateSec: 7,
  showGround: false,
  showStations: true,
  showTrails: true,
  soundAlarmEnabled: true,
  alarmFilter: 'Murska Sobota',
  ijppFeedUrl: '',
};

const MODES: Array<{ id: TrafficMode; label: string }> = [
  { id: 'MIX', label: 'MIX' },
  { id: 'AIR', label: 'Letala' },
  { id: 'MIL', label: 'Vojska' },
  { id: 'GLID', label: 'Jadr.' },
  { id: 'RAIL', label: 'Vlaki' },
  { id: 'FIRE', label: 'Gasilci' },
  { id: 'INT', label: 'Interv.' },
  { id: 'SAT', label: 'Sateliti' },
  { id: 'WX', label: 'Vreme/IoT' },
  { id: 'ACARS', label: 'ACARS' },
  { id: 'NOTAM', label: 'Bilteni' },
];

function loadSavedSettings(): RadarSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<RadarSettings>;
    return {
      lat: typeof parsed.lat === 'number' && Number.isFinite(parsed.lat) ? parsed.lat : DEFAULT_SETTINGS.lat,
      lon: typeof parsed.lon === 'number' && Number.isFinite(parsed.lon) ? parsed.lon : DEFAULT_SETTINGS.lon,
      city: typeof parsed.city === 'string' && parsed.city.trim() ? parsed.city.slice(0, 40) : DEFAULT_SETTINGS.city,
      radiusKm:
        typeof parsed.radiusKm === 'number' && Number.isFinite(parsed.radiusKm)
          ? Math.min(350, Math.max(15, Math.round(parsed.radiusKm)))
          : DEFAULT_SETTINGS.radiusKm,
      autoRotate: typeof parsed.autoRotate === 'boolean' ? parsed.autoRotate : DEFAULT_SETTINGS.autoRotate,
      autoRotateSec:
        typeof parsed.autoRotateSec === 'number' && Number.isFinite(parsed.autoRotateSec)
          ? Math.min(20, Math.max(4, Math.round(parsed.autoRotateSec)))
          : DEFAULT_SETTINGS.autoRotateSec,
      showGround: typeof parsed.showGround === 'boolean' ? parsed.showGround : DEFAULT_SETTINGS.showGround,
      showStations: typeof parsed.showStations === 'boolean' ? parsed.showStations : DEFAULT_SETTINGS.showStations,
      showTrails: typeof parsed.showTrails === 'boolean' ? parsed.showTrails : DEFAULT_SETTINGS.showTrails,
      soundAlarmEnabled:
        typeof parsed.soundAlarmEnabled === 'boolean'
          ? parsed.soundAlarmEnabled
          : DEFAULT_SETTINGS.soundAlarmEnabled,
      alarmFilter:
        typeof parsed.alarmFilter === 'string'
          ? parsed.alarmFilter.slice(0, 120)
          : DEFAULT_SETTINGS.alarmFilter,
      ijppFeedUrl: typeof parsed.ijppFeedUrl === 'string' ? parsed.ijppFeedUrl.slice(0, 300) : '',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [settings, setSettings] = useState<RadarSettings>(loadSavedSettings);
  const [mode, setMode] = useState<TrafficMode>('MIX');
  const [sortOrder, setSortOrder] = useState<SortOrder>('DISTANCE');
  const [stageView, setStageView] = useState<StageView>('HERO');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [setupOpen, setSetupOpen] = useState(false);
  const [dbOpen, setDbOpen] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);
  const [activeEgg, setActiveEgg] = useState<EasterEggId | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const {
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
  } = useSkyRailData(settings);

  // Persist settings to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  const mergedItems = useMemo(() => {
    if (!activeEgg) return items;
    const eggItem = buildEasterEggItem(activeEgg, settings.lat, settings.lon);
    return [eggItem, ...items];
  }, [items, activeEgg, settings.lat, settings.lon]);

  const filteredItems = useMemo(() => {
    const base =
      mode === 'MIX'
        ? mergedItems
        : mode === 'AIR'
          ? mergedItems.filter((i) => i.category === 'AIR' || i.category === 'MIL' || i.isEasterEgg)
          : mergedItems.filter((i) => i.category === mode);

    return [...base].sort((a, b) => {
      if (a.isEasterEgg !== b.isEasterEgg) return a.isEasterEgg ? -1 : 1;
      if (a.emergency !== b.emergency) return a.emergency ? -1 : 1;
      if (sortOrder === 'NEWEST') {
        const diff = (b.lastSeenAt ?? 0) - (a.lastSeenAt ?? 0);
        if (diff !== 0) return diff;
      }
      return a.distKm - b.distKm;
    });
  }, [mergedItems, mode, sortOrder]);

  const boardItems = useMemo(
    () => filteredItems.filter((i) => isFreshForBoard(i, nowTick)),
    [filteredItems, nowTick],
  );

  const selectedIndex = useMemo(() => {
    if (!filteredItems.length) return 0;
    if (selectedId) {
      const found = filteredItems.findIndex((i) => i.id === selectedId);
      if (found >= 0) return found;
    }
    // Prefer the first fresh target (skipping >30 min old interventions by default)
    if (boardItems.length > 0) {
      const firstFresh = filteredItems.findIndex((i) => i.id === boardItems[0].id);
      if (firstFresh >= 0) return firstFresh;
    }
    return 0;
  }, [filteredItems, boardItems, selectedId]);

  const activeItem: TelemetryItem | null = filteredItems[selectedIndex] ?? null;

  const boardSelectedIndex = useMemo(() => {
    if (!boardItems.length) return 0;
    if (selectedId) {
      const found = boardItems.findIndex((i) => i.id === selectedId);
      if (found >= 0) return found;
    }
    return 0;
  }, [boardItems, selectedId]);

  const boardActiveItem: TelemetryItem | null = boardItems[boardSelectedIndex] ?? null;
  const boardNextItem: TelemetryItem | null =
    boardItems.length > 1
      ? boardItems[(boardSelectedIndex + 1) % boardItems.length]
      : null;

  // Dynamic operator accent CSS variables
  useEffect(() => {
    const root = document.documentElement;
    const visualItem = boardOpen ? boardActiveItem : activeItem;
    root.style.setProperty('--accent', visualItem?.accentColor || '#10b981');
    root.style.setProperty('--accent-glow', visualItem?.accentGlow || 'rgba(16, 185, 129, 0.22)');
  }, [boardOpen, boardActiveItem, activeItem]);

  const handleNext = useCallback(() => {
    if (!filteredItems.length) return;
    const nextIdx = (selectedIndex + 1) % filteredItems.length;
    setSelectedId(filteredItems[nextIdx].id);
  }, [filteredItems, selectedIndex]);

  const handlePrev = useCallback(() => {
    if (!filteredItems.length) return;
    const prevIdx = (selectedIndex - 1 + filteredItems.length) % filteredItems.length;
    setSelectedId(filteredItems[prevIdx].id);
  }, [filteredItems, selectedIndex]);

  // Rotation & fullscreen board navigation strictly skip >30 min old interventions
  const handleBoardNext = useCallback(() => {
    if (!boardItems.length) return;
    const currentIdx = selectedId ? boardItems.findIndex((i) => i.id === selectedId) : 0;
    const nextIdx = currentIdx >= 0 ? (currentIdx + 1) % boardItems.length : 0;
    setSelectedId(boardItems[nextIdx].id);
  }, [boardItems, selectedId]);

  const handleBoardPrev = useCallback(() => {
    if (!boardItems.length) return;
    const currentIdx = selectedId ? boardItems.findIndex((i) => i.id === selectedId) : 0;
    const prevIdx = currentIdx >= 0 ? (currentIdx - 1 + boardItems.length) % boardItems.length : 0;
    setSelectedId(boardItems[prevIdx].id);
  }, [boardItems, selectedId]);

  const handleSelectIndex = useCallback(
    (idx: number) => {
      const target = filteredItems[idx];
      if (target) setSelectedId(target.id);
    },
    [filteredItems],
  );

  const handleToggleAutoRotate = useCallback(() => {
    setSettings((prev) => ({ ...prev, autoRotate: !prev.autoRotate }));
  }, []);

  const triggerEasterEgg = useCallback((eggId: EasterEggId) => {
    setActiveEgg(eggId);
    setMode('MIX');
    setSelectedId(
      eggId === 'CONCORDE'
        ? 'easter-concorde'
        : eggId === 'SR71'
          ? 'easter-sr71'
          : eggId === 'SANTA'
            ? 'easter-santa'
            : eggId === 'UFO'
              ? 'easter-ufo'
              : 'easter-redbull',
    );
  }, []);

  const cycleEasterEgg = useCallback(() => {
    if (!activeEgg) {
      triggerEasterEgg(EASTER_EGG_ORDER[0]);
      return;
    }
    const idx = EASTER_EGG_ORDER.indexOf(activeEgg);
    if (idx === -1 || idx >= EASTER_EGG_ORDER.length - 1) {
      setActiveEgg(null);
      setSelectedId(null);
      return;
    }
    triggerEasterEgg(EASTER_EGG_ORDER[idx + 1]);
  }, [activeEgg, triggerEasterEgg]);

  // Open in-app dedicated Fullscreen Board AND try native Fullscreen API when supported
  const openFullscreenBoard = useCallback(() => {
    setBoardOpen(true);
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      }
    } catch {
      // Safe fallback inside iframes where browser fullscreen is restricted
    }
  }, []);

  const closeFullscreenBoard = useCallback(() => {
    setBoardOpen(false);
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // Ignore
    }
  }, []);

  // Sync ESC leaving native browser fullscreen
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement && boardOpen) {
        // Keep board open unless explicitly closed via ESC or Close button
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [boardOpen]);

  // Auto-cycle timer strictly rotates fresh targets (skips interventions older than 30 min)
  useEffect(() => {
    if (!settings.autoRotate || setupOpen || dbOpen || boardItems.length <= 1) return;
    const timer = window.setInterval(handleBoardNext, settings.autoRotateSec * 1000);
    return () => window.clearInterval(timer);
  }, [settings.autoRotate, settings.autoRotateSec, setupOpen, dbOpen, boardItems.length, handleBoardNext]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');

      if (e.key === 'Escape') {
        if (setupOpen) setSetupOpen(false);
        else if (dbOpen) setDbOpen(false);
        else if (boardOpen) closeFullscreenBoard();
        return;
      }

      if (isInput || setupOpen || dbOpen) return;

      if (e.key === 'ArrowRight') {
        if (boardOpen) handleBoardNext();
        else handleNext();
      } else if (e.key === 'ArrowLeft') {
        if (boardOpen) handleBoardPrev();
        else handlePrev();
      }
      else if (e.key === ' ') {
        e.preventDefault();
        handleToggleAutoRotate();
      } else if (e.key === 'm' || e.key === 'M') {
        setStageView((v) => (v === 'MAP' ? 'HERO' : 'MAP'));
      } else if (e.key === 'l' || e.key === 'L') {
        setStageView((v) => (v === 'PIXEL' ? 'HERO' : 'PIXEL'));
      } else if (e.key === 'r' || e.key === 'R') {
        refresh();
      } else if (e.key === 'f' || e.key === 'F') {
        if (boardOpen) closeFullscreenBoard();
        else openFullscreenBoard();
      } else if (e.key === 'b' || e.key === 'B') {
        setDbOpen(true);
      } else if (e.key === 'e' || e.key === 'E') {
        cycleEasterEgg();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    setupOpen,
    dbOpen,
    boardOpen,
    handleNext,
    handlePrev,
    handleBoardNext,
    handleBoardPrev,
    handleToggleAutoRotate,
    refresh,
    openFullscreenBoard,
    closeFullscreenBoard,
    cycleEasterEgg,
  ]);

  const anyLive =
    health.aircraftOk ||
    health.ognOk ||
    health.issOk ||
    health.satCount > 0 ||
    health.ijppOk ||
    health.fireOk ||
    health.interventionsOk ||
    health.balloonOk ||
    health.sensorOk ||
    health.acarsOk ||
    health.bulletinOk;

  return (
    <div className="relative min-h-dvh lg:h-dvh w-full overflow-x-hidden lg:overflow-hidden flex flex-col bg-[#050811] text-slate-100">
      {/* Ambient operator-colored radial glow */}
      <div className="pointer-events-none fixed inset-0 dynamic-aura z-0" aria-hidden="true" />

      {/* Top Navigation Bar (2 compact rows on mobile so zero buttons clip, single row on desktop) */}
      <header className="landscape-compact-header sticky lg:relative top-0 z-30 bg-[#070b15]/92 backdrop-blur-xl border-b border-white/[0.08] shrink-0">
        <div className="h-12 lg:h-14 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
              SKYRAIL <span className="text-emerald-400">LIVE</span>
            </h1>
            <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400 font-mono-tech whitespace-nowrap">
              <span aria-hidden="true" className="text-slate-700">|</span>
              <span>{settings.city}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>{settings.radiusKm} km</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isLoading
                      ? 'bg-slate-400'
                      : anyLive
                        ? 'bg-emerald-400'
                        : 'bg-amber-400'
                  }`}
                  aria-hidden="true"
                />
                {isLoading ? 'Povezovanje' : anyLive ? 'V živo' : 'Delno'}
              </span>
            </div>
          </div>

          {/* Desktop inline Mode Filter */}
          <nav
            aria-label="Filter prometa"
            className="hidden lg:flex items-center gap-0.5 p-1 rounded-xl bg-black/40 border border-white/[0.08] min-w-0 overflow-x-auto no-scrollbar"
          >
            {MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMode(m.id);
                    if (m.id === 'INT' || m.id === 'ACARS') setSortOrder('NEWEST');
                    setSelectedId(null);
                  }}
                  className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-[11px] xl:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </nav>

          {/* Actions — always 100% visible on mobile */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              const next = !settings.soundAlarmEnabled;
              if (next) unlockAudioForAlarms();
              setSettings((prev) => ({ ...prev, soundAlarmEnabled: next }));
            }}
            title={
              settings.soundAlarmEnabled
                ? `Zvočni alarm vklopljen (${settings.alarmFilter || 'vse enote'})`
                : 'Zvočni alarm izklopljen'
            }
            aria-label={settings.soundAlarmEnabled ? 'Izklopi zvočni alarm' : 'Vklopi zvočni alarm'}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors shrink-0 ${
              settings.soundAlarmEnabled
                ? 'bg-amber-500/20 border-amber-400/45 text-amber-200 hover:bg-amber-500/30'
                : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.08] text-slate-400 hover:text-white'
            }`}
          >
            {settings.soundAlarmEnabled ? (
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <BellOff className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={cycleEasterEgg}
            title="Easter Egg prelet: Concorde, SR-71, Edge 540, Božiček, UFO (E)"
            aria-label="Preklopi Easter Egg prelet"
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors shrink-0 ${
              activeEgg
                ? 'bg-fuchsia-500/25 border-fuchsia-400/50 text-fuchsia-200'
                : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.08] text-slate-300 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setDbOpen(true)}
            title="Baza letal in tipov (B)"
            className="inline-flex items-center gap-1.5 h-9 px-2 sm:px-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">Baza letal</span>
          </button>

          <button
            type="button"
            onClick={() => setSetupOpen(true)}
            title="Radar, lokacija in filtri"
            className="inline-flex items-center gap-1.5 h-9 px-2 sm:px-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Radar in filtri</span>
          </button>

            <button
              type="button"
              onClick={openFullscreenBoard}
              title="Celozaslonska tabla / navpični način (F)"
              aria-label="Odpri celozaslonsko tablo"
              className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap shrink-0"
            >
              {boardOpen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Tablica</span>
            </button>
          </div>
        </div>

        {/* Mobile/Tablet full-width scrollable Mode Filter row */}
        <nav
          aria-label="Filter prometa (mobilno)"
          className="landscape-compact-nav flex lg:hidden items-center gap-1 px-3 pb-2 pt-0.5 overflow-x-auto no-scrollbar"
        >
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  if (m.id === 'INT' || m.id === 'ACARS') setSortOrder('NEWEST');
                  setSelectedId(null);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-white/[0.06] text-slate-300 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Adaptive Workspace (scrollable on mobile, locked split-view on desktop) */}
      <main className="relative z-10 flex-1 flex flex-col lg:flex-row lg:min-h-0 lg:overflow-hidden">
        <HeroStage
          item={activeItem}
          selectedIndex={selectedIndex}
          filteredItems={filteredItems}
          stations={stations}
          trails={trails}
          settings={settings}
          issTrack={issTrack}
          stageView={stageView}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onChangeView={setStageView}
          onSelectItem={(selected) => setSelectedId(selected.id)}
          onToggleTrails={() => setSettings((prev) => ({ ...prev, showTrails: !prev.showTrails }))}
          onPrev={handlePrev}
          onNext={handleNext}
        />

        <TelemetrySidebar
          items={filteredItems}
          selectedItem={activeItem}
          selectedIndex={selectedIndex}
          sortOrder={sortOrder}
          autoRotate={settings.autoRotate}
          autoRotateSec={settings.autoRotateSec}
          isRefreshing={isRefreshing}
          onSelectIndex={handleSelectIndex}
          onChangeSortOrder={setSortOrder}
          onPrev={handlePrev}
          onNext={handleNext}
          onToggleAutoRotate={handleToggleAutoRotate}
          onRefresh={refresh}
        />
      </main>

      {/* Dedicated Fullscreen Board (only fresh interventions from last 30 min) */}
      <FullscreenBoard
        isOpen={boardOpen}
        item={boardActiveItem}
        nextItem={boardNextItem}
        index={boardSelectedIndex}
        total={boardItems.length}
        settings={settings}
        emptyMessage={
          mode === 'INT'
            ? 'V zadnjih 30 minutah ni novih intervencij.'
            : 'Ni aktivnih svežih tarč za prikaz.'
        }
        onClose={closeFullscreenBoard}
        onPrev={handleBoardPrev}
        onNext={handleBoardNext}
        onToggleAutoRotate={handleToggleAutoRotate}
      />

      {/* Searchable Aircraft Type Database Browser */}
      <AircraftDatabaseModal isOpen={dbOpen} onClose={() => setDbOpen(false)} />

      {/* Dynamic Glowing Intervention Alarm Toast Banner */}
      {activeAlert && (
        <div
          role="alert"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-[60] w-[min(94vw,640px)] rounded-2xl bg-[#1a080c]/95 backdrop-blur-xl border border-rose-500/70 shadow-[0_0_40px_rgba(244,63,94,0.45)] p-4 text-white"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs font-mono-tech text-rose-300">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" aria-hidden="true" />
                <span className="font-bold uppercase tracking-wide">Alarm intervencije</span>
                <span aria-hidden="true" className="text-rose-500/70">·</span>
                <span className="text-rose-200">{formatTimeSl(activeAlert.lastSeenAt) || 'pravkar'}</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-white mt-1">
                {activeAlert.operator}{' '}
                <span className="font-mono-tech text-rose-300 font-semibold">{activeAlert.callsign}</span>
              </div>
              <p className="text-xs sm:text-sm text-rose-50/95 mt-1 leading-relaxed whitespace-normal break-words max-h-28 overflow-y-auto sky-scroll">
                {activeAlert.model}
              </p>
            </div>
            <button
              type="button"
              onClick={dismissAlert}
              aria-label="Zapri alarm"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-200 hover:text-white hover:bg-white/10 shrink-0 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={dismissAlert}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-100 hover:bg-white/10 transition-colors"
            >
              Zapri
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('INT');
                setSortOrder('NEWEST');
                setSelectedId(activeAlert.id);
                setStageView('HERO');
                dismissAlert();
              }}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-rose-500 hover:bg-rose-400 text-white transition-colors"
            >
              Prikaži
            </button>
          </div>
        </div>
      )}

      {/* Radar Setup Modal */}
      <RadarSetupModal
        isOpen={setupOpen}
        settings={settings}
        health={health}
        onClose={() => setSetupOpen(false)}
        onSave={(next) => setSettings(next)}
        onTriggerEasterEgg={triggerEasterEgg}
        onTestAlarm={testAlarm}
      />
    </div>
  );
}
