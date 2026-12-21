import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import type { IssTrackPoint, MapStation, RadarSettings, TelemetryItem } from '../types/telemetry.ts';
import { formatDistanceSl } from '../utils/geo.ts';

type BaseMapLayer = 'dark' | 'osm' | 'satellite';

interface LiveRadarMapProps {
  settings: RadarSettings;
  items: TelemetryItem[];
  stations: MapStation[];
  trails: Record<string, Array<[number, number]>>;
  selectedId: string | null;
  issTrack: IssTrackPoint[];
  onSelectItem: (item: TelemetryItem) => void;
  onToggleTrails?: () => void;
}

const TILE_LAYERS: Record<BaseMapLayer, { url: string; options: L.TileLayerOptions; label: string }> = {
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    options: { maxZoom: 18, subdomains: 'abcd', attribution: '&copy; OpenStreetMap &copy; CARTO' },
    label: 'Temni',
  },
  osm: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    options: { maxZoom: 18, attribution: '&copy; OpenStreetMap' },
    label: 'OSM',
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    options: { maxZoom: 17, attribution: '&copy; Esri World Imagery' },
    label: 'Satelit',
  },
};

function buildMarkerIcon(item: TelemetryItem, selected: boolean): L.DivIcon {
  const size = selected ? 36 : item.category === 'SAT' || item.category === 'INT' ? 30 : 25;
  const color = item.accentColor;
  const rot = item.headingDeg ?? 0;
  const ring = selected
    ? `<circle cx="20" cy="20" r="18" fill="none" stroke="${color}" stroke-width="2" opacity="0.95" />`
    : '';

  let glyph = '';
  if (item.category === 'SAT') {
    glyph = `<rect x="12" y="18" width="16" height="4" rx="1" fill="#f8fafc"/>
             <rect x="10" y="10" width="4" height="20" rx="1" fill="${color}"/>
             <rect x="26" y="10" width="4" height="20" rx="1" fill="${color}"/>
             <rect x="17" y="15" width="6" height="10" rx="1" fill="#ffffff"/>`;
  } else if (item.category === 'RAIL') {
    const isBus = item.operatorKey === 'IJPP_BUS';
    glyph = isBus
      ? `<rect x="10" y="13" width="20" height="14" rx="3.5" fill="${color}" stroke="#050811" stroke-width="1.5"/>
         <rect x="13" y="16" width="14" height="5" rx="1" fill="#050811"/>
         <circle cx="14.5" cy="26.5" r="2.1" fill="#f8fafc" stroke="#050811" stroke-width="1"/>
         <circle cx="25.5" cy="26.5" r="2.1" fill="#f8fafc" stroke="#050811" stroke-width="1"/>`
      : `<rect x="13" y="10" width="14" height="20" rx="4" fill="${color}" stroke="#050811" stroke-width="1.5"/>
         <rect x="16" y="14" width="8" height="5" rx="1" fill="#050811"/>
         <circle cx="17" cy="24" r="1.4" fill="#050811"/>
         <circle cx="23" cy="24" r="1.4" fill="#050811"/>`;
  } else if (item.category === 'FIRE') {
    glyph = item.operatorKey === 'FIRE_VEHICLE'
      ? `<rect x="10" y="13" width="20" height="14" rx="3" fill="${color}" stroke="#050811" stroke-width="1.5"/>
         <rect x="13" y="16" width="8" height="5" rx="1" fill="#fef2f2"/>
         <rect x="23" y="16" width="4" height="5" rx="1" fill="#38bdf8"/>`
      : `<circle cx="20" cy="20" r="9" fill="${color}" stroke="#050811" stroke-width="2"/>
         <circle cx="20" cy="20" r="3.5" fill="#fff7ed"/>`;
  } else if (item.category === 'INT') {
    glyph = `<path d="M20 8 C25 14 29 18 29 24 C29 29 25 33 20 33 C15 33 11 29 11 24 C11 19 14 16 17 12 C18 16 20 17 20 8 Z"
                   fill="${color}" stroke="#050811" stroke-width="1.4"/>
             <circle cx="20" cy="25" r="3.5" fill="#fde047"/>`;
  } else if (item.category === 'GLID') {
    glyph = `<g transform="rotate(${Math.round(rot)} 20 20)">
               <path d="M20 7 L21.6 17 L36 18.5 L36 20.5 L21.6 20.5 L21.6 29 L26 31.5 L26 33 L20 31.5 L14 33 L14 31.5 L18.4 29 L18.4 20.5 L4 20.5 L4 18.5 L18.4 17 Z"
                     fill="${color}" stroke="#050811" stroke-width="1.1" stroke-linejoin="round"/>
             </g>`;
  } else if (item.category === 'WX') {
    glyph =
      item.operatorKey === 'BALLOON'
        ? `<circle cx="20" cy="15" r="7.5" fill="${color}" stroke="#050811" stroke-width="1.4"/>
           <line x1="20" y1="22.5" x2="20" y2="28" stroke="#f8fafc" stroke-width="1.5"/>
           <rect x="16.5" y="28" width="7" height="5" rx="1" fill="#f8fafc" stroke="#050811" stroke-width="1"/>`
        : `<circle cx="20" cy="20" r="8" fill="${color}" stroke="#050811" stroke-width="1.6"/>
           <circle cx="20" cy="20" r="3" fill="#050811"/>`;
  } else if (item.category === 'ACARS') {
    glyph = `<rect x="11" y="13" width="18" height="14" rx="3" fill="${color}" stroke="#050811" stroke-width="1.4"/>
             <path d="M13 15 L20 21 L27 15" fill="none" stroke="#050811" stroke-width="1.6" stroke-linecap="round"/>`;
  } else if (item.category === 'NOTAM') {
    glyph = `<path d="M20 9 L31 29 L9 29 Z" fill="${color}" stroke="#050811" stroke-width="1.5" stroke-linejoin="round"/>
             <rect x="18.8" y="16" width="2.4" height="6.5" rx="1" fill="#050811"/>
             <circle cx="20" cy="25.5" r="1.4" fill="#050811"/>`;
  } else {
    glyph = `<g transform="rotate(${Math.round(rot)} 20 20)">
               <path d="M20 7 L23 17 L33 21 L33 24 L23 22 L23 29 L26 32 L26 34 L20 32 L14 34 L14 32 L17 29 L17 22 L7 24 L7 21 L17 17 Z"
                     fill="${color}" stroke="#050811" stroke-width="1.3" stroke-linejoin="round"/>
             </g>`;
  }

  return L.divIcon({
    className: 'sky-marker',
    html: `<svg width="${size}" height="${size}" viewBox="0 0 40 40" style="filter: drop-shadow(0 0 6px ${color}aa);">${ring}${glyph}</svg>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function createSafeTooltipEl(item: TelemetryItem): HTMLElement {
  const wrap = document.createElement('div');
  const title = document.createElement('div');
  title.style.fontWeight = '700';
  title.style.color = '#f8fafc';
  title.textContent = `${item.callsign} · ${item.operator}`;

  const sub = document.createElement('div');
  sub.style.color = '#94a3b8';
  sub.style.fontSize = '10px';
  const detail =
    item.decodedDetail
      ? item.decodedDetail.summary
      : item.category === 'RAIL'
        ? `${item.midLabel} · ${item.from} → ${item.to}`
        : item.category === 'INT' || item.category === 'WX'
          ? item.model
          : item.category === 'FIRE'
            ? `${item.categoryLabel} · ${item.midLabel}`
            : `${item.metrics[0].value}${item.metrics[0].unit ? ` ${item.metrics[0].unit}` : ''} · ${item.metrics[1].value} km/h`;
  sub.textContent = `${item.distKm < 900 ? `${formatDistanceSl(item.distKm)} km · ` : ''}${detail}`;
  sub.style.maxWidth = '320px';
  sub.style.whiteSpace = 'normal';

  wrap.appendChild(title);
  wrap.appendChild(sub);
  return wrap;
}

export function LiveRadarMap({
  settings,
  items,
  stations,
  trails,
  selectedId,
  issTrack,
  onSelectItem,
  onToggleTrails,
}: LiveRadarMapProps) {
  const [baseLayer, setBaseLayer] = useState<BaseMapLayer>('dark');
  const [tileErrors, setTileErrors] = useState(0);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const trailGroupRef = useRef<L.LayerGroup | null>(null);
  const stationGroupRef = useRef<L.LayerGroup | null>(null);
  const centerCircleRef = useRef<L.Circle | null>(null);
  const observerMarkerRef = useRef<L.CircleMarker | null>(null);
  const orbitLineRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      zoomControl: true,
      attributionControl: true,
    }).setView([settings.lat, settings.lon], 9);

    const layer = L.tileLayer(TILE_LAYERS.dark.url, TILE_LAYERS.dark.options);
    layer.on('tileerror', () => setTileErrors((count) => count + 1));
    layer.addTo(map);

    const circle = L.circle([settings.lat, settings.lon], {
      radius: settings.radiusKm * 1000,
      color: '#10b981',
      weight: 1.5,
      dashArray: '6 6',
      fillColor: '#10b981',
      fillOpacity: 0.06,
    }).addTo(map);

    const obs = L.circleMarker([settings.lat, settings.lon], {
      radius: 6,
      color: '#f8fafc',
      weight: 2,
      fillColor: '#10b981',
      fillOpacity: 1,
    }).addTo(map);

    const stationGroup = L.layerGroup().addTo(map);
    const trailGroup = L.layerGroup().addTo(map);
    const group = L.layerGroup().addTo(map);
    const orbit = L.polyline([], {
      color: '#a78bfa',
      weight: 2,
      dashArray: '6 6',
      opacity: 0.75,
    }).addTo(map);

    mapRef.current = map;
    tileLayerRef.current = layer;
    stationGroupRef.current = stationGroup;
    trailGroupRef.current = trailGroup;
    layerGroupRef.current = group;
    centerCircleRef.current = circle;
    observerMarkerRef.current = obs;
    orbitLineRef.current = orbit;

    const invalidate = () => map.invalidateSize({ animate: false });
    const observer = new ResizeObserver(invalidate);
    if (wrapperRef.current) observer.observe(wrapperRef.current);

    const t1 = window.setTimeout(invalidate, 80);
    const t2 = window.setTimeout(invalidate, 320);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      stationGroupRef.current = null;
      trailGroupRef.current = null;
      layerGroupRef.current = null;
      centerCircleRef.current = null;
      observerMarkerRef.current = null;
      orbitLineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (baseLayer === 'dark' && tileErrors >= 4) {
      setBaseLayer('osm');
    }
  }, [baseLayer, tileErrors]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) map.removeLayer(tileLayerRef.current);
    const cfg = TILE_LAYERS[baseLayer];
    const nextLayer = L.tileLayer(cfg.url, cfg.options);
    nextLayer.on('tileerror', () => setTileErrors((c) => c + 1));
    nextLayer.addTo(map);
    nextLayer.bringToBack();
    tileLayerRef.current = nextLayer;
  }, [baseLayer]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !centerCircleRef.current || !observerMarkerRef.current) return;
    const pos: L.LatLngExpression = [settings.lat, settings.lon];
    centerCircleRef.current.setLatLng(pos);
    centerCircleRef.current.setRadius(settings.radiusKm * 1000);
    observerMarkerRef.current.setLatLng(pos);
    map.panTo(pos, { animate: true, duration: 0.4 });
  }, [settings.lat, settings.lon, settings.radiusKm]);

  useEffect(() => {
    if (!orbitLineRef.current) return;
    const pts: L.LatLngExpression[] = [];
    for (let i = 0; i < issTrack.length; i++) {
      const p = issTrack[i];
      if (i > 0 && Math.abs(p.lon - issTrack[i - 1].lon) > 180) continue;
      pts.push([p.lat, p.lon]);
    }
    orbitLineRef.current.setLatLngs(pts);
  }, [issTrack]);

  // Draw real rail stations only (fire stations removed per user request)
  useEffect(() => {
    const sg = stationGroupRef.current;
    if (!sg) return;
    sg.clearLayers();
    if (!settings.showStations) return;

    for (const st of stations) {
      if (st.kind !== 'RAIL') continue;
      const dot = L.circleMarker([st.lat, st.lon], {
        radius: 3.2,
        color: '#22d3ee',
        weight: 1,
        fillColor: '#0891b2',
        fillOpacity: 0.72,
      });
      const tip = document.createElement('div');
      tip.textContent = `Postaja · ${st.name}`;
      dot.bindTooltip(tip, { className: 'sky-tooltip', direction: 'top', offset: [0, -6] });
      dot.addTo(sg);
    }
  }, [stations, settings.showStations]);

  // Draw live GPS trails (FireApp tracks + rolling history) & subtle neon observer bearing line
  useEffect(() => {
    const tg = trailGroupRef.current;
    if (!tg) return;
    tg.clearLayers();

    const selectedItem = items.find((i) => i.id === selectedId) ?? null;

    if (settings.showTrails) {
      for (const item of items) {
        if (item.category === 'INT') continue;
        const rawTrail =
          trails[item.id] ??
          item.trail ??
          (item.category === 'FIRE' ? trails[`dept-${item.operator}`] : undefined);
        if (!rawTrail || rawTrail.length < 2) continue;

        const isSelected = item.id === selectedId;
        if (isSelected) {
          // Neon outer glow trail
          L.polyline(rawTrail, {
            color: item.accentColor,
            weight: 7,
            opacity: 0.28,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(tg);
          // Crisp core trail
          L.polyline(rawTrail, {
            color: item.accentColor,
            weight: 2.5,
            opacity: 0.95,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(tg);
          // Breadcrumb dots on real GPS points
          const step = Math.max(1, Math.floor(rawTrail.length / 8));
          for (let i = 0; i < rawTrail.length - 1; i += step) {
            L.circleMarker(rawTrail[i], {
              radius: 2.2,
              color: item.accentColor,
              weight: 1,
              fillColor: '#ffffff',
              fillOpacity: 0.85,
            }).addTo(tg);
          }
        } else {
          // Clearly visible automatic trails for ALL active vehicles, buses, planes, gliders & firefighters
          L.polyline(rawTrail, {
            color: item.accentColor,
            weight: 2,
            opacity: 0.6,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(tg);
        }
      }
    }

    // Subtle neon geodesic bearing line from observer location to selected target
    if (
      selectedItem &&
      !(selectedItem.distKm >= 900 && (selectedItem.category === 'INT' || selectedItem.category === 'ACARS' || selectedItem.category === 'NOTAM')) &&
      selectedItem.category !== 'SAT'
    ) {
      L.polyline(
        [
          [settings.lat, settings.lon],
          [selectedItem.lat, selectedItem.lon],
        ],
        {
          color: selectedItem.accentColor,
          weight: 1.5,
          dashArray: '5 7',
          opacity: 0.55,
        },
      ).addTo(tg);
    }
  }, [items, trails, selectedId, settings.showTrails, settings.lat, settings.lon]);

  // Render live traffic, trains, firefighter GPS, interventions, satellites, WX, ACARS, and bulletins
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    for (const item of items) {
      if ((item.category === 'INT' || item.category === 'ACARS' || item.category === 'NOTAM') && item.distKm > 900) continue; // skip ungeocoded alerts on map
      const isSelected = item.id === selectedId;
      const marker = L.marker([item.lat, item.lon], {
        icon: buildMarkerIcon(item, isSelected),
        zIndexOffset: isSelected ? 1000 : item.category === 'INT' ? 700 : item.category === 'FIRE' ? 600 : item.category === 'MIL' ? 500 : 100,
      });
      marker.bindTooltip(createSafeTooltipEl(item), {
        className: 'sky-tooltip',
        direction: 'top',
        offset: [0, -12],
      });
      marker.on('click', () => onSelectItem(item));
      marker.addTo(group);
    }
  }, [items, selectedId, onSelectItem]);

  return (
    <div
      ref={wrapperRef}
      className={`relative w-full h-full min-h-[240px] rounded-2xl overflow-hidden border border-white/15 bg-[#070b14] ${
        baseLayer === 'osm' ? 'leaflet-osm-dark' : ''
      }`}
    >
      <div
        ref={containerRef}
        className="absolute inset-0 w-full h-full"
        style={{ width: '100%', height: '100%', minHeight: 240 }}
      />

      <div className="pointer-events-none absolute top-3 left-3 z-[400] bg-[#050811]/88 backdrop-blur-md border border-white/12 rounded-lg px-3 py-1.5 text-[11px] font-mono-tech text-slate-200">
        {settings.city} · radij {settings.radiusKm} km · {items.length} tarč
      </div>

      <div className="absolute top-3 right-3 z-[400] flex items-center gap-1.5">
        {onToggleTrails && (
          <button
            type="button"
            onClick={onToggleTrails}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-colors whitespace-nowrap backdrop-blur-md ${
              settings.showTrails
                ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200'
                : 'bg-[#050811]/88 border-white/12 text-slate-400 hover:text-white'
            }`}
            title="Prikaži ali skrij sledi premikanja vozil, oseb in letal"
          >
            Sledi
          </button>
        )}
        <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#050811]/88 backdrop-blur-md border border-white/12">
          {(['dark', 'osm', 'satellite'] as BaseMapLayer[]).map((layerKey) => (
            <button
              key={layerKey}
              type="button"
              onClick={() => {
                setTileErrors(0);
                setBaseLayer(layerKey);
              }}
              className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-colors whitespace-nowrap ${
                baseLayer === layerKey
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {TILE_LAYERS[layerKey].label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
