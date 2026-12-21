import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Bell, LocateFixed, Sparkles, X } from 'lucide-react';
import type { FeedHealth, RadarSettings } from '../types/telemetry.ts';
import type { EasterEggId } from '../data/easterEggs.ts';
import { PRESET_LOCATIONS, formatCoordSl } from '../utils/geo.ts';
import { unlockAudioForAlarms } from '../utils/alarm.ts';

interface RadarSetupModalProps {
  isOpen: boolean;
  settings: RadarSettings;
  health: FeedHealth;
  onClose: () => void;
  onSave: (next: RadarSettings) => void;
  onTriggerEasterEgg?: (eggId: EasterEggId) => void;
  onTestAlarm?: () => void;
}

export function RadarSetupModal({
  isOpen,
  settings,
  health,
  onClose,
  onSave,
  onTriggerEasterEgg,
  onTestAlarm,
}: RadarSetupModalProps) {
  const [draft, setDraft] = useState<RadarSettings>(settings);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [useOsmFallback, setUseOsmFallback] = useState(false);
  const mapWrapperRef = useRef<HTMLDivElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
      setGeoStatus(null);
      setUseOsmFallback(false);
    }
  }, [isOpen, settings]);

  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, { zoomControl: true }).setView([draft.lat, draft.lon], 8);
    let errs = 0;
    const tile = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 18,
      subdomains: 'abcd',
      attribution: '&copy; OpenStreetMap &copy; CARTO',
    });
    tile.on('tileerror', () => {
      errs += 1;
      if (errs >= 3) setUseOsmFallback(true);
    });
    tile.addTo(map);
    tileRef.current = tile;

    const marker = L.circleMarker([draft.lat, draft.lon], {
      radius: 7,
      color: '#f8fafc',
      weight: 2,
      fillColor: '#10b981',
      fillOpacity: 1,
    }).addTo(map);

    const circle = L.circle([draft.lat, draft.lon], {
      radius: draft.radiusKm * 1000,
      color: '#10b981',
      weight: 1.5,
      fillColor: '#10b981',
      fillOpacity: 0.12,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      setDraft((prev) => ({
        ...prev,
        lat: Number(e.latlng.lat.toFixed(4)),
        lon: Number(e.latlng.lng.toFixed(4)),
        city: 'Izbrana točka',
      }));
    });

    mapRef.current = map;
    markerRef.current = marker;
    circleRef.current = circle;

    const invalidate = () => map.invalidateSize({ animate: false });
    const observer = new ResizeObserver(invalidate);
    if (mapWrapperRef.current) observer.observe(mapWrapperRef.current);
    const t1 = window.setTimeout(invalidate, 80);
    const t2 = window.setTimeout(invalidate, 300);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
      tileRef.current = null;
    };
    // Map initializes when modal opens; updates sync via effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !useOsmFallback) return;
    if (tileRef.current) map.removeLayer(tileRef.current);
    const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);
    osm.bringToBack();
    tileRef.current = osm;
  }, [useOsmFallback]);

  useEffect(() => {
    if (!mapRef.current || !markerRef.current || !circleRef.current) return;
    const pos: L.LatLngExpression = [draft.lat, draft.lon];
    markerRef.current.setLatLng(pos);
    circleRef.current.setLatLng(pos);
    circleRef.current.setRadius(draft.radiusKm * 1000);
    mapRef.current.panTo(pos, { animate: true, duration: 0.35 });
  }, [draft.lat, draft.lon, draft.radiusKm]);

  if (!isOpen) return null;

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Brskalnik ne podpira geolokacije.');
      return;
    }
    setGeoStatus('Pridobivam lokacijo…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDraft((prev) => ({
          ...prev,
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
          city: 'Moja lokacija',
        }));
        setGeoStatus('Lokacija nastavljena.');
      },
      () => {
        setGeoStatus('Dostop do lokacije ni bil odobren.');
      },
      { timeout: 6000 },
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="radar-setup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#0b1120] border border-white/15 shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between gap-3 shrink-0">
          <div>
            <h3 id="radar-setup-title" className="text-lg font-bold text-white">
              Lokacija, radij in viri podatkov
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Klikni na zemljevid za izbiro opazovalne točke · {formatCoordSl(draft.lat, draft.lon)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zapri nastavitve"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="sky-scroll p-5 overflow-y-auto space-y-5 flex-1">
          {/* Interactive Leaflet Map */}
          <div
            ref={mapWrapperRef}
            className={`relative rounded-xl overflow-hidden border border-white/15 bg-[#070b14] ${
              useOsmFallback ? 'leaflet-osm-dark' : ''
            }`}
            style={{ height: 256, width: '100%' }}
          >
            <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
            <button
              type="button"
              onClick={handleUseMyLocation}
              className="absolute bottom-3 right-3 z-[400] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#050811]/90 hover:bg-[#10b981] hover:text-slate-950 border border-white/15 text-xs font-medium text-white transition-colors"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              Moja lokacija
            </button>
          </div>
          {geoStatus && <p className="text-xs text-slate-300 -mt-3">{geoStatus}</p>}

          {/* Sliders row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="radius-slider" className="font-medium text-slate-200">
                  Radij zaznavanja
                </label>
                <span className="font-mono-tech font-bold text-emerald-400">
                  {draft.radiusKm} km
                </span>
              </div>
              <input
                id="radius-slider"
                type="range"
                min={15}
                max={350}
                step={5}
                value={draft.radiusKm}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, radiusKm: Number(e.target.value) }))
                }
                className="w-full accent-emerald-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="rotate-slider" className="font-medium text-slate-200">
                  Interval preklopa
                </label>
                <span className="font-mono-tech font-bold text-emerald-400">
                  {draft.autoRotateSec} s
                </span>
              </div>
              <input
                id="rotate-slider"
                type="range"
                min={4}
                max={20}
                step={1}
                value={draft.autoRotateSec}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, autoRotateSec: Number(e.target.value) }))
                }
                className="w-full accent-emerald-400"
              />
            </div>
          </div>

          {/* Preset locations */}
          <div>
            <div className="text-xs font-medium text-slate-400 mb-2">Hitre lokacije</div>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_LOCATIONS.map((preset) => {
                const selected = draft.city === preset.name;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        lat: preset.lat,
                        lon: preset.lon,
                        city: preset.name,
                      }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-white/[0.06] text-slate-200 hover:bg-white/[0.12]'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ground traffic & optional IJPP endpoint */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/[0.08]">
            <div>
              <div className="text-xs font-medium text-slate-400 mb-2">Stanje virov</div>
              <div className="space-y-1.5 text-xs font-mono-tech text-slate-300">
                <div className="flex items-center justify-between gap-2">
                  <span>{health.aircraftSource}</span>
                  <span className={health.aircraftOk ? 'text-emerald-400' : 'text-amber-300'}>
                    {health.aircraftOk ? 'Aktivno' : 'Nedosegljivo'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>MLAT / Hibrid fuzija</span>
                  <span className="text-sky-300">
                    {health.mlatCount} MLAT · {health.hybridCount} hibrid
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Open Glider Network</span>
                  <span className={health.ognOk ? 'text-emerald-400' : 'text-amber-300'}>
                    {health.ognOk ? `${health.ognCount} FLARM` : 'Nedosegljivo'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>{health.ijppSource}</span>
                  <span className={health.ijppOk ? 'text-emerald-400' : 'text-amber-300'}>
                    {health.ijppOk ? `${health.ijppCount} vlakov` : 'Nedosegljivo'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>FireApp GPS</span>
                  <span className={health.fireOk ? 'text-emerald-400' : 'text-amber-300'}>
                    {health.fireOk ? `${health.fireCount} enot` : 'Nedosegljivo'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>pnet / Intervencije</span>
                  <span className={health.interventionsOk ? 'text-emerald-400' : 'text-amber-300'}>
                    {health.interventionsOk ? `${health.interventionsCount} pozivov` : 'Nedosegljivo'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Sateliti (CelesTrak SGP4)</span>
                  <span className={health.satCount > 0 || health.issOk ? 'text-emerald-400' : 'text-amber-300'}>
                    {health.satCount > 0 ? `${health.satCount} sat.` : health.issOk ? 'ISS' : 'Nedosegljivo'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Vremenski baloni (SondeHub)</span>
                  <span className={health.balloonOk ? 'text-emerald-400' : 'text-amber-300'}>
                    {health.balloonOk ? `${health.balloonCount} sond` : 'Nedosegljivo'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Senzorji (Sensor.Community)</span>
                  <span className={health.sensorOk ? 'text-emerald-400' : 'text-amber-300'}>
                    {health.sensorOk ? `${health.sensorCount} postaj` : 'Nedosegljivo'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>ACARS / VDL2 (airframes.io)</span>
                  <span className={health.acarsOk ? 'text-emerald-400' : 'text-amber-300'}>
                    {health.acarsOk ? `${health.acarsCount} sporočil` : 'Nedosegljivo'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>METAR / TAF / SIGMET</span>
                  <span className={health.bulletinOk ? 'text-emerald-400' : 'text-amber-300'}>
                    {health.bulletinOk ? `${health.bulletinCount} biltenov` : 'Nedosegljivo'}
                  </span>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 mt-2 leading-snug">
                Opomba: uradni Eurocontrol / FAA NOTAM API zahteva institucionalni ključ, zato se za opozorila in vreme uporabljajo odprti živi bilteni aviationweather.gov.
              </p>

              <div className="mt-3 space-y-2">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.showGround}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, showGround: e.target.checked }))
                    }
                    className="accent-emerald-400 w-4 h-4 rounded"
                  />
                  <span>Prikaži tudi letala na tleh</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.showStations}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, showStations: e.target.checked }))
                    }
                    className="accent-emerald-400 w-4 h-4 rounded"
                  />
                  <span>Prikaži SŽ železniške postaje</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.showTrails}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, showTrails: e.target.checked }))
                    }
                    className="accent-emerald-400 w-4 h-4 rounded"
                  />
                  <span>Prikaži sledi premikanja (trails)</span>
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="ijpp-url" className="block text-xs font-medium text-slate-400 mb-1.5">
                Lastni IJPP JSON vir (neobvezno, HTTPS)
              </label>
              <input
                id="ijpp-url"
                type="url"
                placeholder="https://primer.si/ijpp.json"
                value={draft.ijppFeedUrl}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, ijppFeedUrl: e.target.value }))
                }
                className="w-full rounded-lg bg-[#050811] border border-white/15 px-3 py-2 text-xs font-mono-tech text-white placeholder:text-slate-600 focus:border-emerald-400 focus:outline-none"
              />
              <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                Privzeto se uporabljajo živi podatki slovenskih vlakov s portala zamudil.si (brez simulacije).
              </p>

              {/* Sound alarm controls for ReCO / FireApp interventions */}
              <div className="mt-4 pt-3 border-t border-white/[0.08] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-amber-300">
                    <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                    Zvočni alarm za intervencije
                  </div>
                  {onTestAlarm && (
                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioForAlarms();
                        onTestAlarm();
                      }}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 transition-colors whitespace-nowrap"
                    >
                      Testiraj alarm
                    </button>
                  )}
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.soundAlarmEnabled}
                    onChange={(e) => {
                      if (e.target.checked) unlockAudioForAlarms();
                      setDraft((prev) => ({ ...prev, soundAlarmEnabled: e.target.checked }));
                    }}
                    className="accent-amber-400 w-4 h-4 rounded"
                  />
                  <span>Zapiskaj ob novi intervenciji</span>
                </label>

                <div>
                  <label htmlFor="alarm-filter" className="block text-[11px] text-slate-400 mb-1">
                    Filter za zvočni alarm (vejica loči enote, prazno = vse)
                  </label>
                  <input
                    id="alarm-filter"
                    type="text"
                    placeholder="Murska Sobota, Beltinci"
                    value={draft.alarmFilter}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, alarmFilter: e.target.value.slice(0, 120) }))
                    }
                    className="w-full rounded-lg bg-[#050811] border border-white/15 px-3 py-1.5 text-xs font-mono-tech text-white placeholder:text-slate-600 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {onTriggerEasterEgg && (
                <div className="mt-4 pt-3 border-t border-white/[0.08]">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-fuchsia-300 mb-2">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    Easter Egg preleti (ne vpliva na žive vire)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'CONCORDE', label: 'Concorde' },
                        { id: 'SR71', label: 'SR-71' },
                        { id: 'REDBULL', label: 'Edge 540' },
                        { id: 'SANTA', label: 'Božiček' },
                        { id: 'UFO', label: 'UAP / NLP' },
                      ] as Array<{ id: EasterEggId; label: string }>
                    ).map((egg) => (
                      <button
                        key={egg.id}
                        type="button"
                        onClick={() => {
                          onTriggerEasterEgg(egg.id);
                          onClose();
                        }}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white/[0.06] hover:bg-fuchsia-500/25 border border-white/[0.08] text-slate-200 hover:text-white transition-colors"
                      >
                        {egg.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-white/[0.08] flex items-center justify-end gap-2 shrink-0 bg-[#070c17]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-white/[0.08] transition-colors"
          >
            Prekliči
          </button>
          <button
            type="button"
            onClick={() => {
              if (draft.soundAlarmEnabled) unlockAudioForAlarms();
              onSave(draft);
              onClose();
            }}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors"
          >
            Shrani in osveži
          </button>
        </div>
      </div>
    </div>
  );
}
