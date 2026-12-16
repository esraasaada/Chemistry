import React, { useState } from 'react';
import { getLabStageBgUrl } from './labCovers';
import type { Lang } from './tutorScience';

type Props = {
  mode: 'measure' | 'neutral' | 'titrate';
  lang?: Lang;
  active: boolean;
  volume: number;
  added: number;
  dropTick?: number;
  probe: boolean;
  onProbe: () => void;
  onMix: () => void;
  onDrop: () => void;
  disabled: boolean;
  ph: number;
  indicator: boolean;
  acidFormula: string;
  baseFormula: string;
  sampleKind?: string;
};

export function LabBench(p: Props) {
  const [bgFailed, setBgFailed] = useState(false);
  const isAr = (p.lang || 'ar') === 'ar';

  const color = p.indicator
    ? p.mode === 'titrate'
      ? p.ph >= 8.2
        ? '#ec4899'
        : p.ph >= 6.8
          ? '#f472b6'
          : '#7dd3fc'
      : p.ph < 6
        ? '#fb7185'
        : p.ph > 8
          ? '#a78bfa'
          : '#2dd4bf'
    : '#38bdf8';

  function handleKey(e: React.KeyboardEvent, fn: () => void) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn();
    }
  }

  const isMeasuredOnBench = p.probe && (p.mode !== 'neutral' || p.active);

  const vesselAction =
    p.mode === 'measure'
      ? p.onProbe
      : p.mode === 'neutral'
        ? p.active && !p.probe
          ? p.onProbe
          : p.onMix
        : p.onProbe;

  const vesselAriaLabel =
    p.mode === 'neutral'
      ? p.active && !p.probe
        ? isAr
          ? 'إدخال مسبار القياس في كأس الخلط'
          : 'Insert pH probe into mixing beaker'
        : isAr
          ? 'خلط الحمض والقاعدة في الكأس'
          : 'Mix acid and base in the beaker'
      : p.mode === 'measure'
        ? isAr
          ? 'إدخال أو إخراج مسبار القياس داخل الكأس'
          : 'Toggle pH probe in the beaker'
        : isAr
          ? 'إدخال أو إخراج المسبار داخل دورق المعايرة'
          : 'Toggle pH probe in the titration flask';

  const probeAriaLabel = p.probe
    ? isAr
      ? 'إخراج مسبار القياس'
      : 'Remove pH probe'
    : isAr
      ? 'إدخال مسبار القياس'
      : 'Insert pH probe';

  const stopcockAriaLabel = isAr
    ? 'فتح صمام السحاحة وإضافة قطرة واحدة (0.05 مل)'
    : 'Open burette stopcock to add one drop (0.05 mL)';

  const benchAriaLabel = isAr
    ? 'طاولة المختبر التفاعلية'
    : 'Interactive chemistry workbench';

  const promptLine =
    p.mode === 'measure'
      ? isAr
        ? 'انقر على جهاز القياس أو الكأس لإدخال المسبار'
        : 'Click the pH meter or beaker to insert the probe'
      : p.mode === 'neutral'
        ? p.active && !p.probe
          ? isAr
            ? 'تم الخلط — انقر على جهاز القياس أو الكأس لإدخال المسبار'
            : 'Mixed — click the meter or beaker to insert the probe'
          : isAr
            ? 'انقر على الكأس أو زر الخلط لسكب الحمض والقاعدة معاً'
            : 'Click the beaker or Mix button to pour acid and base together'
        : !p.probe
          ? isAr
            ? 'أدخل المسبار أولاً ثم افتح الصمام لإضافة قطرة (0.05 مل)'
            : 'Insert the probe first, then click the stopcock to add a 0.05 mL drop'
          : isAr
            ? 'انقر على صمام السحاحة أو زر «أضف قطرة» لإضافة 0.05 مل'
            : 'Click the stopcock or Add Drop button to dispense 0.05 mL';

  // Burette liquid math (0..50 mL)
  const buretteFraction = Math.max(0, Math.min(1, p.added / 50));
  const buretteLiquidTop = 44 + buretteFraction * 124;
  const buretteLiquidHeight = Math.max(8, 174 - buretteLiquidTop);

  // Vessel fill math
  const fillFraction = Math.max(0.22, Math.min(0.88, p.volume / 110));

  const sampleTitle =
    p.sampleKind === 'water'
      ? 'H₂O'
      : p.sampleKind === 'base'
        ? 'NaOH'
        : p.sampleKind === 'unknown'
          ? '?'
          : 'HCl';

  return (
    <div className="lab-scene">
      {!bgFailed && (
        <img
          src={getLabStageBgUrl()}
          alt=""
          aria-hidden="true"
          className="lab-stage-backdrop"
          onError={() => setBgFailed(true)}
        />
      )}

      <svg
        viewBox="0 0 760 460"
        role="group"
        aria-label={benchAriaLabel}
        className="lab-stage-svg"
      >
        <defs>
          <linearGradient id="glassBody" x1="0" x2="1">
            <stop stopColor="#ffffff" stopOpacity=".72" />
            <stop offset=".28" stopColor="#e0f2fe" stopOpacity=".24" />
            <stop offset=".75" stopColor="#ffffff" stopOpacity=".5" />
            <stop offset="1" stopColor="#7dd3fc" stopOpacity=".58" />
          </linearGradient>
          <linearGradient id="meterBody" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#ffffff" />
            <stop offset=".4" stopColor="#e0f7fa" />
            <stop offset="1" stopColor="#b2ebf2" />
          </linearGradient>
          <linearGradient id="tealAccent" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#2dd4bf" />
            <stop offset="1" stopColor="#0891b2" />
          </linearGradient>
          <linearGradient id="solutionFill" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor={color} stopOpacity=".48" />
            <stop offset="1" stopColor={color} stopOpacity=".88" />
          </linearGradient>
          <linearGradient id="stirPlate" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#ffffff" />
            <stop offset="1" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id="standMetal" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#334155" />
            <stop offset=".45" stopColor="#94a3b8" />
            <stop offset="1" stopColor="#1e293b" />
          </linearGradient>
          {bgFailed && (
            <radialGradient id="fallbackRoom" cx="50%" cy="35%" r="70%">
              <stop stopColor="#ffffff" />
              <stop offset=".6" stopColor="#e8f7fc" />
              <stop offset="1" stopColor="#d4f2ea" />
            </radialGradient>
          )}
        </defs>

        {bgFailed && (
          <g aria-hidden="true">
            <rect width="760" height="460" fill="url(#fallbackRoom)" />
            <path d="M0 300H760V460H0Z" fill="#d8f0f6" />
          </g>
        )}

        {/* Benchtop shadow anchor & subtle bench sheen */}
        <path d="M0 300H760" stroke="#ffffff" strokeWidth="2.5" opacity=".85" />
        <ellipse cx="385" cy="368" rx="190" ry="16" fill="#0f3c5c" opacity=".14" />

        {/* Left Test Tube Rack (consistent prop in all 3 labs, like mockup) */}
        <g opacity=".95" aria-hidden="true">
          <path
            d="M72 246V322Q81 338 90 322V246M102 246V322Q111 338 120 322V246M132 246V322Q141 338 150 322V246"
            fill="url(#glassBody)"
            stroke="#0284c7"
            strokeWidth="2"
          />
          <path d="M74 282V322Q81 333 88 322V282" fill="#06b6d4" opacity=".78" />
          <path d="M104 274V322Q111 333 118 322V274" fill="#a855f7" opacity=".78" />
          <path d="M134 288V322Q141 333 148 322V288" fill="#ec4899" opacity=".78" />
          <rect x="60" y="264" width="102" height="7" rx="3.5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
          <rect x="60" y="332" width="102" height="9" rx="4.5" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />
        </g>

        {/* MODE 1: MEASURING pH */}
        {p.mode === 'measure' && (
          <g>
            {/* Reagent Label Bottle on left-center */}
            <g opacity=".96">
              <path
                d="M198 228V320Q198 334 214 334H250Q266 334 266 320V228Z"
                fill="url(#glassBody)"
                stroke="#0284c7"
                strokeWidth="2"
              />
              <path
                d="M201 278H263V319Q263 331 248 331H216Q201 331 201 319Z"
                fill={p.sampleKind === 'base' ? '#2dd4bf' : p.sampleKind === 'water' ? '#bae6fd' : p.sampleKind === 'unknown' ? '#cbd5e1' : '#38bdf8'}
                opacity=".4"
              />
              <rect x="210" y="210" width="44" height="18" rx="4" fill="#0f766e" />
              <rect x="206" y="246" width="52" height="28" rx="5" fill="#ffffff" stroke="#cbd5e1" />
              <text x="232" y="264" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0f2942">
                {sampleTitle}
              </text>
            </g>

            {/* Sample Beaker */}
            <g
              className={p.disabled ? 'tool-disabled' : 'bench-tool'}
              role="button"
              tabIndex={p.disabled ? -1 : 0}
              aria-disabled={p.disabled}
              aria-label={vesselAriaLabel}
              onClick={() => !p.disabled && vesselAction()}
              onKeyDown={e => !p.disabled && handleKey(e, vesselAction)}
            >
              <rect x="296" y="216" width="180" height="156" fill="transparent" pointerEvents="all" />
              <rect x="308" y="346" width="156" height="16" rx="8" fill="url(#stirPlate)" stroke="#94a3b8" strokeWidth="1.5" />
              <path
                d="M312 224L322 234V334Q322 350 342 350H432Q452 350 452 334V224"
                fill="url(#glassBody)"
                stroke="#0e7490"
                strokeWidth="2.4"
              />
              <path
                d={`M325 ${332 - fillFraction * 86} Q387 ${337 - fillFraction * 86} 449 ${332 - fillFraction * 86} V333Q449 347 430 347H342Q325 347 325 333Z`}
                fill="url(#solutionFill)"
                className={p.active ? 'solution-moving' : ''}
              />
              <ellipse cx="382" cy="224" rx="70" ry="5" fill="none" stroke="#0e7490" opacity=".45" />
              <path d="M332 242V324M338 242V312" stroke="#ffffff" opacity=".82" strokeWidth="3" />
              {[0, 1, 2, 3].map(i => (
                <g key={i}>
                  <path d={`M424 ${254 + i * 20}h20`} stroke="#0f3c5c" opacity=".55" />
                  <text x="418" y={258 + i * 20} textAnchor="end" fill="#0f3c5c" fontSize="9.5" fontWeight="700">
                    {200 - i * 50}
                  </text>
                </g>
              ))}
            </g>
          </g>
        )}

        {/* MODE 2: NEUTRALIZATION */}
        {p.mode === 'neutral' && (
          <g>
            {/* Acid Flask (left) */}
            <g className={p.active ? 'flask-pour-left' : 'flask-idle'}>
              <path
                d="M212 162H228V192L252 244Q258 256 244 260H196Q182 256 188 244L212 192Z"
                fill="url(#glassBody)"
                stroke="#0284c7"
                strokeWidth="2.2"
              />
              <path
                d="M194 236Q220 232 246 236L250 245Q254 254 242 257H198Q186 254 190 245Z"
                fill="#fb7185"
                opacity=".72"
              />
              <rect x="200" y="216" width="40" height="17" rx="4" fill="#ffffff" stroke="#cbd5e1" />
              <text x="220" y="228" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#be123c">
                {p.acidFormula}
              </text>
            </g>

            {/* Base Flask (right-center) */}
            <g className={p.active ? 'flask-pour-right' : 'flask-idle'}>
              <path
                d="M492 162H508V192L532 244Q538 256 524 260H476Q462 256 468 244L492 192Z"
                fill="url(#glassBody)"
                stroke="#0284c7"
                strokeWidth="2.2"
              />
              <path
                d="M474 236Q500 232 526 236L530 245Q534 254 522 257H478Q466 254 470 245Z"
                fill="#38bdf8"
                opacity=".74"
              />
              <rect x="480" y="216" width="40" height="17" rx="4" fill="#ffffff" stroke="#cbd5e1" />
              <text x="500" y="228" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0369a1">
                {p.baseFormula}
              </text>
            </g>

            {/* Pouring Liquid Streams during/after mixing */}
            {p.active && (
              <g aria-hidden="true" className="pour-streams">
                <path d="M276 196Q322 216 346 296" fill="none" stroke="#fb7185" strokeWidth="6" strokeLinecap="round" opacity=".75" />
                <path d="M446 196Q400 216 376 296" fill="none" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" opacity=".75" />
              </g>
            )}

            {/* Central Mixing Beaker on Magnetic Stirrer */}
            <g
              className={p.disabled ? 'tool-disabled' : 'bench-tool'}
              role="button"
              tabIndex={p.disabled ? -1 : 0}
              aria-disabled={p.disabled}
              aria-label={vesselAriaLabel}
              onClick={() => !p.disabled && vesselAction()}
              onKeyDown={e => !p.disabled && handleKey(e, vesselAction)}
            >
              <rect x="285" y="220" width="150" height="150" fill="transparent" pointerEvents="all" />
              <rect x="294" y="346" width="132" height="19" rx="7" fill="url(#stirPlate)" stroke="#94a3b8" strokeWidth="1.5" />
              <circle cx="406" cy="355" r="4" fill="#0d9488" />
              <path
                d="M298 232L308 242V334Q308 348 326 348H394Q412 348 412 334V232"
                fill="url(#glassBody)"
                stroke="#0e7490"
                strokeWidth="2.4"
              />
              <path
                d={`M311 ${332 - fillFraction * 84} Q360 ${336 - fillFraction * 84} 409 ${332 - fillFraction * 84} V333Q409 345 392 345H326Q311 345 311 333Z`}
                fill="url(#solutionFill)"
                className={p.active ? 'solution-moving' : ''}
              />
              <ellipse cx="355" cy="232" rx="57" ry="4.5" fill="none" stroke="#0e7490" opacity=".45" />
              <rect x="348" y="336" width="24" height="6" rx="3" fill="#ffffff" opacity=".88" className={p.active ? 'stir-bar-spin' : ''} />
              {p.active && (
                <g className="mix-rings">
                  <ellipse cx="360" cy="310" rx="36" ry="5" fill="none" stroke="#ffffff" opacity=".82" />
                  <ellipse cx="360" cy="299" rx="24" ry="3.5" fill="none" stroke="#ffffff" opacity=".55" />
                </g>
              )}
            </g>
          </g>
        )}

        {/* MODE 3: TITRATION (Mockup-aligned Burette + Stand + Conical Flask + Stopcock + Single Droplet) */}
        {p.mode === 'titrate' && (
          <g>
            {/* Retort Stand Base & Vertical Rod */}
            <rect x="242" y="352" width="176" height="12" rx="6" fill="#334155" />
            <rect x="272" y="36" width="10" height="320" rx="4" fill="url(#standMetal)" />
            {/* Clamp Arm holding Burette */}
            <rect x="278" y="102" width="102" height="8" rx="4" fill="#64748b" />
            <circle cx="277" cy="106" r="8" fill="#0284c7" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="366" y="96" width="38" height="20" rx="4" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />

            {/* Graduated 50 mL Burette */}
            <rect x="373" y="34" width="24" height="150" rx="4" fill="url(#glassBody)" stroke="#0e7490" strokeWidth="2" />
            <rect
              x="376"
              y={buretteLiquidTop}
              width="18"
              height={buretteLiquidHeight}
              rx="2"
              fill="#38bdf8"
              opacity=".65"
            />
            {[0, 1, 2, 3, 4, 5].map(i => (
              <g key={i}>
                <path d={`M373 ${44 + i * 26}h11`} stroke="#0f2942" strokeWidth="1.2" />
                <text x="368" y={48 + i * 26} textAnchor="end" fill="#0f2942" fontSize="9.5" fontWeight="800">
                  {i * 10}
                </text>
              </g>
            ))}

            {/* Burette Tip */}
            <path d="M385 184V219" stroke="#0e7490" strokeWidth="4.2" strokeLinecap="round" />

            {/* Interactive Stopcock (Triggers ONE 0.05 mL drop per click) */}
            <g
              role="button"
              tabIndex={p.disabled ? -1 : 0}
              aria-disabled={p.disabled}
              aria-label={stopcockAriaLabel}
              className={p.disabled ? 'tool-disabled' : 'bench-tool'}
              data-testid="burette-stopcock"
              onClick={e => {
                e.stopPropagation();
                if (!p.disabled) p.onDrop();
              }}
              onKeyDown={e => {
                if (!p.disabled && (e.key === 'Enter' || e.key === ' ')) {
                  e.stopPropagation();
                  handleKey(e, p.onDrop);
                }
              }}
            >
              <rect x="348" y="172" width="76" height="52" fill="transparent" pointerEvents="all" />
              {p.probe && !p.disabled && (
                <circle cx="385" cy="196" r="17" fill="#14b8a6" opacity=".18" className="mix-rings" />
              )}
              <path d="M366 196H406" stroke={p.probe ? '#0d9488' : '#64748b'} strokeWidth="9" strokeLinecap="round" />
              <circle
                cx="385"
                cy="196"
                r="7.5"
                fill={p.probe ? '#5eead4' : '#cbd5e1'}
                stroke={p.probe ? '#0f766e' : '#475569'}
                strokeWidth="1.8"
              />
              <rect x="411" y="185" width="48" height="20" rx="10" fill="#ffffff" fillOpacity=".94" stroke={p.probe ? '#14b8a6' : '#94a3b8'} strokeWidth="1.2" />
              <text x="435" y="198" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={p.probe ? '#0f766e' : '#475569'}>
                {isAr ? 'الصمام' : 'Valve'}
              </text>
            </g>

            {/* Single Falling Drop (Keyed by dropTick so each click animates cleanly once) */}
            {Boolean(p.dropTick && p.dropTick > 0) && (
              <path
                key={p.dropTick}
                className="falling-drop-single"
                d="M385 220 C388 226 390 230 385 233 C380 230 382 226 385 220Z"
                fill="#0ea5e9"
              />
            )}

            {/* White Magnetic Stir Plate + Conical Erlenmeyer Flask */}
            <g
              className={p.disabled ? 'tool-disabled' : 'bench-tool'}
              role="button"
              tabIndex={p.disabled ? -1 : 0}
              aria-disabled={p.disabled}
              aria-label={vesselAriaLabel}
              onClick={() => !p.disabled && vesselAction()}
              onKeyDown={e => !p.disabled && handleKey(e, vesselAction)}
            >
              <rect x="315" y="232" width="144" height="142" fill="transparent" pointerEvents="all" />
              <rect x="316" y="346" width="138" height="20" rx="8" fill="url(#stirPlate)" stroke="#94a3b8" strokeWidth="1.6" />
              <circle cx="430" cy="356" r="5" fill="#475569" />
              {/* Conical Flask Body */}
              <path
                d="M368 242H402V272L436 330Q442 344 426 346H344Q328 344 334 330L368 272Z"
                fill="url(#glassBody)"
                stroke="#0e7490"
                strokeWidth="2.3"
              />
              {/* Liquid inside Flask */}
              <path
                d={`M${356 - fillFraction * 16} ${334 - fillFraction * 52} Q385 ${337 - fillFraction * 52} ${414 + fillFraction * 16} ${334 - fillFraction * 52} L433 331Q438 343 424 343H346Q332 343 337 331Z`}
                fill="url(#solutionFill)"
                className={p.active ? 'solution-moving' : ''}
              />
              <ellipse cx="385" cy="242" rx="18" ry="3.5" fill="none" stroke="#0e7490" opacity=".55" />
              {/* Stir bar + ripples */}
              <rect x="373" y="335" width="24" height="5" rx="2.5" fill="#ffffff" opacity=".88" className={p.active ? 'stir-bar-spin' : ''} />
              {p.active && (
                <ellipse cx="385" cy="316" rx="30" ry="4" fill="none" stroke="#ffffff" opacity=".75" className="mix-rings" />
              )}
              {[50, 100, 150, 200].map((mlMark, idx) => (
                <g key={mlMark}>
                  <path d={`M382 ${332 - idx * 14}h15`} stroke="#0f3c5c" opacity=".55" />
                  <text x="401" y={335 - idx * 14} fontSize="8.5" fontWeight="700" fill="#0f3c5c">
                    {mlMark}
                  </text>
                </g>
              ))}
            </g>
          </g>
        )}

        {/* Digital pH Meter & Articulated Probe (All 3 Labs, styled like mockup) */}
        <g
          role="button"
          tabIndex={p.disabled ? -1 : 0}
          aria-disabled={p.disabled}
          aria-label={probeAriaLabel}
          className={p.disabled ? 'tool-disabled' : 'bench-tool'}
          onClick={() => !p.disabled && p.onProbe()}
          onKeyDown={e => !p.disabled && handleKey(e, p.onProbe)}
        >
          <rect x="524" y="232" width="142" height="122" rx="18" fill="url(#meterBody)" stroke={!p.probe && !p.disabled ? '#0d9488' : '#0891b2'} strokeWidth={!p.probe && !p.disabled ? '3' : '2.4'} pointerEvents="all" />
          <rect x="536" y="242" width="118" height="22" rx="7" fill="url(#tealAccent)" />
          <text x="595" y="257" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
            {isAr ? 'جهاز pH الرقمي' : 'Digital pH Meter'}
          </text>
          <rect x="538" y="271" width="114" height="44" rx="8" fill="#ecfdf5" stroke="#0d9488" strokeWidth="1.8" />
          <text x="595" y="301" textAnchor="middle" fill="#064e3b" fontSize="24" fontWeight="800" fontFamily="monospace">
            {isMeasuredOnBench ? p.ph.toFixed(2) : '— —'}
          </text>
          <circle cx="556" cy="333" r="9" fill="#0f766e" />
          <circle cx="595" cy="333" r="9" fill="#0891b2" />
          <circle cx="634" cy="333" r="9" fill="#0891b2" />
          <text x="595" y="350" textAnchor="middle" fill="#0f3c5c" fontSize="9.5" fontWeight="700">
            {!p.probe && !p.disabled
              ? isAr
                ? 'انقر لإدخال المسبار'
                : 'Click to insert probe'
              : '25°C • Calibrated'}
          </text>
        </g>

        {/* Probe Cable & Sliding Probe Electrode */}
        <g aria-hidden="true" pointerEvents="none">
          <path
            d={
              p.probe
                ? p.mode === 'titrate'
                  ? 'M595 232 C595 162 424 162 405 274'
                  : p.mode === 'neutral'
                    ? 'M595 232 C595 152 384 152 372 260'
                    : 'M595 232 C595 156 418 156 402 256'
                : 'M595 232 C595 170 538 155 524 195'
            }
            fill="none"
            stroke="#1e293b"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <g
            style={{
              transform: p.probe
                ? p.mode === 'titrate'
                  ? 'translate(-119px, 79px)'
                  : p.mode === 'neutral'
                    ? 'translate(-152px, 65px)'
                    : 'translate(-122px, 61px)'
                : 'none',
              transition: 'transform .42s cubic-bezier(.22,1,.36,1)',
            }}
          >
            <rect x="518" y="188" width="12" height="34" rx="4" fill="#0f766e" />
            <path d="M524 222V258" stroke="#0891b2" strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="524" cy="259" r="3.5" fill="#2dd4bf" />
          </g>
        </g>

        {/* Bottom Prompt Pill */}
        <rect x="130" y="394" width="500" height="34" rx="17" fill="#ffffff" fillOpacity=".92" stroke="#bae6fd" strokeWidth="1.2" />
        <text x="380" y="416" textAnchor="middle" fill="#0f2942" fontSize="13.5" fontWeight="700">
          {promptLine}
        </text>
      </svg>
    </div>
  );
}
