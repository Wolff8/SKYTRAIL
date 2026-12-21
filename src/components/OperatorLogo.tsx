import type { OperatorKey } from '../types/telemetry.ts';

interface OperatorLogoProps {
  operatorKey: OperatorKey;
  className?: string;
  animated?: boolean;
}

function getLedAnimationClass(operatorKey: OperatorKey): string {
  switch (operatorKey) {
    case 'INTERVENTION':
      return 'led-beacon-int';
    case 'FIRE_VEHICLE':
    case 'FIRE_USER':
      return 'led-breathe-fire';
    case 'NATO':
    case 'LUFTWAFFE':
    case 'SLV_AF':
    case 'USAF':
    case 'MILITARY':
      return 'led-breathe-mil';
    case 'GLIDER':
      return 'led-breathe-glid';
    case 'IJPP_TRAIN':
      return 'led-breathe-rail';
    case 'IJPP_BUS':
      return 'led-breathe-bus';
    case 'ISS':
    case 'SAT_GENERIC':
    case 'SAT_WEATHER':
    case 'SAT_GNSS':
      return 'led-breathe-sat';
    case 'BALLOON':
      return 'led-breathe-glid';
    case 'SENSOR':
      return 'led-breathe-bus';
    case 'ACARS_MSG':
      return 'led-strobe-air';
    case 'NOTAM_MSG':
      return 'led-gold-shimmer';
    case 'CONCORDE':
    case 'SR71':
    case 'SANTA':
    case 'UFO':
    case 'REDBULL':
      return 'led-prism-egg';
    case 'WIZZ':
    case 'EUROWINGS':
      return 'led-neon-pink';
    case 'RYANAIR':
    case 'LUFTHANSA':
    case 'EMIRATES':
    case 'ETIHAD':
    case 'SUNEXPRESS':
    case 'PEGASUS':
    case 'VUELING':
      return 'led-gold-shimmer';
    case 'AUSTRIAN':
    case 'TURKISH':
    case 'SWISS':
    case 'DELTA':
    case 'IBERIA':
    case 'AIRSERBIA':
    case 'VOLOTEA':
      return 'led-crimson-pulse';
    case 'CARGO':
    case 'EASYJET':
    case 'SMARTWINGS':
    case 'TAP':
    case 'KLM':
    case 'AIRFRANCE':
      return 'led-strobe-air';
    case 'SAT_GENERIC':
      return (
        <svg viewBox="0 0 240 160" className={className} aria-hidden="true">
          <rect x="26" y="64" width="66" height="32" rx="4" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="3" />
          <rect x="148" y="64" width="66" height="32" rx="4" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="3" />
          <rect x="96" y="48" width="48" height="64" rx="10" fill="#f8fafc" stroke="#a78bfa" strokeWidth="5" />
          <circle cx="120" cy="80" r="10" fill="#8b5cf6" />
        </svg>
      );

    case 'SAT_WEATHER':
      return (
        <svg viewBox="0 0 240 160" className={className} aria-hidden="true">
          <circle cx="120" cy="80" r="56" fill="none" stroke="#38bdf8" strokeWidth="4" strokeDasharray="8 6" opacity="0.7" />
          <rect x="86" y="44" width="68" height="72" rx="16" fill="#0284c7" stroke="#f8fafc" strokeWidth="5" />
          <circle cx="120" cy="80" r="16" fill="#38bdf8" />
          <circle cx="120" cy="80" r="7" fill="#082f49" />
        </svg>
      );

    case 'SAT_GNSS':
      return (
        <svg viewBox="0 0 240 160" className={className} aria-hidden="true">
          <rect x="22" y="56" width="64" height="48" rx="4" fill="#2563eb" stroke="#93c5fd" strokeWidth="3" />
          <rect x="154" y="56" width="64" height="48" rx="4" fill="#2563eb" stroke="#93c5fd" strokeWidth="3" />
          <rect x="96" y="44" width="48" height="72" rx="8" fill="#facc15" stroke="#fef08a" strokeWidth="4" />
          <path d="M92 132 Q120 150 148 132" fill="none" stroke="#60a5fa" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'BALLOON':
      return (
        <svg viewBox="0 0 200 220" className={className} aria-hidden="true">
          <ellipse cx="100" cy="76" rx="58" ry="52" fill="#f8fafc" stroke="#34d399" strokeWidth="7" />
          <ellipse cx="82" cy="58" rx="18" ry="14" fill="#ffffff" />
          <line x1="100" y1="128" x2="100" y2="168" stroke="#cbd5e1" strokeWidth="4" strokeDasharray="6 6" />
          <rect x="80" y="168" width="40" height="36" rx="8" fill="#10b981" stroke="#ecfdf5" strokeWidth="4" />
          <circle cx="100" cy="186" r="6" fill="#fef08a" />
        </svg>
      );

    case 'SENSOR':
      return (
        <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
          <circle cx="100" cy="84" r="18" fill="#22d3ee" />
          <path d="M68 60 Q48 84 68 108" fill="none" stroke="#22d3ee" strokeWidth="7" strokeLinecap="round" />
          <path d="M132 60 Q152 84 132 108" fill="none" stroke="#22d3ee" strokeWidth="7" strokeLinecap="round" />
          <path d="M48 40 Q18 84 48 128" fill="none" stroke="#34d399" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
          <path d="M152 40 Q182 84 152 128" fill="none" stroke="#34d399" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
          <rect x="92" y="102" width="16" height="72" rx="6" fill="#cbd5e1" />
          <rect x="66" y="166" width="68" height="12" rx="6" fill="#0ea5e9" />
        </svg>
      );

    case 'ACARS_MSG':
      return (
        <svg viewBox="0 0 260 150" className={className} aria-hidden="true">
          <rect x="28" y="34" width="204" height="82" rx="20" fill="#082f49" stroke="#38bdf8" strokeWidth="6" />
          <text x="130" y="88" textAnchor="middle" fill="#e0f2fe" fontWeight="900" fontSize="42" letterSpacing="4" fontFamily="monospace">
            ACARS
          </text>
          <path d="M60 132 Q130 146 200 132" fill="none" stroke="#22d3ee" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'NOTAM_MSG':
      return (
        <svg viewBox="0 0 220 200" className={className} aria-hidden="true">
          <polygon points="110,18 202,176 18,176" fill="#451a03" stroke="#fbbf24" strokeWidth="10" strokeLinejoin="round" />
          <rect x="102" y="68" width="16" height="58" rx="8" fill="#fef08a" />
          <circle cx="110" cy="148" r="10" fill="#fef08a" />
        </svg>
      );

    default:
      return 'led-breathe-air';
  }
}

/**
 * Free-standing, bespoke vector brand emblems & aviation insignia.
 * No uniform rounded-square box wrappers: each carrier, air force,
 * glider, and Easter egg uses its own authentic silhouette, geometry,
 * and unique LED-style breathing/beacon glow.
 */
export function OperatorLogo({ operatorKey, className = 'w-full h-full', animated = true }: OperatorLogoProps) {
  const ledClass = animated ? getLedAnimationClass(operatorKey) : '';
  const mergedClass = ledClass ? `${className} ${ledClass}` : className;
  return renderOperatorSvg(operatorKey, mergedClass);
}

function renderOperatorSvg(operatorKey: OperatorKey, className: string) {
  switch (operatorKey) {
    case 'LUFTWAFFE':
      return (
        <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="lw-metal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="55%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
          </defs>
          {/* Authentic flared Eisernes Kreuz */}
          <path
            d="M110 14 C122 68 152 98 206 110 C152 122 122 152 110 206 C98 152 68 122 14 110 C68 98 98 68 110 14Z"
            fill="#070c17"
            stroke="url(#lw-metal)"
            strokeWidth="12"
            strokeLinejoin="round"
          />
          <path
            d="M110 38 C119 76 144 101 182 110 C144 119 119 144 110 182 C101 144 76 119 38 110 C76 101 101 76 110 38Z"
            fill="#03050b"
            stroke="#f59e0b"
            strokeWidth="3.5"
          />
        </svg>
      );

    case 'NATO':
      return (
        <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
          {/* Open floating NATO compass rose */}
          <circle cx="110" cy="110" r="64" fill="none" stroke="#60a5fa" strokeWidth="7" opacity="0.9" />
          <circle cx="110" cy="110" r="82" fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeDasharray="4 8" opacity="0.55" />
          <path d="M110 16 L127 93 L204 110 L127 127 L110 204 L93 127 L16 110 L93 93 Z" fill="#f8fafc" />
          <path d="M110 16 L127 93 L110 110 Z" fill="#93c5fd" />
          <path d="M204 110 L127 127 L110 110 Z" fill="#93c5fd" />
          <path d="M110 204 L93 127 L110 110 Z" fill="#93c5fd" />
          <path d="M16 110 L93 93 L110 110 Z" fill="#93c5fd" />
          <line x1="110" y1="2" x2="110" y2="28" stroke="#f8fafc" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="110" y1="192" x2="110" y2="218" stroke="#f8fafc" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="2" y1="110" x2="28" y2="110" stroke="#f8fafc" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="192" y1="110" x2="218" y2="110" stroke="#f8fafc" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case 'SLV_AF':
      return (
        <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
          {/* Free-standing Slovenian Triglav crest */}
          <path
            d="M42 46 L178 46 L178 122 C178 164 146 190 110 204 C74 190 42 164 42 122 Z"
            fill="#1e3a8a"
            stroke="#ef4444"
            strokeWidth="8"
          />
          {/* Three white Triglav peaks */}
          <path d="M50 144 L82 96 L99 116 L110 78 L121 116 L138 96 L170 144 Z" fill="#f8fafc" />
          {/* Two wavy sea/river lines */}
          <path d="M54 156 Q72 146 90 156 T126 156 T166 156" fill="none" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" />
          <path d="M62 170 Q78 162 94 170 T126 170 T158 170" fill="none" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
          {/* Three golden Celje stars */}
          <polygon points="110,50 113,59 122,59 115,64 117,73 110,67 103,73 105,64 98,59 107,59" fill="#facc15" />
          <polygon points="84,72 86.5,79 94,79 88,83 90,90 84,86 78,90 80,83 74,79 81.5,79" fill="#facc15" />
          <polygon points="136,72 138.5,79 146,79 140,83 142,90 136,86 130,90 132,83 126,79 133.5,79" fill="#facc15" />
        </svg>
      );

    case 'USAF':
      return (
        <svg viewBox="0 0 260 160" className={className} aria-hidden="true">
          {/* Classic USAF Star and Bars roundel */}
          <rect x="8" y="60" width="244" height="40" fill="#1d4ed8" stroke="#f8fafc" strokeWidth="5" />
          <rect x="12" y="72" width="236" height="16" fill="#ef4444" />
          <circle cx="130" cy="80" r="56" fill="#1e3a8a" stroke="#f8fafc" strokeWidth="6" />
          <polygon
            points="130,30 144,68 184,68 152,92 164,130 130,106 96,130 108,92 76,68 116,68"
            fill="#f8fafc"
          />
        </svg>
      );

    case 'MILITARY':
      return (
        <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
          <path
            d="M110 18 L186 58 L170 154 L110 202 L50 154 L34 58 Z"
            fill="#111827"
            stroke="#f59e0b"
            strokeWidth="8"
          />
          <polygon
            points="110,50 125,92 170,92 133,118 147,160 110,134 73,160 87,118 50,92 95,92"
            fill="#f59e0b"
          />
        </svg>
      );

    case 'WIZZ':
      return (
        <svg viewBox="0 0 260 120" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="wizz-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ec4899" />
              <stop offset="60%" stopColor="#d946ef" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
          </defs>
          {/* Free-standing slanted WIZZ wordmark with signature swoosh */}
          <text
            x="130"
            y="78"
            textAnchor="middle"
            fill="url(#wizz-grad)"
            fontWeight="900"
            fontStyle="italic"
            fontSize="80"
            letterSpacing="-5"
            transform="skewX(-8) translate(10,0)"
          >
            WIZZ
          </text>
          <path d="M22 96 Q128 80 238 92 Q132 104 22 96Z" fill="#ec4899" />
        </svg>
      );

    case 'RYANAIR':
      return (
        <svg viewBox="0 0 260 130" className={className} aria-hidden="true">
          {/* Iconic golden stylized harp-wing emblem floating above wordmark */}
          <path
            d="M110 14 C106 38 118 58 146 62 C136 42 140 24 156 14 C140 16 124 20 110 14 Z"
            fill="#facc15"
          />
          <path d="M106 14 Q96 42 118 66" fill="none" stroke="#facc15" strokeWidth="5" strokeLinecap="round" />
          <line x1="118" y1="22" x2="118" y2="54" stroke="#facc15" strokeWidth="2.4" />
          <line x1="126" y1="24" x2="126" y2="56" stroke="#facc15" strokeWidth="2.4" />
          <line x1="134" y1="26" x2="134" y2="58" stroke="#facc15" strokeWidth="2.4" />
          <text
            x="130"
            y="108"
            textAnchor="middle"
            fill="#facc15"
            fontWeight="900"
            fontSize="44"
            letterSpacing="3"
          >
            RYANAIR
          </text>
          <path d="M24 118 Q130 108 236 118" fill="none" stroke="#60a5fa" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'LUFTHANSA':
      return (
        <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
          {/* Iconic Lufthansa crane soaring in thin roundel */}
          <circle cx="110" cy="110" r="90" fill="#05164d" stroke="#f8fafc" strokeWidth="8" />
          <circle cx="110" cy="110" r="76" fill="none" stroke="#facc15" strokeWidth="2" opacity="0.5" />
          <path
            d="M32 104 L98 92 L148 118 L188 112 L152 106 L126 84 L168 62 L108 82 L44 92 Z"
            fill="#facc15"
          />
          <path d="M124 98 L168 124 L112 106 Z" fill="#f8fafc" opacity="0.92" />
        </svg>
      );

    case 'AUSTRIAN':
      return (
        <svg viewBox="0 0 260 150" className={className} aria-hidden="true">
          {/* Sweeping red-white Austrian chevron wing */}
          <path d="M18 112 L124 16 L186 16 L108 112 Z" fill="#e11d48" />
          <path d="M74 112 L166 16 L242 112 L182 112 L154 74 L122 112 Z" fill="#f8fafc" />
          <path d="M16 128 L244 128" stroke="#e11d48" strokeWidth="10" strokeLinecap="round" />
        </svg>
      );

    case 'EASYJET':
      return (
        <svg viewBox="0 0 260 110" className={className} aria-hidden="true">
          {/* Unboxed iconic orange easyJet wordmark */}
          <text
            x="130"
            y="76"
            textAnchor="middle"
            fill="#ff6600"
            fontWeight="900"
            fontSize="66"
            letterSpacing="-3.5"
          >
            easyJet
          </text>
          <path d="M22 90 Q130 82 238 90" fill="none" stroke="#f8fafc" strokeWidth="3" opacity="0.7" />
        </svg>
      );

    case 'TURKISH':
      return (
        <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
          {/* True circular Turkish Airlines emblem with sweeping soaring bird */}
          <circle cx="110" cy="110" r="90" fill="#dc2626" stroke="#f8fafc" strokeWidth="5" />
          <path
            d="M44 134 C66 78 122 52 178 72 C142 78 106 100 88 142 C108 112 138 102 162 112 C126 116 98 134 74 166 C66 154 54 142 44 134 Z"
            fill="#ffffff"
          />
        </svg>
      );

    case 'KLM':
      return (
        <svg viewBox="0 0 240 150" className={className} aria-hidden="true">
          {/* Floating Dutch Royal Crown above KLM */}
          <circle cx="120" cy="20" r="6" fill="#38bdf8" />
          <path d="M120 26 L120 40" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          <path d="M84 48 L96 32 L120 44 L144 32 L156 48 Z" fill="#38bdf8" />
          <circle cx="84" cy="40" r="5" fill="#38bdf8" />
          <circle cx="156" cy="40" r="5" fill="#38bdf8" />
          <rect x="82" y="52" width="76" height="8" rx="4" fill="#e0f2fe" />
          <text
            x="120"
            y="132"
            textAnchor="middle"
            fill="#0ea5e9"
            fontWeight="900"
            fontSize="82"
            letterSpacing="-3"
          >
            KLM
          </text>
        </svg>
      );

    case 'AIRFRANCE':
      return (
        <svg viewBox="0 0 270 110" className={className} aria-hidden="true">
          <text x="114" y="72" textAnchor="middle" fill="#f8fafc" fontWeight="900" fontSize="34" letterSpacing="2">
            AIRFRANCE
          </text>
          {/* Iconic slanted red crevette ribbon */}
          <path d="M214 78 L244 26 L264 26 L232 78 Z" fill="#ef4444" />
          <path d="M206 78 L230 38 L236 38 L212 78 Z" fill="#93c5fd" />
        </svg>
      );

    case 'SWISS':
      return (
        <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
          {/* Shaped like an authentic Swiss aircraft tailfin */}
          <path
            d="M36 200 L118 22 L188 22 L172 200 Z"
            fill="#e11d48"
            stroke="#f8fafc"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <rect x="116" y="74" width="24" height="78" fill="#ffffff" />
          <rect x="89" y="101" width="78" height="24" fill="#ffffff" />
        </svg>
      );

    case 'LOT':
      return (
        <svg viewBox="0 0 240 160" className={className} aria-hidden="true">
          <ellipse cx="120" cy="80" rx="102" ry="62" fill="none" stroke="#60a5fa" strokeWidth="7" />
          <path d="M40 72 L134 52 L198 70 L132 78 Z" fill="#facc15" />
          <text x="120" y="114" textAnchor="middle" fill="#f8fafc" fontWeight="900" fontSize="56" letterSpacing="6">
            LOT
          </text>
        </svg>
      );

    case 'EMIRATES':
      return (
        <svg viewBox="0 0 260 130" className={className} aria-hidden="true">
          {/* Sweeping gold calligraphy arc + serif wordmark */}
          <path d="M36 52 C74 16 144 12 224 44 C156 30 92 32 36 52 Z" fill="#f59e0b" />
          <text x="130" y="92" textAnchor="middle" fill="#fef3c7" fontFamily="Georgia, serif" fontWeight="700" fontSize="48" letterSpacing="2">
            Emirates
          </text>
          <path d="M58 106 L202 106" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'QATAR':
      return (
        <svg viewBox="0 0 260 130" className={className} aria-hidden="true">
          {/* Sweeping Oryx horns crest */}
          <path d="M126 14 C138 30 144 48 134 62 C154 50 158 28 144 12 C138 22 134 24 126 14 Z" fill="#c084fc" />
          <path d="M104 58 C118 42 136 44 152 60 L126 62 Z" fill="#f8fafc" opacity="0.9" />
          <text x="130" y="106" textAnchor="middle" fill="#f8fafc" fontWeight="700" fontSize="46" letterSpacing="7">
            QATAR
          </text>
        </svg>
      );

    case 'SUNEXPRESS':
      return (
        <svg viewBox="0 0 240 150" className={className} aria-hidden="true">
          {/* Bright golden sun arc + sweeping cobalt wing */}
          <circle cx="120" cy="64" r="38" fill="#fbbf24" />
          <path d="M22 92 Q120 44 218 68 Q128 84 44 114 Z" fill="#2563eb" />
          <text x="120" y="138" textAnchor="middle" fill="#fde68a" fontWeight="800" fontSize="28" letterSpacing="2">
            SunExpress
          </text>
        </svg>
      );

    case 'PEGASUS':
      return (
        <svg viewBox="0 0 250 140" className={className} aria-hidden="true">
          <path d="M36 92 C72 28 156 18 220 34 C162 42 118 62 94 102 Z" fill="#facc15" />
          <path d="M58 96 C94 58 148 48 196 58 C148 64 112 78 86 106 Z" fill="#ef4444" />
          <text x="126" y="128" textAnchor="middle" fill="#fef08a" fontWeight="900" fontSize="30" letterSpacing="4">
            PEGASUS
          </text>
        </svg>
      );

    case 'ETIHAD':
      return (
        <svg viewBox="0 0 240 150" className={className} aria-hidden="true">
          {/* Faceted desert gold prism crest */}
          <polygon points="120,10 158,44 120,78 82,44" fill="#d4af37" />
          <polygon points="120,10 158,44 120,44" fill="#fef08a" opacity="0.7" />
          <polygon points="120,78 158,44 120,44" fill="#92400e" opacity="0.6" />
          <text x="120" y="122" textAnchor="middle" fill="#fde68a" fontWeight="700" fontSize="40" letterSpacing="7">
            ETIHAD
          </text>
        </svg>
      );

    case 'DELTA':
      return (
        <svg viewBox="0 0 220 200" className={className} aria-hidden="true">
          {/* Iconic 3D faceted red Delta widget */}
          <polygon points="110,18 202,174 110,140" fill="#991b1b" />
          <polygon points="110,18 18,174 110,140" fill="#ef4444" />
          <polygon points="18,174 202,174 110,146" fill="#f87171" />
        </svg>
      );

    case 'BRITISH':
      return (
        <svg viewBox="0 0 260 120" className={className} aria-hidden="true">
          {/* Flowing sculptural Speedmarque ribbon */}
          <path d="M18 82 C72 52 136 22 246 42 C186 48 118 68 58 96 Z" fill="#ef4444" />
          <path d="M40 94 C102 68 156 54 228 58 C172 68 116 86 64 106 Z" fill="#3b82f6" />
        </svg>
      );

    case 'IBERIA':
      return (
        <svg viewBox="0 0 250 130" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="ib-grad" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#facc15" />
            </linearGradient>
          </defs>
          <path d="M36 96 C92 78 144 38 228 18 C206 58 176 86 112 96 Z" fill="url(#ib-grad)" />
          <text x="114" y="122" textAnchor="middle" fill="#f8fafc" fontWeight="900" fontSize="30" letterSpacing="6">
            IBERIA
          </text>
        </svg>
      );

    case 'VUELING':
      return (
        <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
          <circle cx="196" cy="34" r="10" fill="#facc15" />
          <circle cx="216" cy="48" r="6" fill="#facc15" opacity="0.7" />
          <text x="108" y="82" textAnchor="middle" fill="#facc15" fontWeight="900" fontSize="48" letterSpacing="-2">
            vueling
          </text>
        </svg>
      );

    case 'EUROWINGS':
      return (
        <svg viewBox="0 0 240 140" className={className} aria-hidden="true">
          <path d="M26 106 L112 22 L154 22 L84 106 Z" fill="#d946ef" />
          <path d="M104 106 L176 34 L214 34 L152 106 Z" fill="#38bdf8" />
          <text x="120" y="132" textAnchor="middle" fill="#f8fafc" fontWeight="800" fontSize="22" letterSpacing="2">
            EUROWINGS
          </text>
        </svg>
      );

    case 'TAP':
      return (
        <svg viewBox="0 0 240 140" className={className} aria-hidden="true">
          <polygon points="34,114 96,26 146,26 84,114" fill="#22c55e" />
          <polygon points="104,114 166,26 206,26 144,114" fill="#ef4444" />
          <text x="120" y="84" textAnchor="middle" fill="#ffffff" fontWeight="900" fontSize="48" letterSpacing="4">
            TAP
          </text>
        </svg>
      );

    case 'CARGO':
      return (
        <svg viewBox="0 0 260 120" className={className} aria-hidden="true">
          <path d="M18 44 L242 44 L232 58 L8 58 Z" fill="#ef4444" />
          <path d="M28 66 L252 66 L242 80 L18 80 Z" fill="#facc15" />
          <text x="130" y="36" textAnchor="middle" fill="#facc15" fontWeight="900" fontSize="28" letterSpacing="6">
            CARGO
          </text>
        </svg>
      );

    case 'CROATIA':
      return (
        <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
          {/* Aerodynamic Croatian checkerboard tailfin */}
          <path d="M36 202 L120 22 L190 22 L170 202 Z" fill="#1d4ed8" stroke="#f8fafc" strokeWidth="5" />
          <rect x="114" y="64" width="26" height="26" fill="#ef4444" />
          <rect x="140" y="64" width="26" height="26" fill="#ffffff" />
          <rect x="102" y="90" width="26" height="26" fill="#ffffff" />
          <rect x="128" y="90" width="26" height="26" fill="#ef4444" />
          <rect x="90" y="116" width="26" height="26" fill="#ef4444" />
          <rect x="116" y="116" width="26" height="26" fill="#ffffff" />
        </svg>
      );

    case 'AIRSERBIA':
      return (
        <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
          <path d="M110 34 C142 34 176 58 186 112 L134 102 L110 176 L86 102 L34 112 C44 58 78 34 110 34 Z" fill="#ef4444" />
          <path d="M110 56 C132 56 154 74 162 106 L124 98 L110 144 L96 98 L58 106 C66 74 88 56 110 56 Z" fill="#f8fafc" />
          <circle cx="110" cy="86" r="10" fill="#1e3a8a" />
        </svg>
      );

    case 'SMARTWINGS':
      return (
        <svg viewBox="0 0 250 130" className={className} aria-hidden="true">
          <path d="M22 92 Q100 18 228 42 Q132 58 64 110 Z" fill="#fb923c" />
          <path d="M62 106 Q132 62 216 74 Q146 84 96 116 Z" fill="#f8fafc" opacity="0.85" />
        </svg>
      );

    case 'SKYEXPRESS':
      return (
        <svg viewBox="0 0 240 130" className={className} aria-hidden="true">
          <path d="M24 88 Q120 24 220 40 Q138 66 56 104 Z" fill="#38bdf8" />
          <text x="120" y="122" textAnchor="middle" fill="#e0f2fe" fontWeight="800" fontSize="24" letterSpacing="4">
            SKY EXPRESS
          </text>
        </svg>
      );

    case 'FINNAIR':
      return (
        <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
          <path d="M40 94 L72 24 L200 24 L188 48 L96 48 L88 66 L154 66 L144 86 L78 86 L74 94 Z" fill="#60a5fa" />
        </svg>
      );

    case 'SAS':
      return (
        <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
          <text x="120" y="88" textAnchor="middle" fill="#93c5fd" fontWeight="900" fontStyle="italic" fontSize="86" letterSpacing="4">
            SAS
          </text>
        </svg>
      );

    case 'VOLOTEA':
      return (
        <svg viewBox="0 0 220 180" className={className} aria-hidden="true">
          <path d="M36 42 L110 158 L184 42 L144 42 L110 100 L76 42 Z" fill="#f43f5e" />
          <circle cx="110" cy="46" r="14" fill="#fef3c7" />
        </svg>
      );

    case 'REDBULL':
      return (
        <svg viewBox="0 0 240 150" className={className} aria-hidden="true">
          <circle cx="120" cy="70" r="46" fill="#facc15" />
          <path d="M22 92 L92 66 L112 82 L70 106 L34 106 Z" fill="#ef4444" />
          <path d="M218 92 L148 66 L128 82 L170 106 L206 106 Z" fill="#ef4444" />
          <text x="120" y="138" textAnchor="middle" fill="#f8fafc" fontWeight="900" fontSize="22" letterSpacing="3">
            RED BULL AIR
          </text>
        </svg>
      );

    case 'GLIDER':
      return (
        <svg viewBox="0 0 260 150" className={className} aria-hidden="true">
          {/* Free-standing ultra-high-aspect sailplane soaring in a thermal spiral */}
          <path d="M130 132 C84 126 78 96 126 92 C164 88 168 64 134 58" fill="none" stroke="#34d399" strokeWidth="3.5" strokeDasharray="6 5" opacity="0.65" />
          <path d="M14 58 L116 70 L144 70 L246 42 L148 80 L134 116 L126 116 L122 80 Z" fill="#ecfdf5" />
          <circle cx="130" cy="74" r="6" fill="#10b981" />
        </svg>
      );

    case 'HELI':
      return (
        <svg viewBox="0 0 240 150" className={className} aria-hidden="true">
          <line x1="20" y1="30" x2="220" y2="30" stroke="#2dd4bf" strokeWidth="9" strokeLinecap="round" />
          <rect x="112" y="30" width="16" height="28" fill="#5eead4" />
          <path d="M52 78 C66 54 118 52 162 66 L216 72 L226 50 L236 52 L228 84 L162 88 C134 106 82 108 58 96 Z" fill="#ccfbf1" />
          <path d="M64 116 L158 116" stroke="#2dd4bf" strokeWidth="8" strokeLinecap="round" />
        </svg>
      );

    case 'PRIVATE':
      return (
        <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
          <circle cx="110" cy="110" r="82" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="8 6" opacity="0.55" />
          <path
            d="M110 26 L124 88 L192 108 L192 122 L124 112 L124 152 L148 168 L148 180 L110 168 L72 180 L72 168 L96 152 L96 112 L28 122 L28 108 L96 88 Z"
            fill="#38bdf8"
          />
        </svg>
      );

    case 'IJPP_TRAIN':
      return (
        <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
          {/* Sleek SŽ front silhouette without square box */}
          <path d="M62 152 L66 64 C68 38 88 26 110 26 C132 26 152 38 154 64 L158 152 Z" fill="#ecfeff" stroke="#22d3ee" strokeWidth="6" />
          <rect x="78" y="54" width="64" height="40" rx="8" fill="#083344" />
          <rect x="64" y="108" width="92" height="10" fill="#06b6d4" />
          <circle cx="84" cy="136" r="8" fill="#facc15" />
          <circle cx="136" cy="136" r="8" fill="#facc15" />
          <path d="M74 162 L44 200 M146 162 L176 200" stroke="#22d3ee" strokeWidth="10" strokeLinecap="round" />
        </svg>
      );

    case 'IJPP_BUS':
      return (
        <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
          <rect x="52" y="34" width="116" height="122" rx="22" fill="#f0fdfa" stroke="#14b8a6" strokeWidth="6" />
          <rect x="66" y="54" width="88" height="46" rx="8" fill="#0f766e" />
          <circle cx="78" cy="132" r="9" fill="#0f172a" />
          <circle cx="142" cy="132" r="9" fill="#0f172a" />
          <rect x="68" y="160" width="22" height="22" rx="6" fill="#2dd4bf" />
          <rect x="130" y="160" width="22" height="22" rx="6" fill="#2dd4bf" />
        </svg>
      );

    case 'FIRE_VEHICLE':
      return (
        <svg viewBox="0 0 240 160" className={className} aria-hidden="true">
          <path d="M26 118 L26 52 Q26 38 40 38 L158 38 L198 76 L210 118 Z" fill="#dc2626" stroke="#fecaca" strokeWidth="5" />
          <path d="M144 50 L186 84 L144 84 Z" fill="#dbeafe" />
          <rect x="40" y="66" width="82" height="22" rx="4" fill="#fef2f2" />
          <rect x="92" y="20" width="40" height="16" rx="8" fill="#38bdf8" />
          <circle cx="74" cy="126" r="22" fill="#0f172a" stroke="#f8fafc" strokeWidth="6" />
          <circle cx="170" cy="126" r="22" fill="#0f172a" stroke="#f8fafc" strokeWidth="6" />
        </svg>
      );

    case 'FIRE_USER':
      return (
        <svg viewBox="0 0 200 220" className={className} aria-hidden="true">
          <path d="M100 18 C62 18 36 48 36 84 C36 138 100 198 100 198 C100 198 164 138 164 84 C164 48 138 18 100 18 Z" fill="#f97316" stroke="#ffedd5" strokeWidth="6" />
          <circle cx="100" cy="84" r="26" fill="#0f172a" />
          <circle cx="100" cy="84" r="12" fill="#fed7aa" />
        </svg>
      );

    case 'INTERVENTION':
      return (
        <svg viewBox="0 0 200 220" className={className} aria-hidden="true">
          <path
            d="M100 16 C126 58 164 82 164 128 C164 166 136 196 100 196 C64 196 36 166 36 128 C36 94 60 72 78 46 C80 72 96 86 100 16 Z"
            fill="#ff3b5c"
          />
          <path
            d="M100 94 C114 118 124 128 124 146 C124 164 114 176 100 176 C86 176 76 164 76 146 C76 128 86 118 100 94 Z"
            fill="#fde047"
          />
        </svg>
      );

    /* ---------- EASTER EGGS ---------- */
    case 'CONCORDE':
      return (
        <svg viewBox="0 0 260 150" className={className} aria-hidden="true">
          <path d="M10 100 L108 58 L242 36 L146 92 L248 96 L112 108 Z" fill="#f8fafc" />
          <path d="M24 96 L124 72 L244 40" stroke="#ef4444" strokeWidth="4" fill="none" />
          <path d="M36 104 L132 82 L240 56" stroke="#3b82f6" strokeWidth="4" fill="none" />
          <text x="130" y="138" textAnchor="middle" fill="#38bdf8" fontWeight="900" fontSize="22" letterSpacing="6">
            CONCORDE
          </text>
        </svg>
      );

    case 'SR71':
      return (
        <svg viewBox="0 0 240 160" className={className} aria-hidden="true">
          <path d="M120 12 L134 74 L212 126 L160 122 L144 144 L120 124 L96 144 L80 122 L28 126 L106 74 Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="4" />
          <line x1="120" y1="16" x2="120" y2="124" stroke="#64748b" strokeWidth="2.5" />
          <circle cx="96" cy="142" r="5" fill="#38bdf8" />
          <circle cx="144" cy="142" r="5" fill="#38bdf8" />
        </svg>
      );

    case 'SANTA':
      return (
        <svg viewBox="0 0 240 150" className={className} aria-hidden="true">
          <circle cx="120" cy="70" r="52" fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="5 7" opacity="0.6" />
          <path d="M44 96 C58 64 114 58 158 70 L176 54 L188 64 L172 96 Z" fill="#ef4444" stroke="#facc15" strokeWidth="4" />
          <path d="M36 108 L184 108 C196 108 202 98 198 90" fill="none" stroke="#facc15" strokeWidth="6" strokeLinecap="round" />
          <polygon points="184,22 188,33 200,33 190,40 194,52 184,45 174,52 178,40 168,33 180,33" fill="#fde047" />
        </svg>
      );

    case 'UFO':
      return (
        <svg viewBox="0 0 240 160" className={className} aria-hidden="true">
          <polygon points="92,90 148,90 186,154 54,154" fill="#22d3ee" opacity="0.22" />
          <path d="M78 72 C78 40 162 40 162 72 Z" fill="#a5f3fc" opacity="0.88" />
          <ellipse cx="120" cy="80" rx="92" ry="20" fill="#1e293b" stroke="#22d3ee" strokeWidth="5" />
          {[56, 86, 120, 154, 184].map((x) => (
            <circle key={x} cx={x} cy="80" r="5" fill="#f0abfc" />
          ))}
        </svg>
      );

    case 'ISS':
      return (
        <svg viewBox="0 0 260 170" className={className} aria-hidden="true">
          <circle cx="130" cy="85" r="72" fill="none" stroke="#a78bfa" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.5" />
          <rect x="20" y="79" width="220" height="12" rx="4" fill="#e2e8f0" />
          {[32, 56, 186, 210].map((x) => (
            <rect key={x} x={x} y="24" width="16" height="122" rx="3" fill="#38bdf8" stroke="#0b1120" strokeWidth="2" />
          ))}
          <rect x="108" y="54" width="44" height="62" rx="8" fill="#f8fafc" />
          <circle cx="130" cy="85" r="10" fill="#a78bfa" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
          <circle cx="110" cy="110" r="82" fill="none" stroke="#10b981" strokeWidth="2.5" strokeDasharray="6 8" opacity="0.45" />
          <path
            d="M110 26 L126 88 L192 108 L192 122 L126 112 L126 152 L148 168 L148 180 L110 168 L72 180 L72 168 L94 152 L94 112 L28 122 L28 108 L94 88 Z"
            fill="#ecfdf5"
          />
        </svg>
      );
  }
}
