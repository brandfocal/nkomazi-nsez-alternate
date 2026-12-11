import React, { useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';

const HEADING_FONT = "'Poppins', system-ui, sans-serif";
const BODY_FONT = "'Poppins', system-ui, sans-serif";

const CORRIDOR_STAT_PILLS = [
  { id: 'dist', label: '2,600km Corridor' },
  { id: 'countries', label: '5 SADC Countries' },
  { id: 'port', label: 'Port of Maputo Access' },
];

const DESTINATION_LIST = [
  { id: 'jhb', label: 'Johannesburg (N4 Highway)' },
  { id: 'mbm', label: 'Mbombela' },
  { id: 'kmt', label: 'Komatipoort / MNSEZ' },
  { id: 'mpt', label: 'Maputo Port' },
  { id: 'sadc', label: 'SADC Markets' },
];

// ─── Realistic Projected Corridor Coordinates (lon-11)*19, (-lat-13)*17 ──────
const CORRIDOR_PTS = [
  { x: 324, y: 224 }, // Johannesburg
  { x: 350, y: 217 }, // eMalahleni / Middelburg
  { x: 379, y: 212 }, // Mbombela (Nelspruit)
  { x: 398, y: 211 }, // Komatipoort / MNSEZ
  { x: 410, y: 220 }, // Port of Maputo
];

// Secondary regional connectivity links from MNSEZ (Komatipoort)
const REGIONAL_LINKS = [
  'M 398 211 L 386 160 L 366 112', // North to Zimbabwe / Zambia
  'M 398 211 L 392 230 L 342 303', // South via Eswatini to KZN / Durban
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function getPointOnPath(pts: { x: number; y: number }[], t: number) {
  const segs = pts.length - 1;
  const segT = t * segs;
  const idx = Math.min(Math.floor(segT), segs - 1);
  const localT = segT - idx;
  return {
    x: lerp(pts[idx].x, pts[idx + 1].x, localT),
    y: lerp(pts[idx].y, pts[idx + 1].y, localT),
  };
}

function buildCorridorPath(pts: { x: number; y: number }[]) {
  return pts.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ');
}

const corridorPathD = buildCorridorPath(CORRIDOR_PTS);

// ─── Realistic Southern Africa Country Borders ─────────────────────────────────
const CORRIDOR_ADJACENT_IDS = new Set(['za', 'mz', 'sz']);

const COUNTRIES = [
  {
    id: 'na',
    label: 'NAMIBIA',
    lx: 112,
    ly: 175,
    fill: '#E8E4DA',
    stroke: '#B5AF9F',
    d: 'M 15 73 L 58 74 L 114 75 L 171 76 L 237 77 L 270 82 L 236 86 L 190 88 L 171 102 L 171 153 L 171 201 L 171 264 L 142 263 L 104 265 L 88 248 L 78 231 L 72 198 L 66 168 L 52 138 L 34 110 L 15 73 Z',
  },
  {
    id: 'bw',
    label: 'BOTSWANA',
    lx: 248,
    ly: 162,
    fill: '#E8E4DA',
    stroke: '#B5AF9F',
    d: 'M 171 102 L 190 88 L 236 86 L 270 82 L 281 83 L 289 102 L 317 128 L 350 156 L 330 176 L 304 199 L 275 216 L 245 224 L 210 232 L 184 235 L 171 201 L 171 153 Z',
  },
  {
    id: 'zm',
    label: 'ZAMBIA',
    lx: 318,
    ly: 46,
    fill: '#E8E4DA',
    stroke: '#B5AF9F',
    d: 'M 209 0 L 427 0 L 412 17 L 369 44 L 338 60 L 281 83 L 270 82 L 237 77 L 209 51 Z',
  },
  {
    id: 'zw',
    label: 'ZIMBABWE',
    lx: 356,
    ly: 112,
    fill: '#E8E4DA',
    stroke: '#B5AF9F',
    d: 'M 281 83 L 338 60 L 369 44 L 395 58 L 416 73 L 414 116 L 407 141 L 386 160 L 350 156 L 317 128 L 289 102 Z',
  },
  {
    id: 'mz',
    label: 'MOZAMBIQUE',
    lx: 438,
    ly: 145,
    fill: '#C9DFD2',
    stroke: '#5C9B7C',
    d: 'M 427 0 L 542 0 L 545 26 L 530 54 L 492 83 L 480 99 L 453 116 L 462 153 L 463 185 L 429 206 L 410 220 L 412 252 L 399 241 L 401 224 L 398 211 L 386 160 L 407 141 L 414 116 L 416 73 L 369 44 L 412 17 Z',
  },
  {
    id: 'za',
    label: 'SOUTH AFRICA',
    lx: 266,
    ly: 292,
    fill: '#C9DFD2',
    stroke: '#5C9B7C',
    d: 'M 104 265 L 171 264 L 171 201 L 184 235 L 210 232 L 245 224 L 275 216 L 304 199 L 330 176 L 350 156 L 386 160 L 398 211 L 388 216 L 376 229 L 384 243 L 399 241 L 412 252 L 392 276 L 366 292 L 342 303 L 316 322 L 293 340 L 258 355 L 215 362 L 171 371 L 140 355 L 128 326 L 116 296 Z',
  },
  {
    id: 'sz',
    label: 'ESWATINI',
    lx: 389,
    ly: 231,
    fill: '#B3D6C2',
    stroke: '#28B674',
    d: 'M 388 216 L 398 211 L 401 224 L 399 241 L 384 243 L 376 229 Z',
  },
  {
    id: 'ls',
    label: 'LESOTHO',
    lx: 326,
    ly: 282,
    fill: '#E8E4DA',
    stroke: '#8FA999',
    d: 'M 312 274 L 334 263 L 350 277 L 329 297 L 306 289 Z',
  },
];

// ─── Comet trail hook ─────────────────────────────────────────────────────────
function useCometTrail(inView: boolean) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let animFrame: number;
    let start: number | null = null;
    const duration = 2600;
    const step = (ts: number) => {
      if (!start) start = ts;
      const elapsed = (ts - start) % duration;
      setProgress(elapsed / duration);
      animFrame = requestAnimationFrame(step);
    };
    animFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animFrame);
  }, [inView]);
  return progress;
}

// ─── Pulsing beacon ring component ────────────────────────────────────────────
const PulseRing = ({
  cx,
  cy,
  color,
  delay,
  maxR,
}: {
  cx: number;
  cy: number;
  color: string;
  delay: number;
  maxR: number;
}) => (
  <motion.circle
    cx={cx}
    cy={cy}
    r={5}
    fill="none"
    stroke={color}
    strokeWidth="1.1"
    animate={{
      r: [5, maxR],
      opacity: [0.75, 0],
    }}
    transition={{
      duration: 2.1,
      delay,
      repeat: Infinity,
      ease: 'easeOut',
    }}
  />
);

export const InvestmentCorridors: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: '-80px' });
  const mapInView = useInView(mapRef, { once: true, margin: '-60px' });
  const cometProgress = useCometTrail(mapInView);

  const cometHead = getPointOnPath(CORRIDOR_PTS, cometProgress);
  const trailProgress = Math.max(0, cometProgress - 0.14);
  const trailTail = getPointOnPath(CORRIDOR_PTS, trailProgress);

  return (
    <section
      ref={sectionRef}
      style={{
        background: '#FFFFFF',
        borderTop: '1px solid rgba(40, 182, 116, 0.25)',
        borderBottom: '1px solid rgba(40, 182, 116, 0.25)',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 3fr',
          minHeight: '680px',
          maxWidth: '1372px',
          margin: '0 auto',
          paddingTop: '88px',
          paddingBottom: '88px',
          paddingLeft: 'clamp(16px, 4vw, 32px)',
          paddingRight: 'clamp(16px, 4vw, 32px)',
          gap: 'clamp(36px, 5vw, 72px)',
          alignItems: 'center',
        }}
        className="flex flex-col lg:grid"
      >
        {/* LEFT — Editorial text block */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
        >
          <span
            style={{
              fontFamily: BODY_FONT,
              fontSize: '11px',
              fontWeight: 700,
              color: '#F2AE37',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              display: 'block',
            }}
          >
            THE MAPUTO CORRIDOR
          </span>

          <h2
            style={{
              fontFamily: HEADING_FONT,
              fontSize: 'clamp(28px, 3.6vw, 44px)',
              fontWeight: 700,
              color: '#023A23',
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              margin: 0,
            }}
          >
            Our Strategic Position
          </h2>

          <div style={{ width: '40px', height: '2px', background: '#F2AE37', flexShrink: 0 }} />

          <p
            style={{
              fontFamily: BODY_FONT,
              fontSize: '15px',
              lineHeight: 1.8,
              color: 'rgba(17,17,17,0.65)',
              margin: 0,
              maxWidth: '520px',
            }}
          >
            Positioned at the crossroads of the Maputo Development Corridor, MNSEZ provides direct access to South Africa, Mozambique, Eswatini and broader SADC markets — connecting investors to Indian Ocean ports and sub-Saharan Africa.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {CORRIDOR_STAT_PILLS.map(pill => (
              <span
                key={pill.id}
                style={{
                  fontFamily: BODY_FONT,
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#023A23',
                  background: 'rgba(40, 182, 116, 0.12)',
                  border: '1px solid rgba(40, 182, 116, 0.35)',
                  borderRadius: '999px',
                  padding: '6px 14px',
                  display: 'inline-block',
                  letterSpacing: '0.01em',
                }}
              >
                {pill.label}
              </span>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
            {DESTINATION_LIST.map(dest => (
              <div key={dest.id} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
                  <path d="M2 7h10M8 3l4 4-4 4" stroke="#F2AE37" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span
                  style={{
                    fontFamily: BODY_FONT,
                    fontSize: '14px',
                    color: 'rgba(17,17,17,0.72)',
                    lineHeight: 1.5,
                  }}
                >
                  {dest.label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* RIGHT — Realistic Southern Africa SVG Map card */}
        <motion.div
          ref={mapRef}
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '680px',
              background: '#FFFFFF',
              border: '1px solid rgba(40, 182, 116, 0.25)',
              borderRadius: '20px',
              boxShadow: '0 12px 48px rgba(2, 58, 35, 0.10)',
              padding: '24px 20px 18px',
              position: 'relative',
            }}
          >
            {/* Map header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span
                style={{
                  fontFamily: BODY_FONT,
                  fontSize: '10px',
                  fontWeight: 700,
                  color: '#023A23',
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  opacity: 0.75,
                }}
              >
                Maputo Development Corridor
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <motion.span
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#28B674',
                    display: 'inline-block',
                  }}
                />
                <span style={{ fontFamily: BODY_FONT, fontSize: '9px', fontWeight: 600, color: '#023A23', opacity: 0.6 }}>
                  LIVE ROUTE
                </span>
              </div>
            </div>

            {/* SVG Map — Zoomed on Maputo Trade Corridor */}
            <svg
              viewBox="240 120 265 190"
              preserveAspectRatio="xMidYMid meet"
              style={{ display: 'block', width: '100%', borderRadius: '12px' }}
              aria-label="Maputo Development Corridor Southern Africa map"
            >
              <defs>
                <filter id="ic-gold-glow" x="-150%" y="-150%" width="400%" height="400%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="ic-nsez-glow" x="-200%" y="-200%" width="500%" height="500%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="ic-teal-glow" x="-200%" y="-200%" width="500%" height="500%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <linearGradient id="ic-ocean-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#E4EFF3" />
                  <stop offset="100%" stopColor="#D3E4EC" />
                </linearGradient>
                <linearGradient id="ic-corridor-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#D4941A" />
                  <stop offset="45%" stopColor="#F2AE37" />
                  <stop offset="75%" stopColor="#FFE19C" />
                  <stop offset="100%" stopColor="#F2AE37" />
                  <animateTransform attributeName="gradientTransform" type="translate" values="-1 0; 1 0; -1 0" dur="2.2s" repeatCount="indefinite" />
                </linearGradient>
                <filter id="ic-sage-glow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Ocean Background */}
              <rect x="0" y="0" width="560" height="400" fill="url(#ic-ocean-grad)" />

              {/* Subtle latitude / longitude graticule */}
              <g opacity="0.22" stroke="#9CBAC7" strokeWidth="0.4" strokeDasharray="2 3">
                {[90, 150, 210, 270, 330].map(y => (
                  <line key={`lat-${y}`} x1="0" y1={y} x2="560" y2={y} />
                ))}
                {[110, 190, 270, 350, 430, 510].map(x => (
                  <line key={`lon-${x}`} x1={x} y1="0" x2={x} y2="400" />
                ))}
              </g>

              {/* Ocean labels */}
              <text
                x="466"
                y="255"
                textAnchor="middle"
                fontSize="5.5"
                fill="rgba(45, 95, 115, 0.45)"
                style={{ fontFamily: BODY_FONT, letterSpacing: '1.8px', fontStyle: 'italic' }}
              >
                INDIAN OCEAN
              </text>

              {/* Corridor-adjacent country glowing aura (pulsing emerald border) */}
              {COUNTRIES.filter(c => CORRIDOR_ADJACENT_IDS.has(c.id)).map(country => (
                <motion.path
                  key={`${country.id}-aura`}
                  d={country.d}
                  fill="none"
                  stroke="#28B674"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                  style={{ filter: 'url(#ic-sage-glow)' }}
                  animate={{ opacity: [0.3, 0.75, 0.3] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                />
              ))}

              {/* Realistic Country Borders & Fills — staggered fade-in */}
              {COUNTRIES.map((country, i) => (
                <motion.path
                  key={country.id}
                  d={country.d}
                  fill={country.fill}
                  stroke={country.stroke}
                  strokeWidth={CORRIDOR_ADJACENT_IDS.has(country.id) ? '0.85' : '0.65'}
                  strokeLinejoin="round"
                  initial={{ opacity: 0 }}
                  animate={mapInView ? { opacity: 1 } : {}}
                  transition={{ duration: 0.45, delay: i * 0.06, ease: 'easeOut' }}
                />
              ))}

              {/* Country labels */}
              {[
                { id: 'za', label: 'SOUTH AFRICA', x: 292, y: 256, size: 5.2 },
                { id: 'mz', label: 'MOZAMBIQUE', x: 448, y: 150, size: 5.2 },
                { id: 'zw', label: 'ZIMBABWE', x: 365, y: 136, size: 4.5 },
                { id: 'bw', label: 'BOTSWANA', x: 274, y: 164, size: 4.5 },
                { id: 'sz', label: 'ESWATINI', x: 389, y: 232, size: 3.2 },
              ].map((country, i) => (
                <motion.text
                  key={`${country.id}-lbl`}
                  x={country.x}
                  y={country.y}
                  textAnchor="middle"
                  fontSize={country.size}
                  fontWeight={600}
                  fill={CORRIDOR_ADJACENT_IDS.has(country.id) ? 'rgba(2, 58, 35, 0.55)' : 'rgba(90, 82, 65, 0.5)'}
                  style={{ fontFamily: BODY_FONT, letterSpacing: '1px', userSelect: 'none' }}
                  initial={{ opacity: 0 }}
                  animate={mapInView ? { opacity: 1 } : {}}
                  transition={{ duration: 0.45, delay: i * 0.06 + 0.35 }}
                >
                  {country.label}
                </motion.text>
              ))}

              {/* Secondary SADC Regional Trade Links */}
              {REGIONAL_LINKS.map((d, idx) => (
                <motion.path
                  key={`reg-${idx}`}
                  d={d}
                  fill="none"
                  stroke="#28B674"
                  strokeWidth="0.9"
                  strokeDasharray="2.5 2.5"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={mapInView ? { pathLength: 1, opacity: 0.65 } : {}}
                  transition={{ duration: 1.2, delay: 1.0 + idx * 0.2 }}
                />
              ))}

              {/* Corridor glow halo */}
              <motion.path
                d={corridorPathD}
                fill="none"
                stroke="#F2AE37"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ filter: 'url(#ic-gold-glow)' }}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={mapInView ? { pathLength: 1, opacity: 0.18 } : {}}
                transition={{ duration: 1.4, delay: 0.7, ease: 'easeOut' }}
              />

              {/* Corridor main line — flowing shimmer gradient */}
              <motion.path
                d={corridorPathD}
                fill="none"
                stroke="url(#ic-corridor-grad)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={mapInView ? { pathLength: 1, opacity: 1 } : {}}
                transition={{ duration: 1.6, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />

              {/* Comet trail */}
              {mapInView && (
                <g>
                  <line
                    x1={trailTail.x}
                    y1={trailTail.y}
                    x2={cometHead.x}
                    y2={cometHead.y}
                    stroke="#F2AE37"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity={0.7}
                    style={{ filter: 'url(#ic-gold-glow)' }}
                  />
                  <circle cx={cometHead.x} cy={cometHead.y} r={4.5} fill="#F2AE37" opacity={0.25} style={{ filter: 'url(#ic-gold-glow)' }} />
                  <circle cx={cometHead.x} cy={cometHead.y} r={2.5} fill="#F2AE37" style={{ filter: 'url(#ic-gold-glow)' }} />
                  <circle cx={cometHead.x} cy={cometHead.y} r={1.2} fill="#FFFFFF" />
                </g>
              )}

              {/* Johannesburg */}
              <motion.g
                initial={{ opacity: 0, scale: 0 }}
                animate={mapInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.4, delay: 1.0 }}
              >
                <circle cx={324} cy={224} r={2.6} fill="#FFFFFF" stroke="#023A23" strokeWidth="0.8" />
                <text x={320} y={234} textAnchor="middle" fontSize="5" fill="#023A23" style={{ fontFamily: BODY_FONT, fontWeight: 600 }}>
                  Johannesburg
                </text>
              </motion.g>

              {/* eMalahleni / Middelburg */}
              <motion.g
                initial={{ opacity: 0, scale: 0 }}
                animate={mapInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.4, delay: 1.05 }}
              >
                <circle cx={350} cy={217} r={2} fill="#FFFFFF" stroke="#023A23" strokeWidth="0.7" />
                <text x={346} y={210} textAnchor="middle" fontSize="4.2" fill="#023A23" style={{ fontFamily: BODY_FONT, fontWeight: 500 }}>
                  eMalahleni
                </text>
              </motion.g>

              {/* Mbombela */}
              <motion.g
                initial={{ opacity: 0, scale: 0 }}
                animate={mapInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.4, delay: 1.1 }}
              >
                <circle cx={379} cy={212} r={2.2} fill="#FFFFFF" stroke="#023A23" strokeWidth="0.75" />
                <text x={372} y={204} textAnchor="middle" fontSize="4.6" fill="#023A23" style={{ fontFamily: BODY_FONT, fontWeight: 600 }}>
                  Mbombela
                </text>
              </motion.g>

              {/* Port of Maputo */}
              <motion.g
                initial={{ opacity: 0, scale: 0 }}
                animate={mapInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.5, delay: 1.3 }}
              >
                {mapInView && (
                  <motion.circle
                    cx={410}
                    cy={220}
                    r={3.5}
                    fill="none"
                    stroke="#0D9488"
                    strokeWidth="0.8"
                    animate={{ r: [3.5, 10], opacity: [0.75, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
                  />
                )}
                <circle cx={410} cy={220} r={2.8} fill="#0D9488" style={{ filter: 'url(#ic-teal-glow)' }} />
                <circle cx={410} cy={220} r={1.2} fill="#FFFFFF" />
                <text x={418} y={222} textAnchor="start" fontSize="5" fill="#0F766E" style={{ fontFamily: BODY_FONT, fontWeight: 700 }}>
                  Port of Maputo
                </text>
              </motion.g>

              {/* MNSEZ Komatipoort — layered pulsing beacon + diamond pin */}
              <motion.g
                initial={{ opacity: 0, scale: 0.5 }}
                animate={mapInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.6, delay: 1.2 }}
              >
                {mapInView && <PulseRing cx={398} cy={211} color="#F2AE37" delay={0} maxR={11} />}
                {mapInView && <PulseRing cx={398} cy={211} color="#F2AE37" delay={0.75} maxR={16} />}
                {mapInView && <PulseRing cx={398} cy={211} color="#F2AE37" delay={1.5} maxR={21} />}

                {/* Gold diamond pin */}
                <polygon points="398,205 402,211 398,217 394,211" fill="#F2AE37" style={{ filter: 'url(#ic-nsez-glow)' }} />
                <polygon points="398,206.5 400.8,211 398,215.5 395.2,211" fill="#FFE19C" />

                {/* Elevated label card */}
                <rect
                  x={404}
                  y={174}
                  width={58}
                  height={21}
                  rx={4}
                  fill="#FFFFFF"
                  stroke="#F2AE37"
                  strokeWidth="0.9"
                  style={{ filter: 'drop-shadow(0px 2px 5px rgba(2, 58, 35, 0.18))' }}
                />
                <text
                  x={433}
                  y={183}
                  textAnchor="middle"
                  fontSize="6"
                  fill="#023A23"
                  style={{ fontFamily: BODY_FONT, fontWeight: 700, letterSpacing: '0.04em' }}
                >
                  MNSEZ
                </text>
                <line x1={412} y1={185.5} x2={454} y2={185.5} stroke="rgba(242, 174, 55, 0.4)" strokeWidth="0.5" />
                <text x={433} y={191.5} textAnchor="middle" fontSize="4.6" fill="rgba(2, 58, 35, 0.72)" style={{ fontFamily: BODY_FONT }}>
                  Komatipoort
                </text>
              </motion.g>

              {/* Compass rose */}
              <g>
                <circle cx={487} cy={138} r={8.5} stroke="rgba(2, 58, 35, 0.25)" strokeWidth="0.6" fill="rgba(255,255,255,0.78)" />
                <line x1={487} y1={138} x2={487} y2={131} stroke="#023A23" strokeWidth="0.8" />
                <polygon points="487,129.5 485.5,133.5 488.5,133.5" fill="#F2AE37" />
                <text x={487} y={128} textAnchor="middle" fontSize="4.5" fill="#023A23" style={{ fontFamily: BODY_FONT, fontWeight: 700 }}>
                  N
                </text>
              </g>

              {/* Legend — bottom left */}
              <motion.g
                initial={{ opacity: 0 }}
                animate={mapInView ? { opacity: 1 } : {}}
                transition={{ duration: 0.5, delay: 1.5 }}
              >
                <rect
                  x="248"
                  y="268"
                  width="142"
                  height="36"
                  rx="4.5"
                  fill="rgba(255,255,255,0.92)"
                  stroke="rgba(40, 182, 116, 0.35)"
                  strokeWidth="0.6"
                />
                <polygon points="257,276 260,279.5 257,283 254,279.5" fill="#F2AE37" />
                <text x="265" y="281.5" fontSize="4.8" fill="#023A23" style={{ fontFamily: BODY_FONT, fontWeight: 600 }}>
                  MNSEZ Location
                </text>

                <line x1="252" y1="289" x2="262" y2="289" stroke="#F2AE37" strokeWidth="1.5" strokeLinecap="round" />
                <text x="265" y="291" fontSize="4.8" fill="#023A23" style={{ fontFamily: BODY_FONT }}>
                  Maputo Corridor
                </text>

                <circle cx="257" cy="298" r="2" fill="#0D9488" />
                <text x="265" y="300" fontSize="4.8" fill="#023A23" style={{ fontFamily: BODY_FONT }}>
                  Port of Maputo
                </text>

                <line x1="322" y1="279.5" x2="332" y2="279.5" stroke="#28B674" strokeWidth="0.9" strokeDasharray="2 1.5" />
                <text x="336" y="281.5" fontSize="4.8" fill="#023A23" style={{ fontFamily: BODY_FONT }}>
                  SADC Links
                </text>

                <circle cx="327" cy="289" r="2" fill="#FFFFFF" stroke="#023A23" strokeWidth="0.7" />
                <text x="336" y="291" fontSize="4.8" fill="#023A23" style={{ fontFamily: BODY_FONT }}>
                  Key Cities
                </text>
              </motion.g>
            </svg>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
