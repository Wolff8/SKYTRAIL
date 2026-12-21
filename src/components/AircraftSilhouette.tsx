import type { SilhouetteId } from '../data/aircraftDatabase.ts';

interface AircraftSilhouetteProps {
  silhouette: SilhouetteId;
  color?: string;
  className?: string;
  showHorizon?: boolean;
}

/**
 * Helper: realistic underwing turbofan pod with pylon, intake lip, fan ring,
 * nacelle cowling, and exhaust nozzle cone.
 */
function TurbofanPod({
  x,
  y,
  w,
  h,
  color,
  flatBottom = false,
  chevrons = false,
  pylonTopY,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  flatBottom?: boolean;
  chevrons?: boolean;
  pylonTopY?: number;
}) {
  const cy = y + h / 2;
  const r = Math.min(h / 2, 7);
  const bodyPath = flatBottom
    ? `M${x + 2} ${y} L${x + w - 4} ${y} Q${x + w} ${y + 2} ${x + w} ${y + h - 3} Q${x + w - 4} ${y + h} ${x + w - 10} ${y + h} L${x + 4} ${y + h} Q${x} ${y + h - 2} ${x} ${y + h * 0.45} Q${x} ${y} ${x + 2} ${y} Z`
    : `M${x + r} ${y} L${x + w - 4} ${y + 0.5} Q${x + w} ${cy} ${x + w - 4} ${y + h - 0.5} L${x + r} ${y + h} Q${x} ${y + h} ${x} ${cy} Q${x} ${y} ${x + r} ${y} Z`;
  return (
    <g>
      {pylonTopY !== undefined && (
        <path
          d={`M${x + 5} ${pylonTopY} L${x + w * 0.72} ${pylonTopY} L${x + w * 0.62} ${y + 2} L${x + 6} ${y + 2} Z`}
          fill="currentColor"
          opacity="0.72"
        />
      )}
      <path d={bodyPath} fill="#0b1222" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      {/* Intake lip highlight */}
      <line x1={x + 2} y1={y + 2.5} x2={x + 2} y2={y + h - 2.5} stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      {/* Fan shroud band */}
      <line x1={x + w * 0.3} y1={y + 1.5} x2={x + w * 0.3} y2={y + h - 1.5} stroke={color} strokeWidth="1.2" opacity="0.55" />
      {/* Exhaust core cone */}
      <path d={`M${x + w - 1} ${y + h * 0.25} L${x + w + 8} ${cy} L${x + w - 1} ${y + h * 0.75} Z`} fill="#475569" />
      {chevrons && (
        <path
          d={`M${x + w - 2} ${y + 1} L${x + w - 6} ${y + h * 0.33} L${x + w - 2} ${cy} L${x + w - 6} ${y + h * 0.67} L${x + w - 2} ${y + h - 1}`}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="1.2"
          opacity="0.8"
        />
      )}
    </g>
  );
}

/** Helper: turboprop nacelle with spinning blade blur disc & spinner */
function TurbopropPod({
  x,
  y,
  w,
  h,
  color,
  bladeH = 22,
  opacity = 1,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  bladeH?: number;
  opacity?: number;
}) {
  const cy = y + h / 2;
  return (
    <g opacity={opacity}>
      <path
        d={`M${x} ${cy - 3} Q${x + 4} ${y} ${x + 12} ${y} L${x + w} ${y + 1} L${x + w - 4} ${y + h} L${x + 10} ${y + h} Q${x + 2} ${y + h} ${x} ${cy + 3} Z`}
        fill="#0b1222"
        stroke={color}
        strokeWidth="1.8"
      />
      <ellipse cx={x - 1} cy={cy} rx="2" ry={bladeH / 2} fill={color} opacity="0.58" />
      <circle cx={x - 1} cy={cy} r="2.6" fill="#f8fafc" />
    </g>
  );
}

export function AircraftSilhouette({
  silhouette,
  color = '#10b981',
  className = 'w-full h-full',
  showHorizon = true,
}: AircraftSilhouetteProps) {
  const renderVehicle = () => {
    switch (silhouette) {
      /* ---------------- GENERAL AVIATION & GLIDER ---------------- */
      case 'glider-ogn':
        return (
          <g>
            {/* Thermal lift dashed wave */}
            <path d="M52 104 Q112 88 180 94 T312 82" stroke={color} strokeWidth="1.4" strokeDasharray="5 6" opacity="0.45" fill="none" />
            {/* Sleek ultra-slender composite sailplane fuselage + T-tail */}
            <path
              d="M52 72 C68 62 94 58 134 58 C166 58 186 64 210 66 L288 67 L300 22 L310 22 L302 70 L286 76 L194 79 C140 82 88 81 58 76 Z"
              fill="url(#sil-body)"
            />
            {/* T-tail horizontal stabilizer */}
            <path d="M290 21 L326 21 L322 25 L292 25 Z" fill={color} />
            {/* Long flush bubble canopy */}
            <path d="M84 61 C104 56 126 57 146 65 L80 67 Z" fill={color} opacity="0.82" />
            {/* Sweeping high-aspect-ratio composite wing perspective */}
            <path d="M138 64 L320 40 L328 32 L332 34 L322 46 L146 70 Z" fill="#f8fafc" opacity="0.92" />
            <path d="M138 67 L46 46 L40 40 L44 38 L52 44 L144 63 Z" fill={color} opacity="0.52" />
            {/* Retractable belly wheel hint */}
            <circle cx="132" cy="83" r="3.6" fill="#0b1222" stroke={color} strokeWidth="1.8" />
          </g>
        );

      case 'cessna-high':
        return (
          <g>
            {/* High cantilever wing + iconic diagonal strut */}
            <path d="M112 40 L214 40 L208 46 L116 46 Z" fill="#f8fafc" opacity="0.96" />
            <line x1="162" y1="46" x2="140" y2="82" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
            {/* Classic boxy stepped cabin fuselage */}
            <path
              d="M46 76 L76 58 L108 50 L150 48 L194 58 L266 64 L292 24 L306 24 L294 72 L272 79 L204 84 L124 88 L66 86 L48 80 Z"
              fill="url(#sil-body)"
            />
            <path d="M116 54 L148 53 L152 66 L112 66 Z" fill={color} opacity="0.82" />
            <path d="M158 55 L182 57 L180 66 L158 66 Z" fill={color} opacity="0.58" />
            <line x1="72" y1="85" x2="70" y2="104" stroke="#cbd5e1" strokeWidth="2.4" />
            <line x1="142" y1="86" x2="148" y2="105" stroke="#cbd5e1" strokeWidth="2.8" />
            <ellipse cx="70" cy="105" rx="6" ry="5" fill="#0b1222" stroke={color} strokeWidth="2.2" />
            <ellipse cx="148" cy="106" rx="7" ry="5.5" fill="#0b1222" stroke={color} strokeWidth="2.2" />
            <ellipse cx="42" cy="76" rx="2.5" ry="26" fill={color} opacity="0.6" />
            <circle cx="44" cy="76" r="3.5" fill={color} />
          </g>
        );

      case 'piper-low':
        return (
          <g>
            {/* Rounded Piper nose + low wing */}
            <path
              d="M48 76 L78 65 L112 56 L160 56 L196 66 L268 70 L294 32 L308 32 L294 76 L270 84 L190 88 L112 88 L56 82 Z"
              fill="url(#sil-body)"
            />
            {/* Thick low wing slab */}
            <path d="M116 78 L194 76 L186 89 L122 89 Z" fill={color} opacity="0.88" />
            <path d="M112 61 L148 60 L152 71 L108 71 Z" fill={color} opacity="0.8" />
            <path d="M158 62 L180 63 L178 71 L158 71 Z" fill={color} opacity="0.58" />
            <line x1="72" y1="83" x2="70" y2="103" stroke="#cbd5e1" strokeWidth="2.2" />
            <line x1="150" y1="88" x2="154" y2="104" stroke="#cbd5e1" strokeWidth="2.4" />
            <circle cx="70" cy="104" r="4.5" fill="#0b1222" stroke={color} strokeWidth="2" />
            <circle cx="154" cy="105" r="5" fill="#0b1222" stroke={color} strokeWidth="2" />
            <ellipse cx="44" cy="76" rx="2.5" ry="24" fill={color} opacity="0.6" />
          </g>
        );

      case 'diamond-twin':
        return (
          <g>
            {/* True-to-life Diamond DA42 Twin Star: sleek composite fuselage, sharp nosecone, low wing, twin diesel nacelles, swept T-tail */}
            {/* Far-side wing hint & subtle perspective shadow */}
            <path d="M138 77 L192 68 L196 71 L148 80 Z" fill={color} opacity="0.28" />
            {/* Far-side diesel engine nacelle (subtle depth behind fuselage) */}
            <path
              d="M118 76 C122 71 136 69 156 71 L162 77 L122 80 Z"
              fill="#0b1222"
              stroke={color}
              strokeWidth="1.2"
              opacity="0.45"
            />
            <ellipse cx="116" cy="76" rx="1.6" ry="16" fill={color} opacity="0.32" />

            {/* Sleek main composite fuselage + razor-thin tail boom + tall swept vertical fin */}
            <path
              d="M28 79 C42 71 64 64 90 59 C112 52 134 50 156 54 C172 58 186 65 204 68 L280 68 C288 68 294 64 298 56 L316 18 L328 18 L312 68 C306 76 296 80 282 80 L204 82 C176 85 138 86 102 86 C72 86 44 85 28 79 Z"
              fill="url(#sil-body)"
              stroke="#e2e8f0"
              strokeWidth="0.9"
              strokeOpacity="0.35"
            />

            {/* Signature DA42 high swept T-tail horizontal stabilizer */}
            <path
              d="M294 17 L342 17 L336 22 L300 22 Z"
              fill={color}
              stroke="#f8fafc"
              strokeWidth="0.7"
              strokeOpacity="0.5"
            />
            {/* Rudder hinge seam */}
            <line x1="318" y1="22" x2="306" y2="70" stroke="#050811" strokeWidth="1" opacity="0.55" />

            {/* Wrap-around panoramic teardrop canopy + iconic slanted rear frame */}
            <path
              d="M84 61 C100 54 124 51 148 55 C158 58 166 63 170 69 L82 69 C78 66 80 63 84 61 Z"
              fill="#071122"
              stroke={color}
              strokeWidth="1.5"
            />
            {/* Canopy mullion / glare highlight */}
            <line x1="126" y1="53" x2="122" y2="69" stroke={color} strokeWidth="1.6" opacity="0.85" />
            <path d="M90 61 C108 55 128 54 146 57" fill="none" stroke="#e0f2fe" strokeWidth="1.1" opacity="0.55" />

            {/* Distinct DA42 twin nose landing/taxi lights + slender nose pitot */}
            <ellipse cx="38" cy="79" rx="3.2" ry="1.8" fill="#fef08a" opacity="0.95" />
            <line x1="28" y1="79" x2="16" y2="79" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" />

            {/* Long slender low-mounted composite wing + upturned Diamond winglet */}
            <path
              d="M118 81 L182 80 L236 74 L240 62 L244 63 L240 77 L176 86 L112 86 Z"
              fill="#f8fafc"
              opacity="0.92"
            />
            <path d="M118 83 L178 82 L232 76" fill="none" stroke={color} strokeWidth="1.6" opacity="0.9" />

            {/* Near-side sleek Austro/Thielert diesel nacelle mounted FORWARD on the low wing */}
            <path
              d="M92 78 C96 73 108 71 124 71 L156 74 L152 84 L120 87 C104 87 94 84 92 78 Z"
              fill="#0b1222"
              stroke={color}
              strokeWidth="1.8"
            />
            {/* Cooling chin intake slit + exhaust pipe */}
            <path d="M96 79 L106 79 L105 83 L97 82 Z" fill={color} opacity="0.65" />
            <line x1="146" y1="84" x2="154" y2="87" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
            {/* 3-blade constant-speed propeller blur disc & pointed white spinner */}
            <ellipse cx="89" cy="78" rx="1.8" ry="20" fill={color} opacity="0.65" />
            <path d="M84 78 L92 75 L92 81 Z" fill="#f8fafc" />

            {/* Belly VHF antenna + dorsal GPS dome */}
            <line x1="210" y1="81" x2="216" y2="90" stroke="#94a3b8" strokeWidth="1.2" />
            <rect x="190" y="63" width="6" height="3" rx="1.5" fill="#e2e8f0" opacity="0.8" />
          </g>
        );

      case 'cirrus':
        return (
          <g>
            <path
              d="M42 78 C72 64 114 52 166 55 C196 58 220 66 266 68 L294 30 L308 32 L292 76 L270 84 L196 89 L112 91 L48 82 Z"
              fill="url(#sil-body)"
            />
            <path d="M114 59 C138 56 162 59 178 69 L110 71 Z" fill={color} opacity="0.82" />
            <ellipse cx="74" cy="102" rx="11" ry="4.5" fill={color} opacity="0.9" />
            <ellipse cx="148" cy="102" rx="12" ry="4.5" fill={color} opacity="0.9" />
            <line x1="74" y1="84" x2="74" y2="99" stroke="#cbd5e1" strokeWidth="2.2" />
            <line x1="148" y1="88" x2="148" y2="99" stroke="#cbd5e1" strokeWidth="2.2" />
            <ellipse cx="38" cy="78" rx="2.5" ry="23" fill={color} opacity="0.65" />
          </g>
        );

      case 'pilatus-pc12':
        return (
          <g>
            <path
              d="M32 76 L76 62 L122 52 L214 54 L268 64 L296 18 L312 18 L296 74 L270 84 L194 90 L98 88 L40 80 Z"
              fill="url(#sil-body)"
            />
            <path d="M278 16 L324 16 L318 22 L282 22 Z" fill={color} />
            <path d="M106 58 L128 57 L132 68 L100 69 Z" fill={color} opacity="0.84" />
            {[150, 168, 186, 204, 222].map((x) => (
              <circle key={x} cx={x} cy="66" r="3" fill={color} opacity="0.68" />
            ))}
            <path d="M254 84 L278 96 L288 94 L270 82 Z" fill={color} opacity="0.85" />
            <ellipse cx="28" cy="76" rx="2.8" ry="28" fill={color} opacity="0.7" />
          </g>
        );

      /* ---------------- BUSINESS JETS ---------------- */
      case 'cessna-citation':
        return (
          <g>
            <path
              d="M26 80 C56 66 88 60 124 60 L226 60 C248 60 268 62 282 64 L302 26 L318 26 L304 72 L288 80 L234 85 L112 86 L44 85 Z"
              fill="url(#sil-body)"
            />
            <path d="M282 42 L322 42 L316 46 L286 46 Z" fill={color} />
            <path d="M78 64 L102 62 L106 70 L74 71 Z" fill={color} opacity="0.88" />
            {[132, 150, 168, 186, 204].map((x) => (
              <circle key={x} cx={x} cy="69" r="3" fill={color} opacity="0.72" />
            ))}
            <TurbofanPod x={228} y={54} w={46} h={13} color={color} />
            <path d="M138 78 L206 75 L192 90 L150 90 Z" fill={color} opacity="0.75" />
          </g>
        );

      case 'gulfstream-global':
        return (
          <g>
            <path
              d="M18 80 C50 64 84 58 126 58 L242 58 C264 58 278 60 290 62 L310 16 L326 16 L310 68 L294 80 L236 85 L104 86 L34 86 Z"
              fill="url(#sil-body)"
            />
            <path d="M288 15 L334 15 L328 21 L292 21 Z" fill={color} />
            <path d="M68 62 L92 60 L96 68 L62 69 Z" fill={color} opacity="0.88" />
            {[122, 142, 162, 182, 202, 222].map((x) => (
              <ellipse key={x} cx={x} cy="68" rx="5.5" ry="3.8" fill={color} opacity="0.75" />
            ))}
            <TurbofanPod x={240} y={52} w={52} h={16} color={color} />
            <path d="M138 79 L204 75 L190 90 L148 90 Z" fill={color} opacity="0.72" />
          </g>
        );

      /* ---------------- REGIONAL TURBOPROPS & JETS ---------------- */
      case 'atr-turboprop':
        return (
          <g>
            <path
              d="M28 76 C54 60 80 56 116 56 L260 56 L288 60 L306 18 L322 18 L306 70 L286 80 L240 85 L88 86 L40 82 Z"
              fill="url(#sil-body)"
            />
            <path d="M286 16 L332 16 L326 22 L292 22 Z" fill={color} />
            <path d="M134 50 L206 50 L198 58 L140 58 Z" fill="#f8fafc" opacity="0.95" />
            {/* Twin wing-mounted turboprops (port + starboard depth offset) */}
            <TurbopropPod x={144} y={56} w={46} h={12} color={color} bladeH={24} />
            <TurbopropPod x={164} y={59} w={38} h={10} color={color} bladeH={20} opacity={0.55} />
            <path d="M56 64 L76 61 L78 69 L50 70 Z" fill={color} opacity="0.86" />
            {[100, 114, 128, 206, 220, 234, 248].map((x) => (
              <circle key={x} cx={x} cy="67" r="2.5" fill={color} opacity="0.65" />
            ))}
          </g>
        );

      case 'dash8':
        return (
          <g>
            <path
              d="M20 78 C46 62 74 56 112 56 L270 56 L294 62 L314 14 L330 14 L314 72 L290 81 L240 85 L78 86 L28 84 Z"
              fill="url(#sil-body)"
            />
            <path d="M294 12 L340 12 L334 18 L298 18 Z" fill={color} />
            <path d="M130 50 L198 50 L192 58 L136 58 Z" fill="#f8fafc" opacity="0.95" />
            <TurbopropPod x={138} y={56} w={56} h={13} color={color} bladeH={26} />
            <path d="M48 64 L68 62 L70 70 L44 71 Z" fill={color} opacity="0.86" />
            {[94, 108, 122, 200, 214, 228, 242, 256].map((x) => (
              <circle key={x} cx={x} cy="67" r="2.4" fill={color} opacity="0.62" />
            ))}
          </g>
        );

      case 'embraer':
        return (
          <g>
            <path
              d="M22 79 C50 62 78 58 116 58 L266 58 L292 63 L312 24 L326 26 L310 74 L288 83 L236 86 L76 87 L30 85 Z"
              fill="url(#sil-body)"
            />
            <path d="M56 64 L78 62 L80 69 L50 70 Z" fill={color} opacity="0.86" />
            {[98, 112, 126, 140, 154, 168, 182, 196, 210, 224, 238, 252].map((x) => (
              <circle key={x} cx={x} cy="68" r="2.3" fill={color} opacity="0.62" />
            ))}
            <TurbofanPod x={144} y={78} w={40} h={15} color={color} pylonTopY={72} />
            <path d="M180 76 L214 72 L224 58 L229 60 L218 78 L178 82 Z" fill={color} opacity="0.9" />
          </g>
        );

      case 'crj':
        return (
          <g>
            <path
              d="M16 80 C44 66 72 62 106 62 L264 62 L292 66 L310 20 L326 20 L310 72 L288 80 L238 83 L74 84 L24 84 Z"
              fill="url(#sil-body)"
            />
            <path d="M290 19 L336 19 L330 24 L294 24 Z" fill={color} />
            <TurbofanPod x={236} y={56} w={46} h={14} color={color} />
            <path d="M52 67 L70 66 L72 72 L46 73 Z" fill={color} opacity="0.85" />
            {[92, 106, 120, 134, 148, 162, 176, 190, 204, 218].map((x) => (
              <circle key={x} cx={x} cy="71" r="2.1" fill={color} opacity="0.62" />
            ))}
          </g>
        );

      /* ---------------- AIRBUS (ROUND NOSE, SHARKLETS, FLAT VISOR, STRAIGHT FIN) ---------------- */
      case 'a319':
      case 'a320':
      case 'a321': {
        const stretch = silhouette === 'a321' ? 24 : silhouette === 'a319' ? -20 : 0;
        const nX = 44 - stretch * 0.5;
        const tX = 290 + stretch * 0.5;
        const winCount = silhouette === 'a321' ? 16 : silhouette === 'a319' ? 9 : 12;
        return (
          <g>
            {/* Airbus signature wide BLUNT ROUNDED egg-nose + STRAIGHT tailfin leading edge (no dorsal fillet!) */}
            <path
              d={`M${nX} 75 C${nX + 3} 56 ${nX + 20} 49 ${nX + 54} 49 L${tX - 24} 49 C${tX - 6} 49 ${tX + 4} 52 ${tX + 10} 57 L${tX + 26} 12 L${tX + 40} 12 L${tX + 26} 73 L${tX - 10} 83 L${tX - 58} 86 L${nX + 48} 87 C${nX + 16} 87 ${nX} 83 ${nX} 75 Z`}
              fill="url(#sil-body)"
              stroke="#e2e8f0"
              strokeWidth="0.9"
              strokeOpacity="0.32"
            />
            {/* Signature Airbus high, FLAT-BOTTOMED cockpit window + subtle black outline */}
            <path
              d={`M${nX + 14} 57 L${nX + 42} 57 L${nX + 42} 65 L${nX + 10} 65 Z`}
              fill="#060c18"
              stroke={color}
              strokeWidth="1.4"
            />
            <line x1={nX + 24} y1="57" x2={nX + 24} y2="65" stroke={color} strokeWidth="0.9" opacity="0.7" />
            {/* Fuselage doors (A321 clearly shows 4 door pairs vs A319/A320) */}
            <rect x={nX + 50} y={59} width="5" height="12" rx="1" fill="#060c18" opacity="0.6" />
            {silhouette === 'a321' ? (
              <>
                <rect x={nX + 112} y={59} width="4.5" height="11" rx="1" fill="#060c18" opacity="0.6" />
                <rect x={tX - 96} y={59} width="4.5" height="11" rx="1" fill="#060c18" opacity="0.6" />
              </>
            ) : (
              <rect x="164" y="61" width="5" height="7" rx="1" fill="#060c18" opacity="0.55" />
            )}
            <rect x={tX - 36} y={59} width="5" height="12" rx="1" fill="#060c18" opacity="0.6" />
            {/* Airbus vertical-oval cabin windows */}
            {Array.from({ length: winCount }).map((_, idx) => (
              <rect
                key={idx}
                x={nX + 64 + idx * 12}
                y={62}
                width="3.6"
                height="5.6"
                rx="1.6"
                fill={color}
                opacity="0.66"
              />
            ))}
            {/* Prominent Airbus flap-track fairings under trailing edge */}
            <path d="M168 85 L182 92 L185 86 L172 84 Z" fill="#cbd5e1" opacity="0.7" />
            <path d="M190 85 L203 91 L206 85 L193 84 Z" fill="#cbd5e1" opacity="0.7" />
            {/* Belly VHF blade antenna + APU cone exhaust */}
            <line x1="118" y1="86" x2="122" y2="94" stroke="#cbd5e1" strokeWidth="1.5" />
            {/* LARGE circular Airbus LEAP/PW1100G turbofan pod */}
            <TurbofanPod x={128} y={78} w={48} h={22} color={color} pylonTopY={70} />
            {/* Swept wing + tall single curved Airbus SHARKLET (points UP only!) */}
            <path d="M140 74 L214 69 C226 67 232 55 235 42 L241 44 C237 62 230 74 214 77 L138 82 Z" fill={color} opacity="0.95" />
            {/* Horizontal stabilizer */}
            <path d={`M${tX - 2} 72 L${tX + 30} 75 L${tX + 25} 80 L${tX - 8} 77 Z`} fill="#cbd5e1" opacity="0.78" />
          </g>
        );
      }

      case 'a330':
      case 'a350': {
        const is350 = silhouette === 'a350';
        return (
          <g>
            {/* Sleek widebody fuselage */}
            <path
              d="M16 78 C34 54 66 48 108 48 L272 48 L302 56 L322 10 L336 10 L320 72 L292 84 L236 88 L76 89 C38 89 22 85 16 78 Z"
              fill="url(#sil-body)"
            />
            {/* A350 iconic black raccoon mask vs A330 cockpit */}
            {is350 ? (
              <path d="M32 61 Q48 53 72 56 L70 66 Q48 68 28 65 Z" fill="#050811" stroke={color} strokeWidth="1.4" />
            ) : (
              <path d="M38 59 Q54 55 68 57 L68 65 L34 65 Z" fill="#0b1222" stroke={color} strokeWidth="1.2" />
            )}
            {[86, 100, 114, 128, 142, 156, 170, 184, 198, 212, 226, 240, 254].map((x) => (
              <rect key={x} x={x} y="60" width="4.2" height="5.5" rx="1.5" fill={color} opacity="0.58" />
            ))}
            {/* Flap track fairings */}
            {[178, 198, 218].map((fx) => (
              <path key={fx} d={`M${fx} 87 L${fx + 14} 93 L${fx + 16} 88 L${fx + 2} 85 Z`} fill="currentColor" opacity="0.72" />
            ))}
            {/* Large twin widebody engines */}
            <TurbofanPod x={136} y={76} w={56} h={24} color={color} pylonTopY={70} />
            {/* Curved scimitar wingtip (A350) / tall angled winglet (A330) */}
            <path
              d={
                is350
                  ? 'M148 73 L228 67 C240 64 248 52 252 40 L257 42 C252 58 242 72 226 76 L146 82 Z'
                  : 'M148 73 L220 70 L236 52 L241 54 L224 77 L146 82 Z'
              }
              fill={color}
              opacity="0.92"
            />
          </g>
        );
      }

      case 'a380':
        return (
          <g>
            {/* Unmistakable full-length double-deck whale fuselage */}
            <path
              d="M14 74 C22 44 58 34 112 34 L268 34 C290 34 304 42 314 52 L330 6 L346 6 L330 74 L298 90 L238 96 L72 96 C34 96 18 88 14 74 Z"
              fill="url(#sil-body)"
            />
            {/* Signature low-slung main-deck nose cockpit */}
            <path d="M36 58 Q50 53 64 55 L64 63 L30 64 Z" fill="#0b1222" stroke={color} strokeWidth="1.2" />
            {/* Upper deck FULL-LENGTH windows */}
            {[82, 96, 110, 124, 138, 152, 166, 180, 194, 208, 222, 236, 250, 264].map((x) => (
              <rect key={`u-${x}`} x={x} y="47" width="4" height="4.8" rx="1.2" fill={color} opacity="0.62" />
            ))}
            {/* Main deck FULL-LENGTH windows */}
            {[74, 88, 102, 116, 130, 144, 158, 172, 186, 200, 214, 228, 242, 256, 270].map((x) => (
              <rect key={`l-${x}`} x={x} y="66" width="4" height="4.8" rx="1.2" fill={color} opacity="0.62" />
            ))}
            {/* FOUR DISTINCT ENGINES (inboard + outboard + perspective far-side) */}
            <TurbofanPod x={118} y={84} w={38} h={17} color={color} pylonTopY={78} />
            <TurbofanPod x={166} y={86} w={34} h={15} color={color} pylonTopY={80} />
            {/* Subtle far-side wing engines indicator */}
            <circle cx="144" cy="107" r="2.2" fill={color} opacity="0.7" />
            <circle cx="154" cy="107" r="2.2" fill={color} opacity="0.7" />
            <circle cx="184" cy="107" r="2.2" fill={color} opacity="0.7" />
            <circle cx="194" cy="107" r="2.2" fill={color} opacity="0.7" />
            {/* Tiny A380 wingtip fence */}
            <path d="M220 76 L246 70 L248 62 L252 63 L250 78 L218 84 Z" fill={color} opacity="0.88" />
          </g>
        );

      /* ---------------- BOEING (POINTED NOSE, DORSAL FILLET, FLAT NACELLE, SPLIT SCIMITAR) ---------------- */
      case 'b737':
        return (
          <g>
            {/* Unmistakable SHARP pointed Boeing 737 radome + HUGE forward-swept DORSAL TAIL FILLET */}
            <path
              d="M14 82 L44 63 L72 56 L266 56 L282 55 L306 38 L322 14 L336 14 L322 72 L296 84 L236 86 L72 86 L24 85 Z"
              fill="url(#sil-body)"
              stroke="#e2e8f0"
              strokeWidth="0.9"
              strokeOpacity="0.32"
            />
            {/* Sharp angled V-brow Boeing 737 cockpit windshield + iconic side chevron window */}
            <path
              d="M42 66 L64 60 L78 60 L74 68 L36 70 Z"
              fill="#060c18"
              stroke={color}
              strokeWidth="1.4"
            />
            {/* Dorsal fillet accent highlight so Boeing tail silhouette pops instantly */}
            <path d="M276 56 L306 38 L322 14" fill="none" stroke={color} strokeWidth="2" opacity="0.85" />
            {/* Rectangular-rounded Boeing windows */}
            {[94, 108, 122, 136, 150, 164, 178, 192, 206, 220, 234, 248, 262].map((x) => (
              <rect key={x} x={x} y="65" width="4.4" height="4.8" rx="1" fill={color} opacity="0.62" />
            ))}
            {/* Characteristic flat-bottomed CFM / LEAP "hamster pouch" engine tucked FORWARD of wing */}
            <TurbofanPod x={122} y={79} w={50} h={18} color={color} flatBottom pylonTopY={72} />
            {/* Iconic Split Scimitar Winglet (points UP AND DOWN simultaneously!) */}
            <path
              d="M174 75 L224 68 L236 42 L242 44 L230 70 L242 94 L236 96 L220 77 L172 82 Z"
              fill={color}
              opacity="0.96"
            />
            {/* Subtle white wing leading highlight */}
            <path d="M178 75 L224 68 L238 43" fill="none" stroke="#f8fafc" strokeWidth="1" opacity="0.55" />
          </g>
        );

      case 'b747':
        return (
          <g>
            {/* Unmistakable Queen of the Skies upper-deck hump */}
            <path
              d="M14 80 L48 56 C68 38 98 34 138 34 C158 34 176 44 190 50 L278 50 L304 56 L324 8 L338 8 L322 72 L292 86 L236 90 L70 92 L22 86 Z"
              fill="url(#sil-body)"
            />
            {/* High upper-deck cockpit */}
            <path d="M52 50 L76 47 L78 54 L46 56 Z" fill="#0b1222" stroke={color} strokeWidth="1.2" />
            {/* Upper hump windows */}
            {[90, 104, 118, 132, 146, 160].map((x) => (
              <circle key={`h-${x}`} cx={x} cy="49" r="2.6" fill={color} opacity="0.68" />
            ))}
            {/* Main deck windows */}
            {[64, 78, 92, 106, 120, 134, 148, 162, 176, 190, 204, 218, 232, 246, 260].map((x) => (
              <rect key={`m-${x}`} x={x} y="66" width="3.8" height="4.6" rx="1.2" fill={color} opacity="0.56" />
            ))}
            {/* FOUR DISTINCT ENGINES */}
            <TurbofanPod x={122} y={80} w={38} h={17} color={color} pylonTopY={74} />
            <TurbofanPod x={172} y={82} w={34} h={15} color={color} pylonTopY={76} />
            {/* Canted 747-400 winglet */}
            <path d="M222 72 L250 68 L260 54 L264 56 L252 75 L220 79 Z" fill={color} opacity="0.88" />
          </g>
        );

      case 'b757-767':
        return (
          <g>
            <path
              d="M14 78 L46 58 L82 52 L286 52 L306 58 L324 16 L336 16 L320 72 L292 84 L236 86 L68 87 L22 84 Z"
              fill="url(#sil-body)"
            />
            <path d="M44 61 L68 58 L70 65 L40 66 Z" fill="#0b1222" stroke={color} strokeWidth="1.2" />
            {[86, 100, 114, 128, 142, 156, 170, 184, 198, 212, 226, 240, 254, 268].map((x) => (
              <rect key={x} x={x} y="63" width="3.8" height="5" rx="1.3" fill={color} opacity="0.58" />
            ))}
            <TurbofanPod x={144} y={77} w={48} h={20} color={color} pylonTopY={71} />
            <path d="M180 74 L224 68 L238 48 L244 50 L228 76 L178 82 Z" fill={color} opacity="0.9" />
          </g>
        );

      case 'b777-787':
        return (
          <g>
            {/* Iconic knife-blade flat tailcone (777) & graceful swept nose (787) */}
            <path
              d="M12 78 C38 54 72 48 118 48 L286 48 L314 58 L328 10 L342 10 L326 70 L300 84 L238 90 L70 90 C34 90 16 86 12 78 Z"
              fill="url(#sil-body)"
            />
            <path d="M36 60 L66 56 L68 65 L32 66 Z" fill="#0b1222" stroke={color} strokeWidth="1.2" />
            {[84, 98, 112, 126, 140, 154, 168, 182, 196, 210, 224, 238, 252, 266].map((x) => (
              <rect key={x} x={x} y="61" width="4" height="5.5" rx="1.4" fill={color} opacity="0.58" />
            ))}
            {/* Massive GE90 / GEnx twin turbofans with serrated chevron exhausts */}
            <TurbofanPod x={132} y={76} w={60} h={26} color={color} chevrons pylonTopY={69} />
            {/* Graceful raked curved wingtip */}
            <path d="M150 74 L232 66 C248 62 258 52 266 44 L271 46 C262 58 248 70 232 75 L148 82 Z" fill={color} opacity="0.92" />
          </g>
        );

      /* ---------------- MILITARY TRANSPORT (4 CLEAR ENGINES!) ---------------- */
      case 'a400m':
        return (
          <g>
            <path
              d="M20 78 C40 56 68 46 106 46 L232 46 L292 60 L314 10 L332 10 L316 74 L278 86 L206 94 L66 94 C36 94 24 88 20 78 Z"
              fill="url(#sil-body)"
            />
            <path d="M292 8 L346 8 L338 16 L298 16 Z" fill={color} />
            <path d="M116 40 L214 40 L206 48 L124 48 Z" fill="#f8fafc" opacity="0.95" />
            {/* 4 distinct TP400 scimitar turboprops */}
            <TurbopropPod x={118} y={48} w={42} h={12} color={color} bladeH={24} />
            <TurbopropPod x={164} y={50} w={38} h={11} color={color} bladeH={22} />
            <TurbopropPod x={138} y={54} w={36} h={10} color={color} bladeH={18} opacity={0.48} />
            <TurbopropPod x={182} y={55} w={34} h={9} color={color} bladeH={16} opacity={0.48} />
            <path d="M46 60 L72 57 L74 67 L40 68 Z" fill={color} opacity="0.86" />
            <line x1="226" y1="88" x2="278" y2="74" stroke="#050811" strokeWidth="3" />
          </g>
        );

      case 'c130':
        return (
          <g>
            <path
              d="M26 76 L54 56 L86 52 L236 52 L292 62 L310 14 L326 14 L314 74 L278 86 L208 92 L58 92 C36 92 26 85 26 76 Z"
              fill="url(#sil-body)"
            />
            <path d="M118 46 L200 46 L194 54 L124 54 Z" fill="#f8fafc" opacity="0.92" />
            <TurbopropPod x={122} y={54} w={38} h={11} color={color} bladeH={20} />
            <TurbopropPod x={164} y={54} w={36} h={11} color={color} bladeH={20} />
            <line x1="42" y1="62" x2="22" y2="57" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M46 62 L68 59 L70 67 L42 68 Z" fill={color} opacity="0.86" />
          </g>
        );

      case 'c17':
        return (
          <g>
            <path
              d="M16 78 C36 54 68 46 110 46 L236 46 L290 58 L312 8 L332 8 L316 74 L280 88 L208 95 L56 95 C30 95 16 88 16 78 Z"
              fill="url(#sil-body)"
            />
            <path d="M292 6 L346 6 L338 14 L298 14 Z" fill={color} />
            <path d="M122 40 L212 40 L204 48 L128 48 Z" fill="#f8fafc" opacity="0.95" />
            <TurbofanPod x={122} y={58} w={42} h={17} color={color} pylonTopY={48} />
            <TurbofanPod x={174} y={60} w={38} h={15} color={color} pylonTopY={48} />
            <path d="M42 61 L68 58 L70 67 L38 68 Z" fill={color} opacity="0.86" />
          </g>
        );

      case 'awacs':
        return (
          <g>
            <ellipse cx="222" cy="28" rx="56" ry="10" fill={color} />
            <line x1="208" y1="36" x2="212" y2="56" stroke="#cbd5e1" strokeWidth="6" />
            <line x1="236" y1="36" x2="232" y2="56" stroke="#cbd5e1" strokeWidth="6" />
            <path d="M178 16 Q222 2 266 16" fill="none" stroke={color} strokeWidth="2" strokeDasharray="5 5" opacity="0.72" />
            <path
              d="M16 78 L54 60 L88 56 L276 56 L300 62 L320 20 L334 20 L318 72 L292 84 L232 88 L72 89 L26 85 Z"
              fill="url(#sil-body)"
            />
            <TurbofanPod x={122} y={76} w={38} h={15} color={color} pylonTopY={70} />
            <TurbofanPod x={168} y={78} w={34} h={14} color={color} pylonTopY={72} />
            <path d="M46 64 L68 62 L70 69 L42 70 Z" fill={color} opacity="0.84" />
          </g>
        );

      case 'tanker':
        return (
          <g>
            <line x1="258" y1="80" x2="342" y2="108" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="330,101 348,111 340,114 326,105" fill={color} />
            <path
              d="M16 78 L52 58 L86 52 L274 52 L300 58 L318 16 L332 16 L316 72 L290 83 L232 86 L72 87 L24 84 Z"
              fill="url(#sil-body)"
            />
            <TurbofanPod x={126} y={76} w={42} h={17} color={color} pylonTopY={69} />
            <TurbofanPod x={174} y={78} w={36} h={15} color={color} pylonTopY={71} />
            <path d="M46 61 L68 59 L70 66 L42 67 Z" fill={color} opacity="0.84" />
          </g>
        );

      /* ---------------- MILITARY FIGHTERS ---------------- */
      case 'eurofighter':
        return (
          <g>
            <ellipse cx="322" cy="74" rx="28" ry="7" fill={color} opacity="0.55" />
            <path
              d="M20 78 L92 64 L132 60 L234 62 L290 64 L302 22 L316 24 L308 66 L314 76 L298 84 L212 85 L108 85 Z"
              fill="url(#sil-body)"
            />
            {/* Signature forward canards */}
            <path d="M88 72 L120 66 L118 76 L94 78 Z" fill={color} />
            <path d="M92 64 C114 44 142 44 160 62 Z" fill={color} opacity="0.82" />
            <path d="M122 82 L182 82 L176 95 L116 92 Z" fill="#0b1222" stroke={color} strokeWidth="2" />
            <path d="M164 70 L276 70 L258 84 L174 83 Z" fill={color} opacity="0.55" />
          </g>
        );

      case 'f16':
        return (
          <g>
            <ellipse cx="320" cy="74" rx="24" ry="7" fill={color} opacity="0.6" />
            <path
              d="M20 77 L90 64 L142 60 L276 64 L300 22 L316 24 L306 66 L312 76 L296 84 L204 85 L104 84 Z"
              fill="url(#sil-body)"
            />
            <path d="M82 64 C108 42 142 44 158 62 Z" fill={color} opacity="0.85" />
            <path d="M88 80 L154 81 L148 95 L96 90 Z" fill="#0b1222" stroke={color} strokeWidth="2.2" />
            <path d="M264 85 L292 98 L300 95 L282 82 Z" fill={color} opacity="0.85" />
          </g>
        );

      case 'f18':
        return (
          <g>
            <ellipse cx="322" cy="74" rx="24" ry="6.5" fill={color} opacity="0.55" />
            <path
              d="M18 78 L92 64 L146 60 L282 62 L308 24 L322 26 L308 66 L316 76 L300 84 L204 86 L102 85 Z"
              fill="url(#sil-body)"
            />
            <path d="M292 26 L306 26 L298 64 L286 64 Z" fill={color} opacity="0.55" />
            <path d="M86 64 C112 44 148 46 164 62 Z" fill={color} opacity="0.82" />
            <path d="M144 74 L224 74 L216 84 L146 84 Z" fill={color} opacity="0.6" />
          </g>
        );

      case 'f35':
        return (
          <g>
            <ellipse cx="320" cy="74" rx="22" ry="7" fill={color} opacity="0.58" />
            <path
              d="M18 76 L96 58 L158 56 L280 58 L310 24 L324 26 L308 64 L314 78 L292 84 L200 86 L92 84 Z"
              fill="url(#sil-body)"
            />
            <line x1="20" y1="76" x2="304" y2="70" stroke={color} strokeWidth="2.2" opacity="0.8" />
            <path d="M82 61 C106 42 140 42 158 58 Z" fill="#facc15" opacity="0.72" />
            <polygon points="150,76 238,74 228,88 158,86" fill="#0b1222" stroke={color} strokeWidth="2" />
          </g>
        );

      case 'f15':
        return (
          <g>
            <ellipse cx="324" cy="74" rx="26" ry="7.5" fill={color} opacity="0.58" />
            <path
              d="M16 78 L92 60 L152 56 L288 58 L302 16 L320 16 L312 64 L318 76 L298 84 L206 86 L102 84 Z"
              fill="url(#sil-body)"
            />
            <polygon points="116,66 184,66 180,84 110,82" fill="#0b1222" stroke={color} strokeWidth="2.2" />
            <path d="M82 61 C108 40 146 42 164 58 Z" fill={color} opacity="0.85" />
          </g>
        );

      /* ---------------- HELICOPTERS ---------------- */
      case 'heli-light':
        return (
          <g>
            <line x1="48" y1="30" x2="254" y2="30" stroke={color} strokeWidth="4.5" strokeLinecap="round" opacity="0.9" />
            <rect x="142" y="30" width="14" height="22" fill="#cbd5e1" />
            <path
              d="M64 78 C76 50 112 46 168 48 L206 60 L294 62 L308 36 L326 36 L316 74 L294 82 L202 84 C172 94 118 96 78 90 C66 88 60 84 64 78 Z"
              fill="url(#sil-body)"
            />
            <circle cx="306" cy="60" r="10" fill="#0b1222" stroke={color} strokeWidth="2.8" />
            <path d="M72 74 C82 54 104 50 132 52 L132 74 Z" fill={color} opacity="0.82" />
            <line x1="110" y1="90" x2="110" y2="108" stroke="#cbd5e1" strokeWidth="3.5" />
            <line x1="170" y1="90" x2="170" y2="108" stroke="#cbd5e1" strokeWidth="3.5" />
            <path d="M76 108 L202 108" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );

      case 'heli-uh60':
        return (
          <g>
            <line x1="34" y1="28" x2="254" y2="28" stroke={color} strokeWidth="5" strokeLinecap="round" opacity="0.9" />
            <rect x="138" y="28" width="16" height="22" fill="#cbd5e1" />
            <path
              d="M52 80 L84 56 L126 46 L196 48 L220 62 L292 64 L314 30 L328 32 L314 78 L290 82 L212 86 L170 92 L74 92 L52 86 Z"
              fill="url(#sil-body)"
            />
            <path d="M84 62 L116 54 L118 72 L76 74 Z" fill={color} opacity="0.8" />
            <rect x="134" y="58" width="38" height="18" rx="3" fill={color} opacity="0.45" />
            <circle cx="104" cy="102" r="6" fill={color} />
            <circle cx="300" cy="86" r="4" fill={color} />
          </g>
        );

      case 'heli-ch47':
        return (
          <g>
            <line x1="20" y1="24" x2="170" y2="24" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
            <line x1="186" y1="16" x2="338" y2="16" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
            <rect x="90" y="24" width="12" height="30" fill="#cbd5e1" />
            <rect x="256" y="16" width="14" height="34" fill="#cbd5e1" />
            <path
              d="M56 80 L78 48 L116 46 L244 48 L280 46 L300 66 L284 90 L244 94 L92 94 L62 88 Z"
              fill="url(#sil-body)"
            />
            <path d="M70 70 L98 56 L102 72 L66 74 Z" fill={color} opacity="0.82" />
            <circle cx="104" cy="102" r="6" fill={color} />
            <circle cx="246" cy="102" r="6" fill={color} />
          </g>
        );

      case 'heli-ah64':
        return (
          <g>
            <line x1="40" y1="28" x2="260" y2="28" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
            <rect x="146" y="28" width="12" height="22" fill="#cbd5e1" />
            <path
              d="M54 80 L94 62 L122 48 L182 48 L218 62 L292 64 L310 30 L324 32 L312 80 L286 84 L196 86 L122 94 L68 88 Z"
              fill="url(#sil-body)"
            />
            <polygon points="78,66 118,52 138,52 144,68 74,74" fill={color} opacity="0.85" />
            <rect x="144" y="76" width="48" height="9" rx="3" fill={color} opacity="0.92" />
            <circle cx="52" cy="81" r="6" fill={color} />
          </g>
        );

      /* ---------------- UAV / DRONE ---------------- */
      case 'drone-mq9':
        return (
          <g>
            <path
              d="M32 74 C58 54 98 52 144 62 L278 66 L308 34 L318 36 L300 72 L274 80 L132 82 L54 82 Z"
              fill="url(#sil-body)"
            />
            <path d="M156 70 L228 68 L224 75 L158 76 Z" fill={color} />
            <ellipse cx="312" cy="72" rx="3" ry="22" fill={color} opacity="0.72" />
            <circle cx="78" cy="86" r="7" fill={color} />
          </g>
        );

      /* ---------------- EASTER EGGS: CONCORDE, SR-71, SANTA, UFO, EDGE 540 ---------------- */
      case 'concorde':
        return (
          <g>
            {/* Supersonic needle-nose droop-snoot + ogival delta wing + 4 Olympus pods */}
            <path d="M294 74 L350 74" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
            <path d="M300 79 L346 79" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
            <path
              d="M8 86 L46 66 L78 58 L266 56 L302 62 L322 20 L338 20 L322 72 L288 80 L76 80 L14 90 Z"
              fill="url(#sil-body)"
            />
            {/* Droop visor */}
            <path d="M50 64 L72 60 L74 66 L48 68 Z" fill="#0b1222" stroke={color} strokeWidth="1.2" />
            {/* Tiny high-altitude Mach 2 windows */}
            {Array.from({ length: 18 }).map((_, i) => (
              <circle key={i} cx={92 + i * 9.5} cy={65} r="1.7" fill={color} opacity="0.7" />
            ))}
            {/* Sculpted ogival delta wing edge */}
            <path d="M126 76 C178 74 226 68 278 70 L262 82 L132 82 Z" fill={color} opacity="0.6" />
            {/* 4 Olympus afterburning engines tucked underneath */}
            <rect x="206" y="79" width="44" height="10" rx="2" fill="#0b1222" stroke="#e2e8f0" strokeWidth="1.8" />
            <rect x="252" y="79" width="38" height="10" rx="2" fill="#0b1222" stroke="#38bdf8" strokeWidth="1.8" />
          </g>
        );

      case 'sr71':
        return (
          <g>
            {/* Shock diamond Mach 3.2 twin exhaust plumes */}
            <ellipse cx="322" cy="70" rx="28" ry="6" fill="#38bdf8" opacity="0.7" />
            <polygon points="296,65 316,70 296,75" fill="#e0f2fe" />
            {/* Stealth titanium chine body + twin inward canted tail */}
            <path
              d="M8 74 L74 60 L132 54 L268 58 L292 22 L308 24 L298 66 L300 76 L262 82 L94 82 Z"
              fill="#1e293b"
              stroke="#64748b"
              strokeWidth="2"
            />
            <line x1="10" y1="74" x2="294" y2="70" stroke="#38bdf8" strokeWidth="2.2" opacity="0.85" />
            {/* Giant J58 shock-cone engine nacelle */}
            <path d="M168 62 L292 62 L292 84 L168 84 L154 73 Z" fill="#090d16" stroke="#38bdf8" strokeWidth="1.8" />
            <path d="M90 60 C112 48 134 48 148 60 Z" fill="#facc15" opacity="0.72" />
          </g>
        );

      case 'edge540':
        return (
          <g>
            {/* Aerobatic smoke trail */}
            <path d="M220 76 Q280 68 352 78" stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" opacity="0.32" fill="none" />
            <path d="M40 76 L72 60 L114 54 L154 58 L224 66 L246 28 L262 28 L252 72 L226 80 L144 84 L74 84 L46 80 Z" fill="url(#sil-body)" />
            <path d="M98 58 C122 44 148 46 164 62 L94 64 Z" fill="#ef4444" opacity="0.88" />
            <path d="M112 72 L176 72 L166 84 L118 84 Z" fill="#ef4444" />
            <ellipse cx="36" cy="76" rx="2.5" ry="26" fill={color} opacity="0.7" />
            <circle cx="96" cy="100" r="5" fill="#0b1222" stroke="#facc15" strokeWidth="2.2" />
          </g>
        );

      case 'santa-sleigh':
        return (
          <g>
            {/* Stardust magic trail */}
            <path d="M22 92 Q120 70 218 86" stroke="#facc15" strokeWidth="2" strokeDasharray="5 6" opacity="0.6" fill="none" />
            {/* Sleigh */}
            <path d="M196 86 C206 58 238 56 268 64 L292 46 L306 58 L294 86 Z" fill="#ef4444" stroke="#facc15" strokeWidth="2.8" />
            <path d="M188 94 L306 94 C318 94 324 86 318 76" fill="none" stroke="#facc15" strokeWidth="4.5" strokeLinecap="round" />
            {/* Reins */}
            <line x1="198" y1="68" x2="72" y2="56" stroke="#fde047" strokeWidth="1.5" opacity="0.75" />
            {/* Two stylized soaring reindeer */}
            {[124, 62].map((rx, idx) => (
              <g key={rx} transform={`translate(${rx}, ${idx === 1 ? -6 : 2})`}>
                <path d="M0 68 L22 60 L34 64 L38 50 L48 48 L44 56 L36 70 L18 74 L4 78 Z" fill="#e2e8f0" />
                {idx === 1 && <circle cx="48" cy="50" r="4.2" fill="#ef4444" />}
              </g>
            ))}
            {/* Twinkling stars */}
            {[28, 166, 250, 326].map((sx, i) => (
              <circle key={sx} cx={sx} cy={i % 2 === 0 ? 28 : 20} r="2.8" fill="#fde047" opacity="0.85" />
            ))}
          </g>
        );

      case 'ufo-saucer':
        return (
          <g>
            {/* Glowing tractor beam */}
            <polygon points="146,72 214,72 268,120 92,120" fill={color} opacity="0.16" />
            <polygon points="164,72 196,72 224,120 136,120" fill={color} opacity="0.14" />
            {/* Glass observation dome */}
            <path d="M132 54 C132 18 228 18 228 54 Z" fill="#a5f3fc" opacity="0.85" />
            <ellipse cx="180" cy="60" rx="108" ry="20" fill="#1e293b" stroke={color} strokeWidth="4" />
            <ellipse cx="180" cy="62" rx="68" ry="9" fill="#0b1222" opacity="0.65" />
            {[102, 134, 164, 196, 226, 258].map((bx) => (
              <circle key={bx} cx={bx} cy="60" r="5" fill="#f0abfc" />
            ))}
          </g>
        );

      /* ---------------- RAIL, BUS, FIRE & SPACE ---------------- */
      case 'train-ics':
        return (
          <g>
            {/* SŽ 310 Pendolino ICS: unmistakable sharp tilting bullet nose, wraparound black visor, red-white speed livery */}
            <line x1="12" y1="104" x2="348" y2="104" stroke={color} strokeWidth="3" opacity="0.72" />
            <path d="M10 92 C28 56 64 42 118 42 L240 42 L240 94 L14 94 Z" fill="url(#sil-body)" stroke="#e2e8f0" strokeWidth="0.9" strokeOpacity="0.4" />
            <rect x="246" y="44" width="100" height="50" rx="4" fill="url(#sil-body)" />
            <rect x="240" y="52" width="6" height="38" fill="#0b1222" />
            {/* Iconic ICS high-speed red arrow stripe */}
            <path d="M18 82 L68 74 L240 74 L240 82 Z" fill="#ef4444" />
            <rect x="246" y="74" width="100" height="8" fill="#ef4444" />
            <rect x="22" y="84" width="324" height="3.5" fill="#0ea5e9" />
            {/* Long tilted bullet nose windshield */}
            <path d="M26 71 C46 52 72 47 104 47 L102 68 Z" fill="#060c18" stroke="#38bdf8" strokeWidth="1.5" />
            {[114, 152, 190, 258, 296].map((x) => (
              <rect key={x} x={x} y="53" width="30" height="14" rx="5" fill="#060c18" stroke="#38bdf8" strokeWidth="1.1" />
            ))}
            {/* Aerodynamic pantograph shroud */}
            <path d="M174 42 L190 20 L206 42" fill="none" stroke="#f8fafc" strokeWidth="2.6" />
            <line x1="170" y1="18" x2="210" y2="18" stroke="#ef4444" strokeWidth="3.5" />
            {[82, 108, 204, 224, 280, 306].map((wx) => (
              <circle key={wx} cx={wx} cy="96" r="5.5" fill="#0b1222" stroke="#38bdf8" strokeWidth="2.4" />
            ))}
          </g>
        );

      case 'train-flirt':
        return (
          <g>
            {/* SŽ 510/610 Stadler FLIRT: crisp modern blue/white low-floor articulated EMU with roof equipment fairings */}
            <line x1="12" y1="104" x2="348" y2="104" stroke={color} strokeWidth="3" opacity="0.72" />
            <path d="M18 94 L24 58 C28 46 40 42 54 42 L174 42 L174 94 Z" fill="url(#sil-body)" />
            <rect x="180" y="42" width="164" height="52" rx="4" fill="url(#sil-body)" />
            {/* Signature blue SŽ FLIRT skirt + door accents */}
            <rect x="18" y="79" width="156" height="9" fill="#0284c7" />
            <rect x="180" y="79" width="164" height="9" fill="#0284c7" />
            {/* Accordion bellows */}
            <rect x="174" y="46" width="6" height="46" fill="#0b1222" stroke="#38bdf8" strokeWidth="1" />
            {/* Flat modern angular cab glass */}
            <path d="M22 64 L44 48 L60 48 L56 66 Z" fill="#060c18" stroke="#38bdf8" strokeWidth="1.4" />
            {/* Low-floor panoramic windows */}
            {[70, 104, 138, 192, 226, 260, 294].map((x) => (
              <rect key={x} x={x} y="50" width="26" height="21" rx="2.5" fill="#060c18" stroke="#38bdf8" strokeWidth="1.1" />
            ))}
            {/* Signature Stadler roof transformer/HVAC pods */}
            <rect x="78" y="34" width="46" height="8" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="0.9" />
            <rect x="132" y="36" width="28" height="6" rx="1.5" fill="#334155" />
            <path d="M236 42 L252 22 L268 42" fill="none" stroke="#38bdf8" strokeWidth="2.6" />
            <line x1="232" y1="20" x2="272" y2="20" stroke="#f8fafc" strokeWidth="3" />
            {[60, 82, 168, 186, 296, 318].map((wx) => (
              <circle key={wx} cx={wx} cy="96" r="5.5" fill="#0b1222" stroke="#f8fafc" strokeWidth="2.2" />
            ))}
          </g>
        );

      case 'train-desiro':
        return (
          <g>
            {/* SŽ 312 Siemens Desiro: iconic rounded arched RED commuter front + big dark wrap windshield */}
            <line x1="12" y1="104" x2="348" y2="104" stroke="#ef4444" strokeWidth="3" opacity="0.72" />
            {/* Bold red Desiro nose + white-silver body */}
            <path d="M20 94 C20 68 32 48 54 44 L170 44 L170 94 Z" fill="url(#sil-body)" />
            <path d="M20 94 C20 68 32 48 54 44 L74 44 L74 94 Z" fill="#dc2626" />
            <rect x="176" y="44" width="166" height="50" rx="5" fill="url(#sil-body)" />
            <rect x="170" y="50" width="6" height="40" fill="#0f172a" />
            {/* Signature bold red skirt + stripe */}
            <rect x="20" y="79" width="322" height="7" fill="#dc2626" />
            {/* Curved arched Desiro cab window */}
            <path d="M26 67 C32 52 46 48 64 49 L64 68 Z" fill="#060c18" stroke="#fecaca" strokeWidth="1.4" />
            {[84, 122, 190, 228, 266, 304].map((x) => (
              <rect key={x} x={x} y="53" width="28" height="19" rx="4" fill="#060c18" stroke="#ef4444" strokeWidth="1.1" />
            ))}
            <path d="M220 44 L236 22 L252 44" fill="none" stroke="#ef4444" strokeWidth="2.6" />
            <line x1="216" y1="20" x2="256" y2="20" stroke="#f8fafc" strokeWidth="3" />
            {[64, 88, 166, 188, 294, 316].map((wx) => (
              <circle key={wx} cx={wx} cy="96" r="5.5" fill="#0b1222" stroke="#ef4444" strokeWidth="2.2" />
            ))}
          </g>
        );

      case 'train-dmu':
        return (
          <g>
            {/* SŽ 711 / 713 Zelenec: iconic retro boxy green & yellow diesel twin-car railcar (NO pantograph!) */}
            <line x1="12" y1="104" x2="348" y2="104" stroke="#84cc16" strokeWidth="3" opacity="0.7" />
            <rect x="24" y="46" width="152" height="48" rx="6" fill="#16a34a" stroke="#bbf7d0" strokeWidth="1.2" />
            <rect x="184" y="46" width="152" height="48" rx="6" fill="#16a34a" stroke="#bbf7d0" strokeWidth="1.2" />
            {/* Rubber coupler bellows */}
            <rect x="176" y="52" width="8" height="38" fill="#0b1222" />
            {/* Iconic yellow/cream Zelenec waist stripe */}
            <rect x="24" y="74" width="312" height="8" fill="#facc15" />
            <rect x="24" y="84" width="312" height="4" fill="#fef9c3" opacity="0.85" />
            {/* Vertical boxy twin-pane driver window */}
            <rect x="28" y="53" width="22" height="17" rx="2" fill="#060c18" stroke="#facc15" strokeWidth="1.3" />
            {[58, 86, 114, 142, 196, 224, 252, 280, 308].map((x) => (
              <rect key={x} x={x} y="54" width="20" height="15" rx="2" fill="#060c18" stroke="#bbf7d0" strokeWidth="1" />
            ))}
            {/* Roof diesel exhaust stack */}
            <rect x="108" y="39" width="14" height="7" rx="2" fill="#475569" />
            <circle cx="32" cy="84" r="3" fill="#fef08a" />
            {[60, 84, 144, 168, 212, 236, 294, 318].map((wx) => (
              <circle key={wx} cx={wx} cy="96" r="5.5" fill="#0b1222" stroke="#facc15" strokeWidth="2" />
            ))}
          </g>
        );

      case 'train-ec':
        return (
          <g>
            {/* SŽ 541 Siemens Taurus electric locomotive + ribbed EuroCity passenger coach */}
            <line x1="12" y1="104" x2="348" y2="104" stroke={color} strokeWidth="3" opacity="0.72" />
            <path d="M16 94 L24 54 C28 42 38 38 52 38 L134 38 C146 38 154 44 156 54 L160 94 Z" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.4" />
            <path d="M24 58 L50 44 L54 62 L22 64 Z" fill="#060c18" stroke="#38bdf8" strokeWidth="1.2" />
            <rect x="18" y="75" width="140" height="6" fill="#facc15" />
            <path d="M68 38 L84 18 L100 38" fill="none" stroke="#f8fafc" strokeWidth="2.6" />
            <line x1="64" y1="16" x2="104" y2="16" stroke="#facc15" strokeWidth="3.2" />
            {/* Coupled EuroCity coach */}
            <rect x="168" y="42" width="176" height="52" rx="4" fill="url(#sil-body)" />
            <rect x="160" y="60" width="8" height="24" fill="#0b1222" />
            <rect x="168" y="76" width="176" height="7" fill="#1d4ed8" />
            <rect x="168" y="83" width="176" height="3" fill="#facc15" />
            {[178, 206, 234, 262, 290, 318].map((x) => (
              <rect key={x} x={x} y="51" width="20" height="17" rx="2" fill="#060c18" stroke="#60a5fa" strokeWidth="1.1" />
            ))}
            {[46, 70, 108, 132, 200, 224, 288, 312].map((wx) => (
              <circle key={wx} cx={wx} cy="96" r="5.5" fill="#0b1222" stroke="#f8fafc" strokeWidth="2" />
            ))}
          </g>
        );

      case 'train-sz':
        return (
          <g>
            <line x1="18" y1="104" x2="342" y2="104" stroke={color} strokeWidth="3" opacity="0.7" />
            <path d="M22 94 C42 62 76 46 122 46 L332 46 L332 94 Z" fill="url(#sil-body)" />
            <rect x="44" y="76" width="288" height="7" rx="2" fill={color} />
            <path d="M46 68 C62 54 82 52 104 52 L104 68 Z" fill="#0b1222" stroke={color} strokeWidth="1.4" />
            {[118, 162, 206, 250, 294].map((x) => (
              <rect key={x} x={x} y="54" width="32" height="14" rx="3" fill="#0b1222" stroke={color} strokeWidth="1.2" opacity="0.92" />
            ))}
            <path d="M228 46 L246 24 L264 46" fill="none" stroke={color} strokeWidth="2.8" />
            <line x1="226" y1="22" x2="262" y2="22" stroke="#f8fafc" strokeWidth="3" />
            {[92, 118, 266, 292].map((wx) => (
              <circle key={wx} cx={wx} cy="96" r="6" fill={color} />
            ))}
          </g>
        );

      case 'bus-flixbus':
        return (
          <g>
            {/* Iconic lime-green FlixBus double-height coach */}
            <line x1="14" y1="104" x2="346" y2="104" stroke="#73d700" strokeWidth="3" opacity="0.7" />
            <path d="M28 96 L36 28 C38 20 48 16 60 16 L316 16 C326 16 332 22 332 32 L332 96 Z" fill="#73d700" stroke="#d9f99d" strokeWidth="1.4" />
            {/* Upper deck panoramic tinted windows */}
            <rect x="42" y="24" width="282" height="24" rx="4" fill="#060c18" stroke="#ecfccb" strokeWidth="1" />
            {/* Lower deck windows + luggage doors */}
            <rect x="42" y="54" width="120" height="20" rx="3" fill="#060c18" />
            <rect x="172" y="56" width="148" height="24" rx="3" fill="#4d7c0f" opacity="0.65" />
            {/* Signature Flix orange stripe */}
            <rect x="30" y="79" width="302" height="5" fill="#fb923c" />
            <circle cx="88" cy="96" r="11" fill="#0b1222" stroke="#f8fafc" strokeWidth="3" />
            <circle cx="242" cy="96" r="11" fill="#0b1222" stroke="#f8fafc" strokeWidth="3" />
            <circle cx="278" cy="96" r="11" fill="#0b1222" stroke="#f8fafc" strokeWidth="3" />
          </g>
        );

      case 'bus-coach':
        return (
          <g>
            <line x1="18" y1="104" x2="342" y2="104" stroke={color} strokeWidth="3" opacity="0.6" />
            <path d="M36 96 L42 40 C44 32 52 28 62 28 L314 28 C322 28 326 34 326 42 L326 96 Z" fill="url(#sil-body)" />
            <rect x="44" y="38" width="276" height="28" rx="4" fill="#0b1222" stroke={color} strokeWidth="1.3" />
            {[102, 146, 190, 234, 278].map((x) => (
              <line key={x} x1={x} y1="38" x2={x} y2="66" stroke={color} strokeWidth="1.8" opacity="0.55" />
            ))}
            <rect x="38" y="70" width="286" height="6" fill={color} />
            {[126, 174, 222].map((x) => (
              <rect key={x} x={x} y="80" width="38" height="12" rx="2" fill="#0b1222" opacity="0.45" />
            ))}
            <circle cx="96" cy="96" r="11" fill="#0b1222" stroke={color} strokeWidth="3.5" />
            <circle cx="272" cy="96" r="11" fill="#0b1222" stroke={color} strokeWidth="3.5" />
          </g>
        );

      case 'bus-ijpp':
        return (
          <g>
            <line x1="18" y1="104" x2="342" y2="104" stroke="#06b6d4" strokeWidth="3" opacity="0.7" />
            <rect x="42" y="40" width="276" height="56" rx="10" fill="url(#sil-body)" stroke="#cffafe" strokeWidth="1" />
            {/* Front destination LED banner */}
            <rect x="48" y="45" width="36" height="7" rx="1.5" fill="#060c18" />
            <rect x="52" y="47" width="28" height="3" fill="#facc15" />
            <rect x="50" y="56" width="44" height="22" rx="4" fill="#06b6d4" opacity="0.88" />
            {[106, 156, 206, 256].map((x) => (
              <rect key={x} x={x} y="52" width="40" height="22" rx="3" fill="#0b1222" stroke="#06b6d4" strokeWidth="1.3" />
            ))}
            <rect x="42" y="80" width="276" height="7" fill="#0284c7" />
            <circle cx="100" cy="96" r="10.5" fill="#0b1222" stroke="#f8fafc" strokeWidth="3.2" />
            <circle cx="262" cy="96" r="10.5" fill="#0b1222" stroke="#f8fafc" strokeWidth="3.2" />
          </g>
        );

      case 'fire-alc':
        return (
          <g>
            <line x1="18" y1="104" x2="342" y2="104" stroke={color} strokeWidth="3" opacity="0.65" />
            {/* Extended turntable aerial ladder boom */}
            <g transform="rotate(-14 148 56)">
              <rect x="38" y="34" width="228" height="11" rx="2" fill="#e2e8f0" stroke={color} strokeWidth="1.6" />
              {[58, 82, 106, 130, 154, 178, 202, 226, 250].map((lx) => (
                <line key={lx} x1={lx} y1="34" x2={lx + 10} y2="45" stroke="#0b1222" strokeWidth="1.8" />
              ))}
              {/* Rescue cage basket at ladder tip */}
              <rect x="18" y="22" width="24" height="22" rx="3" fill="#ef4444" stroke="#f8fafc" strokeWidth="2" />
            </g>
            {/* Heavy low chassis + turntable mount */}
            <path d="M44 68 L236 68 L236 52 L286 52 L314 78 L314 96 L44 96 Z" fill="#dc2626" stroke="#fecaca" strokeWidth="2" />
            <path d="M250 58 L280 58 L298 76 L250 76 Z" fill="#dbeafe" />
            <rect x="252" y="42" width="26" height="9" rx="4" fill="#38bdf8" />
            <rect x="116" y="54" width="44" height="16" rx="3" fill="#475569" />
            <circle cx="96" cy="98" r="11" fill="#0b1222" stroke="#f8fafc" strokeWidth="3" />
            <circle cx="204" cy="98" r="11" fill="#0b1222" stroke="#f8fafc" strokeWidth="3" />
            <circle cx="274" cy="98" r="11" fill="#0b1222" stroke="#f8fafc" strokeWidth="3" />
          </g>
        );

      case 'fire-gvm':
        return (
          <g>
            <line x1="18" y1="104" x2="342" y2="104" stroke={color} strokeWidth="3" opacity="0.65" />
            {/* Agile command / crew van (Sprinter / Crafter profile) */}
            <path d="M74 96 L74 44 C74 36 82 32 94 32 L226 32 L268 62 L290 74 L290 96 Z" fill="#dc2626" stroke="#fecaca" strokeWidth="2" />
            <rect x="88" y="44" width="46" height="24" rx="4" fill="#0b1222" opacity="0.85" />
            <rect x="144" y="44" width="52" height="24" rx="4" fill="#0b1222" opacity="0.85" />
            <path d="M206 42 L230 42 L254 64 L206 64 Z" fill="#dbeafe" />
            {/* Reflective white stripe + blue lightbar */}
            <rect x="74" y="76" width="216" height="6" fill="#fef2f2" />
            <rect x="184" y="22" width="38" height="9" rx="4" fill="#38bdf8" />
            <circle cx="118" cy="97" r="11" fill="#0b1222" stroke="#f8fafc" strokeWidth="3" />
            <circle cx="242" cy="97" r="11" fill="#0b1222" stroke="#f8fafc" strokeWidth="3" />
          </g>
        );

      case 'fire-gvc':
      case 'fire-truck':
        return (
          <g>
            <line x1="18" y1="104" x2="342" y2="104" stroke={color} strokeWidth="3" opacity="0.65" />
            <rect x="52" y="30" width="180" height="9" rx="3" fill={color} opacity="0.88" />
            {[72, 100, 128, 156, 184, 212].map((x) => (
              <line key={x} x1={x} y1="30" x2={x} y2="39" stroke="#050811" strokeWidth="2.2" />
            ))}
            <path d="M44 46 L246 46 L246 48 L286 48 L314 76 L314 96 L44 96 Z" fill="#dc2626" stroke="#fecaca" strokeWidth="2" />
            {[56, 114, 172].map((x) => (
              <rect key={x} x={x} y="56" width="48" height="30" rx="3" fill="#0b1222" stroke="#f8fafc" strokeWidth="1.4" opacity="0.88" />
            ))}
            <path d="M254 56 L282 56 L302 76 L254 76 Z" fill="#dbeafe" opacity="0.92" />
            <rect x="256" y="36" width="28" height="10" rx="4" fill="#38bdf8" />
            <rect x="44" y="84" width="270" height="5" fill="#fef2f2" opacity="0.92" />
            <circle cx="102" cy="98" r="12" fill="#0b1222" stroke="#f8fafc" strokeWidth="3.5" />
            <circle cx="264" cy="98" r="12" fill="#0b1222" stroke="#f8fafc" strokeWidth="3.5" />
          </g>
        );

      case 'fire-unit':
        return (
          <g>
            <circle cx="180" cy="64" r="50" stroke={color} strokeWidth="1.5" strokeDasharray="6 6" opacity="0.5" />
            <circle cx="180" cy="64" r="32" stroke={color} strokeWidth="2" opacity="0.72" />
            <path d="M180 22 C160 22 146 36 146 56 C146 80 180 108 180 108 C180 108 214 80 214 56 C214 36 200 22 180 22 Z" fill="url(#sil-body)" stroke={color} strokeWidth="3" />
            <circle cx="180" cy="54" r="12" fill={color} />
          </g>
        );

      case 'fire-alert':
        return (
          <g>
            <circle cx="180" cy="64" r="50" stroke={color} strokeWidth="1.8" opacity="0.35" />
            <circle cx="180" cy="64" r="34" stroke={color} strokeWidth="2.4" opacity="0.62" />
            <path d="M180 18 C196 42 216 56 216 80 C216 98 198 112 180 112 C162 112 144 98 144 80 C144 62 160 46 170 34 C172 48 178 54 180 18 Z" fill={color} />
            <path d="M180 58 C188 70 194 78 194 86 C194 96 188 104 180 104 C172 104 166 96 166 86 C166 78 172 70 180 58 Z" fill="#fde047" />
          </g>
        );

      case 'space-iss':
        return (
          <g>
            <rect x="32" y="60" width="296" height="10" rx="2" fill="#e2e8f0" />
            {[50, 76, 260, 286].map((x) => (
              <g key={x}>
                <rect x={x} y="16" width="18" height="42" rx="2" fill={color} opacity="0.88" />
                <rect x={x} y="72" width="18" height="42" rx="2" fill={color} opacity="0.88" />
                <line x1={x} y1="36" x2={x + 18} y2="36" stroke="#050811" strokeWidth="1.5" />
                <line x1={x} y1="92" x2={x + 18} y2="92" stroke="#050811" strokeWidth="1.5" />
              </g>
            ))}
            <rect x="144" y="46" width="72" height="38" rx="6" fill="url(#sil-body)" stroke="#050811" strokeWidth="2" />
            <rect x="168" y="28" width="24" height="74" rx="5" fill="url(#sil-body)" stroke={color} strokeWidth="2" />
          </g>
        );

      case 'sat-css':
        return (
          <g>
            {/* Tiangong modular T-shaped station */}
            <rect x="92" y="54" width="176" height="18" rx="6" fill="url(#sil-body)" stroke="#0b1222" strokeWidth="1.5" />
            <rect x="166" y="28" width="28" height="72" rx="6" fill="url(#sil-body)" stroke={color} strokeWidth="1.5" />
            <rect x="40" y="34" width="60" height="16" rx="2" fill="#38bdf8" opacity="0.86" />
            <rect x="260" y="76" width="60" height="16" rx="2" fill="#38bdf8" opacity="0.86" />
            <rect x="128" y="16" width="20" height="38" rx="2" fill={color} opacity="0.85" />
            <rect x="212" y="72" width="20" height="38" rx="2" fill={color} opacity="0.85" />
            <circle cx="180" cy="63" r="6" fill="#0b1222" stroke="#facc15" strokeWidth="2" />
          </g>
        );

      case 'sat-hst':
        return (
          <g>
            {/* Hubble Space Telescope barrel + angled aperture door + twin solar wings */}
            <rect x="48" y="48" width="76" height="24" rx="3" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="1.2" />
            <rect x="236" y="48" width="76" height="24" rx="3" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="1.2" />
            <rect x="150" y="20" width="60" height="86" rx="8" fill="url(#sil-body)" stroke="#94a3b8" strokeWidth="1.4" />
            <rect x="158" y="36" width="44" height="34" rx="4" fill="#cbd5e1" opacity="0.5" />
            <path d="M150 22 L198 6 L210 18 L150 24 Z" fill="#e2e8f0" stroke={color} strokeWidth="1.3" />
            <rect x="124" y="56" width="26" height="8" fill="#64748b" />
            <rect x="210" y="56" width="26" height="8" fill="#64748b" />
            <circle cx="180" cy="86" r="8" fill="#0b1222" stroke={color} strokeWidth="1.5" />
          </g>
        );

      case 'sat-weather':
        return (
          <g>
            {/* Meteosat / NOAA weather satellite cylinder + radiometer aperture + dish */}
            <rect x="136" y="28" width="88" height="72" rx="14" fill="url(#sil-body)" stroke={color} strokeWidth="2" />
            <rect x="136" y="40" width="88" height="10" fill="#1e293b" />
            <rect x="136" y="76" width="88" height="10" fill="#1e293b" />
            <rect x="64" y="46" width="64" height="36" rx="3" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.2" />
            <line x1="85" y1="46" x2="85" y2="82" stroke="#082f49" strokeWidth="1.3" />
            <line x1="106" y1="46" x2="106" y2="82" stroke="#082f49" strokeWidth="1.3" />
            <rect x="164" y="54" width="32" height="18" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.4" />
            <circle cx="180" cy="63" r="5" fill="#38bdf8" />
            <path d="M228 64 Q264 42 282 64 Q264 86 228 64 Z" fill="#e2e8f0" stroke={color} strokeWidth="1.4" />
            <line x1="252" y1="64" x2="296" y2="64" stroke={color} strokeWidth="2" />
          </g>
        );

      case 'sat-gnss':
        return (
          <g>
            {/* Galileo / GPS navigation satellite with twin symmetrical wings & L-band phased array */}
            <rect x="42" y="40" width="90" height="44" rx="2" fill="#2563eb" stroke="#93c5fd" strokeWidth="1.3" />
            <rect x="228" y="40" width="90" height="44" rx="2" fill="#2563eb" stroke="#93c5fd" strokeWidth="1.3" />
            {[72, 102, 258, 288].map((lx) => (
              <line key={lx} x1={lx} y1="40" x2={lx} y2="84" stroke="#1e3a8a" strokeWidth="1.4" />
            ))}
            <rect x="132" y="58" width="24" height="8" fill="#cbd5e1" />
            <rect x="204" y="58" width="24" height="8" fill="#cbd5e1" />
            <rect x="156" y="34" width="48" height="54" rx="6" fill="#facc15" opacity="0.88" stroke="#fef08a" strokeWidth="1.4" />
            <rect x="166" y="88" width="28" height="14" rx="2" fill="#e2e8f0" stroke={color} strokeWidth="1.3" />
            <path d="M160 112 Q180 124 200 112" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          </g>
        );

      case 'sat-cubesat':
        return (
          <g>
            {/* Tiny 3U/6U CubeSat with gold MLI body + deployed whip antennas */}
            <line x1="180" y1="44" x2="112" y2="12" stroke={color} strokeWidth="2" />
            <line x1="180" y1="44" x2="248" y2="12" stroke={color} strokeWidth="2" />
            <line x1="180" y1="84" x2="132" y2="116" stroke={color} strokeWidth="1.8" />
            <rect x="148" y="42" width="64" height="44" rx="5" fill="#d97706" stroke="#fde68a" strokeWidth="1.6" />
            <rect x="158" y="50" width="44" height="28" rx="2" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
            <rect x="108" y="54" width="38" height="20" rx="2" fill="#0284c7" />
            <rect x="214" y="54" width="38" height="20" rx="2" fill="#0284c7" />
          </g>
        );

      case 'sat-starlink':
        return (
          <g>
            {/* Flat Starlink chassis + massive vertical shark-fin solar panel */}
            <rect x="92" y="76" width="176" height="14" rx="4" fill="url(#sil-body)" stroke={color} strokeWidth="1.5" />
            <rect x="108" y="18" width="144" height="58" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            {[136, 164, 192, 220].map((lx) => (
              <line key={lx} x1={lx} y1="18" x2={lx} y2="76" stroke="#38bdf8" strokeWidth="1" opacity="0.55" />
            ))}
            <circle cx="136" cy="96" r="5" fill="#94a3b8" />
            <circle cx="224" cy="96" r="5" fill="#94a3b8" />
          </g>
        );

      case 'sat-rocket':
        return (
          <g>
            {/* Spent orbital rocket upper stage cylinder + engine bell */}
            <path d="M96 42 L248 42 L254 84 L96 84 Z" fill="url(#sil-body)" stroke="#94a3b8" strokeWidth="1.4" />
            <rect x="136" y="42" width="16" height="42" fill={color} opacity="0.82" />
            <rect x="210" y="42" width="10" height="42" fill="#1e293b" opacity="0.7" />
            <path d="M96 48 L62 34 L62 92 L96 78 Z" fill="#475569" stroke="#cbd5e1" strokeWidth="1.4" />
            <path d="M62 50 L36 63 L62 76" stroke="#fbbf24" strokeWidth="2" opacity="0.55" />
          </g>
        );

      case 'balloon-sonde':
        return (
          <g>
            {/* High-altitude latex weather balloon + tether + mini parachute + RS41 radiosonde */}
            <ellipse cx="180" cy="36" rx="36" ry="30" fill="#f8fafc" stroke={color} strokeWidth="2.2" opacity="0.94" />
            <ellipse cx="170" cy="28" rx="12" ry="10" fill="#ffffff" opacity="0.75" />
            <line x1="180" y1="66" x2="180" y2="92" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
            {/* Small orange recovery parachute */}
            <path d="M164 80 Q180 68 196 80 Z" fill="#f97316" opacity="0.9" />
            {/* Radiosonde payload box + whip antenna */}
            <rect x="170" y="92" width="20" height="22" rx="3" fill="#e2e8f0" stroke={color} strokeWidth="1.8" />
            <circle cx="180" cy="103" r="3" fill="#ef4444" />
            <line x1="180" y1="114" x2="180" y2="124" stroke={color} strokeWidth="2" />
            <path d="M206 96 Q220 103 206 110" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            <path d="M154 96 Q140 103 154 110" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          </g>
        );

      case 'sensor-lora':
        return (
          <g>
            {/* Environmental IoT / LoRaWAN weather station mast + Stevenson radiation shield + RF arcs */}
            <line x1="180" y1="114" x2="180" y2="38" stroke="#cbd5e1" strokeWidth="4" />
            <line x1="146" y1="114" x2="214" y2="114" stroke={color} strokeWidth="3" strokeLinecap="round" />
            {/* Stevenson screen discs */}
            {[56, 64, 72, 80].map((y) => (
              <rect key={y} x="158" y={y} width="44" height="5" rx="2.5" fill="#f8fafc" stroke="#64748b" strokeWidth="0.9" />
            ))}
            {/* LoRa antenna + RF signal waves */}
            <circle cx="180" cy="34" r="5" fill={color} />
            <path d="M162 24 Q152 34 162 44" stroke={color} strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
            <path d="M198 24 Q208 34 198 44" stroke={color} strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
            <path d="M148 16 Q134 34 148 52" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
            <path d="M212 16 Q226 34 212 52" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
          </g>
        );

      case 'acars-signal':
        return (
          <g>
            {/* VHF ACARS / VDL2 data link packet waves connecting aircraft and ground station */}
            <path d="M74 44 L148 38 L166 26 L176 28 L162 42 L132 50 L82 52 Z" fill="url(#sil-body)" />
            <path d="M108 42 L138 30 L146 32 L120 46 Z" fill={color} />
            {/* Radiating digital VDL2 arcs */}
            <path d="M126 62 Q146 78 168 62" stroke={color} strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
            <path d="M116 74 Q146 96 178 74" stroke={color} strokeWidth="2.2" strokeDasharray="5 4" strokeLinecap="round" opacity="0.7" />
            {/* Ground receiving antenna tower */}
            <path d="M244 114 L256 64 L268 114" stroke="#cbd5e1" strokeWidth="2.4" fill="none" />
            <circle cx="256" cy="58" r="5" fill={color} />
            <rect x="200" y="74" width="38" height="22" rx="4" fill="#0b1222" stroke={color} strokeWidth="1.6" />
            <text x="219" y="89" textAnchor="middle" fill={color} fontSize="10" fontWeight="800" fontFamily="monospace">
              VDL2
            </text>
          </g>
        );

      case 'bulletin-wx':
        return (
          <g>
            {/* Aviation METAR / TAF / SIGMET graphical cloud + wind arrow + QNH ring */}
            <circle cx="180" cy="64" r="46" stroke={color} strokeWidth="1.8" strokeDasharray="5 5" opacity="0.45" />
            <path
              d="M126 76 C126 62 138 54 152 54 C158 38 176 32 192 40 C206 38 218 48 220 62 C230 64 236 72 234 82 C232 90 224 94 212 94 L142 94 C132 94 126 86 126 76 Z"
              fill="url(#sil-body)"
              stroke={color}
              strokeWidth="2"
            />
            <path d="M150 74 L212 74" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M204 66 L214 74 L204 82" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      default:
        return (
          <g>
            <path
              d="M20 78 C50 60 82 54 122 54 L276 54 L304 60 L322 18 L336 18 L320 72 L292 84 L236 86 L74 87 L30 84 Z"
              fill="url(#sil-body)"
            />
            <path d="M54 62 L76 59 L78 66 L48 67 Z" fill="#0b1222" stroke={color} strokeWidth="1.2" />
            <TurbofanPod x={144} y={77} w={46} h={19} color={color} pylonTopY={71} />
            <path d="M170 73 L222 70 L234 54 L240 56 L226 76 L168 81 Z" fill={color} opacity="0.88" />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 360 128" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="sil-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="68%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
      </defs>
      {showHorizon && (
        <>
          <line
            x1="14"
            y1="118"
            x2="346"
            y2="118"
            stroke={color}
            strokeWidth="1"
            strokeDasharray="3 6"
            opacity="0.32"
          />
          <ellipse cx="180" cy="68" rx="120" ry="44" fill={color} opacity="0.06" />
        </>
      )}
      {renderVehicle()}
    </svg>
  );
}
