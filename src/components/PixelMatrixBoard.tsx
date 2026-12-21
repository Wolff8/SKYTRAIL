import { useEffect, useRef, useState } from 'react';
import type { TelemetryItem } from '../types/telemetry.ts';
import { formatDistanceSl } from '../utils/geo.ts';
import { OperatorLogo } from './OperatorLogo.tsx';

export type MatrixPalette = 'rgb' | 'ice';

interface PixelMatrixBoardProps {
  item: TelemetryItem | null;
  index: number;
  total: number;
  palette?: MatrixPalette;
  onChangePalette?: (palette: MatrixPalette) => void;
  compact?: boolean;
  className?: string;
}

const COLS = 128;
const ROWS = 64;

// Compact authentic 4x6 / 5x7 uppercase bitmap font (each row is 4-bit wide or 5-bit wide; using 4x6 for crisp 128px density!)
const FONT_4X6: Record<string, string[]> = {
  'A': ['0110', '1001', '1111', '1001', '1001', '0000'],
  'B': ['1110', '1001', '1110', '1001', '1110', '0000'],
  'C': ['0111', '1000', '1000', '1000', '0111', '0000'],
  'D': ['1110', '1001', '1001', '1001', '1110', '0000'],
  'E': ['1111', '1000', '1110', '1000', '1111', '0000'],
  'F': ['1111', '1000', '1110', '1000', '1000', '0000'],
  'G': ['0111', '1000', '1011', '1001', '0111', '0000'],
  'H': ['1001', '1001', '1111', '1001', '1001', '0000'],
  'I': ['111', '010', '010', '010', '111', '000'],
  'J': ['0011', '0001', '0001', '1001', '0110', '0000'],
  'K': ['1001', '1010', '1100', '1010', '1001', '0000'],
  'L': ['1000', '1000', '1000', '1000', '1111', '0000'],
  'M': ['10001', '11011', '10101', '10001', '10001', '00000'],
  'N': ['1001', '1101', '1011', '1001', '1001', '0000'],
  'O': ['0110', '1001', '1001', '1001', '0110', '0000'],
  'P': ['1110', '1001', '1110', '1000', '1000', '0000'],
  'Q': ['0110', '1001', '1001', '0110', '0001', '0000'],
  'R': ['1110', '1001', '1110', '1010', '1001', '0000'],
  'S': ['0111', '1000', '0110', '0001', '1110', '0000'],
  'T': ['11111', '00100', '00100', '00100', '00100', '00000'],
  'U': ['1001', '1001', '1001', '1001', '0110', '0000'],
  'V': ['1001', '1001', '1001', '0110', '0110', '0000'],
  'W': ['10001', '10001', '10101', '11011', '10001', '00000'],
  'X': ['1001', '1001', '0110', '1001', '1001', '0000'],
  'Y': ['1001', '1001', '0110', '0010', '0010', '0000'],
  'Z': ['1111', '0001', '0110', '1000', '1111', '0000'],
  '0': ['0110', '1011', '1101', '1001', '0110', '0000'],
  '1': ['010', '110', '010', '010', '111', '000'],
  '2': ['1110', '0001', '0110', '1000', '1111', '0000'],
  '3': ['1110', '0001', '0110', '0001', '1110', '0000'],
  '4': ['1001', '1001', '1111', '0001', '0001', '0000'],
  '5': ['1111', '1000', '1110', '0001', '1110', '0000'],
  '6': ['0111', '1000', '1110', '1001', '0110', '0000'],
  '7': ['1111', '0001', '0010', '0100', '0100', '0000'],
  '8': ['0110', '1001', '0110', '1001', '0110', '0000'],
  '9': ['0110', '1001', '0111', '0001', '1110', '0000'],
  ':': ['0', '1', '0', '1', '0', '0'],
  '.': ['0', '0', '0', '0', '1', '0'],
  ',': ['00', '00', '00', '01', '10', '00'],
  '-': ['000', '000', '111', '000', '000', '000'],
  '+': ['000', '010', '111', '010', '000', '000'],
  '/': ['001', '001', '010', '100', '100', '000'],
  '>': ['100', '010', '001', '010', '100', '000'],
  '<': ['001', '010', '100', '010', '001', '000'],
  '°': ['11', '11', '00', '00', '00', '00'],
  '·': ['0', '0', '1', '0', '0', '0'],
  '%': ['101', '001', '010', '100', '101', '000'],
  '(': ['01', '10', '10', '10', '01', '00'],
  ')': ['10', '01', '01', '01', '10', '00'],
  '=': ['000', '111', '000', '111', '000', '000'],
  '_': ['000', '000', '000', '000', '111', '000'],
  '#': ['101', '111', '101', '111', '101', '000'],
  '!': ['1', '1', '1', '0', '1', '0'],
  '?': ['110', '001', '010', '000', '010', '000'],
  ' ': ['00', '00', '00', '00', '00', '00'],
};

function normalizeMatrixText(input: string): string {
  return input
    .toUpperCase()
    .replace(/Č|Ć/g, 'C')
    .replace(/Š/g, 'S')
    .replace(/Ž/g, 'Z')
    .replace(/Đ/g, 'D')
    .replace(/Á|À|Ä|Â/g, 'A')
    .replace(/É|È|Ë|Ê/g, 'E')
    .replace(/Í|Ì|Ï|Î/g, 'I')
    .replace(/Ó|Ò|Ö|Ô|Ő/g, 'O')
    .replace(/Ú|Ù|Ü|Û|Ű/g, 'U')
    .replace(/→/g, '>')
    .replace(/–|—/g, '-')
    .replace(/[^A-Z0-9:.,\-+/><°·%()=_#!? ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function measureTextCols(text: string): number {
  let w = 0;
  for (let i = 0; i < text.length; i += 1) {
    const g = FONT_4X6[text[i]] ?? FONT_4X6[' '];
    w += g[0].length + (i < text.length - 1 ? 1 : 0);
  }
  return w;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [56, 189, 248];
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function boostLedColor(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b, 1);
  const scale = Math.min(1.5, 255 / max);
  return [
    Math.min(255, Math.round(r * scale * 0.92 + 18)),
    Math.min(255, Math.round(g * scale * 0.92 + 18)),
    Math.min(255, Math.round(b * scale * 0.92 + 18)),
  ];
}

function shortPlace(name: string, maxLen = 7): string {
  const clean = normalizeMatrixText(name)
    .replace(/MURSKA SOBOTA/g, 'MS')
    .replace(/LJUBLJANA/g, 'LJ')
    .replace(/MARIBOR/g, 'MB')
    .replace(/GORNJA RADGONA/g, 'G.RADG')
    .replace(/LENDAVA/g, 'LEND')
    .replace(/CELJE/g, 'CE')
    .replace(/KOPER/g, 'KP')
    .replace(/ZAGREB/g, 'ZAG')
    .replace(/BUDAPEST/g, 'BUD')
    .replace(/WIEN|VIENNA/g, 'VIE')
    .replace(/AVTOBUSNA POSTAJA|POSTAJA/g, '')
    .trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen).trim();
}

export function PixelMatrixBoard({
  item,
  index,
  total,
  palette: controlledPalette,
  onChangePalette,
  compact = false,
  className = '',
}: PixelMatrixBoardProps) {
  const [internalPalette, setInternalPalette] = useState<MatrixPalette>('rgb');
  const palette = controlledPalette ?? internalPalette;
  const setPalette = (p: MatrixPalette) => {
    setInternalPalette(p);
    onChangePalette?.(p);
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const svgHostRef = useRef<HTMLDivElement | null>(null);
  const logoBufferRef = useRef<Uint8ClampedArray | null>(null);
  const [logoVersion, setLogoVersion] = useState(0);
  const scrollOffsetRef = useRef(0);

  // Rasterize the REAL OperatorLogo SVG into a crisp 38x34 low-pixel RGB buffer
  useEffect(() => {
    scrollOffsetRef.current = 0;
    const host = svgHostRef.current;
    const svgEl = host?.querySelector('svg');
    if (!item || !svgEl) {
      logoBufferRef.current = null;
      setLogoVersion((v) => v + 1);
      return;
    }

    let cancelled = false;
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    // Force explicit dimensions matching aspect ratio so Image rasterizes cleanly
    const vb = clone.viewBox?.baseVal;
    const aspect = vb && vb.width > 0 && vb.height > 0 ? vb.width / vb.height : 1.3;
    const w = 120;
    const h = Math.max(40, Math.round(w / Math.max(0.5, Math.min(2.8, aspect))));
    clone.setAttribute('width', String(w));
    clone.setAttribute('height', String(h));

    const xml = new XMLSerializer().serializeToString(clone);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const LW = 38;
      const LH = 36;
      const off = document.createElement('canvas');
      off.width = LW;
      off.height = LH;
      const ctx = off.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.clearRect(0, 0, LW, LH);
      const scale = Math.min((LW - 2) / img.width, (LH - 2) / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = (LW - dw) / 2;
      const dy = (LH - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
      const data = ctx.getImageData(0, 0, LW, LH).data;
      logoBufferRef.current = new Uint8ClampedArray(data);
      setLogoVersion((v) => v + 1);
    };
    img.onerror = () => {
      if (!cancelled) {
        logoBufferRef.current = null;
        setLogoVersion((v) => v + 1);
      }
    };
    img.src = dataUrl;

    return () => {
      cancelled = true;
    };
  }, [item?.id, item?.operatorKey]);

  // Draw the authentic 128x64 circular LED dot-matrix panel
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const frame = new Uint8Array(COLS * ROWS * 3);
    const setPx = (x: number, y: number, r: number, g: number, b: number) => {
      const ix = Math.round(x);
      const iy = Math.round(y);
      if (ix < 0 || ix >= COLS || iy < 0 || iy >= ROWS) return;
      const i = (iy * COLS + ix) * 3;
      frame[i] = Math.min(255, Math.max(frame[i], r));
      frame[i + 1] = Math.min(255, Math.max(frame[i + 1], g));
      frame[i + 2] = Math.min(255, Math.max(frame[i + 2], b));
    };

    const drawText = (
      text: string,
      x: number,
      y: number,
      r: number,
      g: number,
      b: number,
      clipLeft = 0,
      clipRight = COLS - 1,
    ) => {
      let cx = Math.floor(x);
      for (let i = 0; i < text.length; i += 1) {
        const glyph = FONT_4X6[text[i]] ?? FONT_4X6[' '];
        for (let gy = 0; gy < glyph.length; gy += 1) {
          const row = glyph[gy];
          for (let gx = 0; gx < row.length; gx += 1) {
            if (row[gx] === '1') {
              const px = cx + gx;
              if (px >= clipLeft && px <= clipRight) {
                setPx(px, y + gy, r, g, b);
              }
            }
          }
        }
        cx += glyph[0].length + 1;
      }
    };

    const drawCircle = (cx: number, cy: number, radius: number, r: number, g: number, b: number) => {
      const steps = Math.max(24, Math.round(radius * 8));
      for (let s = 0; s < steps; s += 1) {
        const a = (s / steps) * Math.PI * 2;
        setPx(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, r, g, b);
      }
    };

    const render = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      if (!prefersReduced) {
        scrollOffsetRef.current += dt * 11;
      }

      // Sync canvas pixel resolution cleanly to container width
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(320, Math.round(rect.width * dpr));
      const targetH = Math.max(160, Math.round((rect.width / 2) * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      frame.fill(0);

      const isIce = palette === 'ice';
      const [ar, ag, ab] = item ? hexToRgb(item.accentColor) : [16, 185, 129];
      const headerCol: [number, number, number] = isIce ? [112, 185, 255] : boostLedColor(ar, ag, ab);
      const subCol: [number, number, number] = isIce ? [168, 220, 255] : [132, 226, 255];
      const labelCol: [number, number, number] = isIce ? [92, 152, 228] : [152, 168, 186];
      const valCol: [number, number, number] = isIce ? [232, 246, 255] : [255, 255, 255];
      const radarCol: [number, number, number] = isIce ? [32, 76, 146] : [18, 122, 68];
      const radarBright: [number, number, number] = isIce ? [96, 178, 255] : [48, 232, 126];
      const dimWhite: [number, number, number] = isIce ? [148, 206, 255] : [220, 228, 238];

      // LEFT: Radar reticle (like IMG_4249) + REAL low-pixel logo shape
      const rCx = 21;
      const rCy = 23;
      drawCircle(rCx, rCy, 19, radarCol[0], radarCol[1], radarCol[2]);
      drawCircle(rCx, rCy, 11, radarCol[0], radarCol[1], radarCol[2]);
      for (let x = rCx - 20; x <= rCx + 20; x += 1) {
        if ((x & 1) === 0) setPx(x, rCy, radarCol[0], radarCol[1], radarCol[2]);
      }
      for (let y = rCy - 20; y <= rCy + 20; y += 1) {
        if ((y & 1) === 0) setPx(rCx, y, radarCol[0], radarCol[1], radarCol[2]);
      }

      // Rotating radar sweep line
      if (!prefersReduced) {
        const sweepAngle = (now / 2600) % (Math.PI * 2);
        for (let rr = 2; rr <= 19; rr += 1) {
          setPx(
            rCx + Math.cos(sweepAngle) * rr,
            rCy + Math.sin(sweepAngle) * rr,
            Math.round(radarBright[0] * 0.45),
            Math.round(radarBright[1] * 0.45),
            Math.round(radarBright[2] * 0.45),
          );
        }
      }

      // Stamp the actual sampled OperatorLogo bitmap right on top of the radar scope
      const buf = logoBufferRef.current;
      if (buf) {
        const LW = 38;
        const LH = 36;
        const offX = 2;
        const offY = 5;
        for (let ly = 0; ly < LH; ly += 1) {
          for (let lx = 0; lx < LW; lx += 1) {
            const p = (ly * LW + lx) * 4;
            const alpha = buf[p + 3];
            if (alpha < 78) continue;
            const rr = buf[p];
            const gg = buf[p + 1];
            const bb = buf[p + 2];
            if (isIce) {
              const lum = Math.min(1, (0.299 * rr + 0.587 * gg + 0.114 * bb) / 220 + 0.25);
              setPx(offX + lx, offY + ly, Math.round(135 * lum), Math.round(212 * lum), Math.round(255 * lum));
            } else {
              const [br, bg, bbb] = boostLedColor(rr, gg, bb);
              setPx(offX + lx, offY + ly, br, bg, bbb);
            }
          }
        }
      }

      // Blinking LIVE FEED + counter bottom-left
      const livePulse = prefersReduced ? 1 : 0.72 + 0.28 * Math.sin(now / 420);
      drawText(
        'LIVE FEED',
        2,
        50,
        Math.round(dimWhite[0] * livePulse),
        Math.round(dimWhite[1] * livePulse),
        Math.round(dimWhite[2] * livePulse),
        0,
        44,
      );
      const countTxt = total > 0 ? `${index + 1}/${total}` : '0/0';
      drawText(countTxt, 14, 57, radarBright[0], radarBright[1], radarBright[2], 0, 44);

      // Subtle vertical pixel divider between logo & data panel
      for (let y = 2; y < ROWS - 2; y += 2) {
        setPx(45, y, isIce ? 20 : 28, isIce ? 42 : 38, isIce ? 76 : 52);
      }

      // RIGHT: Crisp 2-line scrolling header + 5-row tabular telemetry (matching IMG_4249!)
      if (!item) {
        drawText('SKYRAIL LIVE', 49, 18, headerCol[0], headerCol[1], headerCol[2], 47, 126);
        drawText('CEKAM SIGNAL', 49, 30, labelCol[0], labelCol[1], labelCol[2], 47, 126);
      } else {
        const line1 = normalizeMatrixText(`${item.operator} ${item.callsign}`);
        const line2 = normalizeMatrixText(
          item.category === 'INT'
            ? item.model
            : item.spec
              ? `${item.spec.icao} ${item.spec.name}`
              : item.model,
        );
        const rightW = 126 - 49;

        // Smooth marquee that pauses at the start, scrolls completely to the final character,
        // pauses at the end, and loops cleanly — so 100% of text is always readable!
        const computeMarqueeShift = (textW: number, availW: number, speedColsPerSec: number): number => {
          const overflow = textW - availW;
          if (overflow <= 0) return 0;
          const pauseStart = 1.6;
          const pauseEnd = 1.6;
          const scrollDur = overflow / Math.max(6, speedColsPerSec);
          const totalCycle = pauseStart + scrollDur + pauseEnd;
          const t = (scrollOffsetRef.current / 11) % totalCycle;
          if (t <= pauseStart) return 0;
          if (t >= pauseStart + scrollDur) return overflow;
          return ((t - pauseStart) / scrollDur) * overflow;
        };

        const drawScrolling = (
          text: string,
          x: number,
          y: number,
          availW: number,
          col: [number, number, number],
          speedCols: number,
          clipLeft = 48,
          clipRight = 126,
        ) => {
          const w = measureTextCols(text);
          const shift = Math.round(computeMarqueeShift(w, availW, speedCols));
          drawText(text, x - shift, y, col[0], col[1], col[2], clipLeft, clipRight);
        };

        drawScrolling(line1, 49, 3, rightW, headerCol, 13, 48, 126);
        drawScrolling(line2, 49, 11, rightW, subCol, 16, 48, 126);

        // Build 5 crisp telemetry rows in metric units
        const isRailOrBus = item.category === 'RAIL';
        const isInt = item.category === 'INT';
        const isWx = item.category === 'WX';
        const isAcars = item.category === 'ACARS';
        const isBulletin = item.category === 'NOTAM';
        const distStr =
          (isInt || isAcars || isBulletin) && item.distKm >= 900
            ? isBulletin
              ? 'FIR'
              : 'SI'
            : `${formatDistanceSl(item.distKm).replace(',', '.')}km`;
        const routeStr =
          isInt || isBulletin
            ? normalizeMatrixText(item.from)
            : `${shortPlace(item.from, 7)}>${shortPlace(item.to, 7)}`;

        const rows: Array<[string, string, [number, number, number]]> = isRailOrBus
          ? [
              ['POT', routeStr, valCol],
              ['ZAM', normalizeMatrixText(item.midLabel), item.midLabel === 'Točno' ? radarBright : [255, 212, 72]],
              ['HIT', `${Math.round(item.speedKmh)}km/h`, valCol],
              ['RAZ', distStr, valCol],
              ['SMR', normalizeMatrixText(item.metrics[3]?.value || '—'), valCol],
            ]
          : isInt
            ? [
                ['ENO', normalizeMatrixText(item.from), valCol],
                ['CAS', normalizeMatrixText(item.metrics[0]?.value || '—'), valCol],
                ['STR', normalizeMatrixText(item.metrics[1]?.value || '—'), [255, 110, 130]],
                ['RAZ', distStr, valCol],
                ['SMR', normalizeMatrixText(item.metrics[3]?.value || '—'), valCol],
              ]
            : isAcars
              ? [
                  ['OZN', normalizeMatrixText(item.metrics[0]?.value || '—'), [200, 180, 255]],
                  ['MOD', normalizeMatrixText(item.metrics[1]?.value || 'VDL2'), subCol],
                  ['FRQ', normalizeMatrixText(`${item.metrics[2]?.value || '—'}${item.metrics[2]?.unit ? 'MHz' : ''}`), valCol],
                  ['CAS', normalizeMatrixText(item.metrics[3]?.value || '—'), valCol],
                  ['TXT', normalizeMatrixText(item.decodedDetail?.raw || item.model), valCol],
                ]
              : isBulletin
                ? [
                    ['CAT', normalizeMatrixText(item.metrics[0]?.value || '—'), headerCol],
                    [normalizeMatrixText(item.metrics[1]?.label.slice(0, 3) || 'VET'), normalizeMatrixText(`${item.metrics[1]?.value || '—'}${item.metrics[1]?.unit || ''}`), valCol],
                    [normalizeMatrixText(item.metrics[2]?.label.slice(0, 3) || 'QNH'), normalizeMatrixText(`${item.metrics[2]?.value || '—'}${item.metrics[2]?.unit || ''}`), subCol],
                    [normalizeMatrixText(item.metrics[3]?.label.slice(0, 3) || 'TMP'), normalizeMatrixText(`${item.metrics[3]?.value || '—'}${item.metrics[3]?.unit || ''}`), valCol],
                    ['RAZ', distStr, valCol],
                  ]
                : isWx
                  ? [
                      ['TMP', normalizeMatrixText(`${item.metrics[0]?.value || '—'}${item.metrics[0]?.unit || ''}`), subCol],
                      [normalizeMatrixText(item.metrics[1]?.label.slice(0, 3) || 'HIT'), normalizeMatrixText(`${item.metrics[1]?.value || '—'}${item.metrics[1]?.unit || ''}`), valCol],
                      [normalizeMatrixText(item.metrics[2]?.label.slice(0, 3) || 'VLG'), normalizeMatrixText(`${item.metrics[2]?.value || '—'}${item.metrics[2]?.unit || ''}`), radarBright],
                      [normalizeMatrixText(item.metrics[3]?.label.slice(0, 3) || 'TLK'), normalizeMatrixText(`${item.metrics[3]?.value || '—'}${item.metrics[3]?.unit || ''}`), valCol],
                      ['RAZ', distStr, valCol],
                    ]
                  : [
                      ['POT', routeStr, valCol],
                      ['VIS', normalizeMatrixText(`${item.metrics[0]?.value || '0'}${item.metrics[0]?.unit || 'm'}`), valCol],
                      ['HIT', `${Math.round(item.speedKmh)}km/h`, valCol],
                      ['RAZ', distStr, valCol],
                      ['SMR', normalizeMatrixText(item.metrics[3]?.value || '—'), valCol],
                    ];

        const startY = 22;
        const rowH = 8;
        const valAvailW = 126 - 70;
        rows.forEach(([k, v, vc], idx) => {
          const ry = startY + idx * rowH;
          drawText(k, 49, ry, labelCol[0], labelCol[1], labelCol[2], 48, 68);
          const vColUse = isIce ? valCol : vc;
          drawScrolling(v, 70, ry, valAvailW, vColUse, 14, 69, 126);
        });
      }

      // Render circular glowing physical HUB75 LED matrix dots onto canvas
      ctx.fillStyle = '#04060b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cellW = canvas.width / COLS;
      const cellH = canvas.height / ROWS;
      const dotR = Math.min(cellW, cellH) * 0.36;
      const glowR = dotR * 1.48;

      for (let y = 0; y < ROWS; y += 1) {
        const py = (y + 0.5) * cellH;
        for (let x = 0; x < COLS; x += 1) {
          const px = (x + 0.5) * cellW;
          const idx = (y * COLS + x) * 3;
          const r = frame[idx];
          const g = frame[idx + 1];
          const b = frame[idx + 2];

          if (r === 0 && g === 0 && b === 0) {
            ctx.fillStyle = '#0d121d';
            ctx.beginPath();
            ctx.arc(px, py, dotR, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Soft phosphor LED bloom
            ctx.fillStyle = `rgba(${r},${g},${b},0.28)`;
            ctx.beginPath();
            ctx.arc(px, py, glowR, 0, Math.PI * 2);
            ctx.fill();

            // Crisp bright LED core
            ctx.fillStyle = `rgb(${r},${g},${b})`;
            ctx.beginPath();
            ctx.arc(px, py, dotR * 1.05, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [item, index, total, palette, logoVersion]);

  return (
    <div className={`w-full flex flex-col items-center justify-center gap-3 ${className}`}>
      {/* Offscreen host rendering the exact real OperatorLogo vector for low-pixel sampling */}
      <div
        ref={svgHostRef}
        className="pointer-events-none fixed -left-[9999px] -top-[9999px] w-[120px] h-[90px] opacity-0"
        aria-hidden="true"
      >
        {item && <OperatorLogo operatorKey={item.operatorKey} animated={false} className="w-full h-full" />}
      </div>

      {/* Matte black physical LED panel bezel */}
      <div
        className={`relative w-full ${
          compact ? 'max-w-3xl' : 'max-w-6xl'
        } rounded-2xl bg-[#070a10] p-2 sm:p-3 border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)]`}
      >
        <div className="relative w-full aspect-[2/1] rounded-xl overflow-hidden bg-[#04060b] border border-black">
          <canvas
            ref={canvasRef}
            className="w-full h-full block"
            aria-label={
              item
                ? `LED matrika: ${item.operator} ${item.callsign}, ${item.from} do ${item.to}`
                : 'LED matrika v pripravljenosti'
            }
          />
        </div>

        {/* Tiny minimal corner palette toggle (RGB Matrix vs Mono Ice-Blue) */}
        <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[10px] sm:text-xs font-mono-tech text-slate-400">
          <span className="truncate">
            {item ? `${item.categoryLabel} · ${item.source}` : 'LED matrika 128×64'}
          </span>
          <div className="inline-flex items-center p-0.5 rounded-lg bg-white/[0.06] border border-white/[0.08] shrink-0">
            <button
              type="button"
              onClick={() => setPalette('rgb')}
              className={`px-2 py-0.5 rounded-md font-semibold transition-colors ${
                palette === 'rgb'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              RGB
            </button>
            <button
              type="button"
              onClick={() => setPalette('ice')}
              className={`px-2 py-0.5 rounded-md font-semibold transition-colors ${
                palette === 'ice'
                  ? 'bg-sky-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Ledeno modra
            </button>
          </div>
        </div>

        {/* Full unwrapped readable text beneath the LED matrix so zero text is ever cut off */}
        {item && (item.category === 'INT' || item.category === 'ACARS' || item.category === 'NOTAM' || item.model.length > 34) && (
          <div className="mt-2 rounded-xl bg-black/55 border border-white/[0.08] px-3 py-2 text-left max-h-24 overflow-y-auto sky-scroll">
            <p className="text-[11px] sm:text-xs font-mono-tech text-slate-200 leading-relaxed whitespace-normal break-words m-0">
              {item.decodedDetail ? `${item.decodedDetail.title} — ${item.decodedDetail.summary}` : item.model}
            </p>
            {item.decodedDetail?.raw && (
              <pre className="text-[10px] font-mono-tech text-slate-400 whitespace-pre-wrap break-words mt-1 m-0">
                {item.decodedDetail.raw}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
