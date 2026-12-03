import React from 'react';
import type { Lang } from './tutorScience';

type Props = {
  mode: 'measure' | 'neutral' | 'titrate';
  lang?: Lang;
  active: boolean;
  volume: number;
  added: number;
  probe: boolean;
  onProbe: () => void;
  onMix: () => void;
  onDrop: () => void;
  disabled: boolean;
  ph: number;
  indicator: boolean;
  acidFormula: string;
  baseFormula: string;
};

export function LabBench(p: Props) {
  const isAr = (p.lang || 'ar') === 'ar';
  const color = p.indicator ? (p.ph < 6 ? '#fb7185' : p.ph > 8 ? '#a78bfa' : '#2dd4bf') : '#38bdf8';

  function key(e: React.KeyboardEvent, fn: () => void) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn();
    }
  }

  const action = p.mode === 'measure' ? p.onProbe : p.mode === 'neutral' ? p.onMix : p.onDrop;

  const benchAriaLabel = isAr
    ? 'طاولة المختبر التفاعلية: اختر الأداة بالنقر أو بلوحة المفاتيح'
    : 'Interactive laboratory bench: select any tool by clicking or using the keyboard';

  const vesselAriaLabel =
    p.mode === 'neutral'
      ? isAr
        ? 'خلط المحلولين بالكأس'
        : 'Mix the two solutions in the beaker'
      : p.mode === 'measure'
        ? isAr
          ? 'وضع مسبار القياس داخل الكأس'
          : 'Place measurement probe into the beaker'
        : isAr
          ? 'إضافة قطرة من صمام السحاحة'
          : 'Add a drop from the burette stopcock';

  const probeAriaLabel = p.probe
    ? isAr
      ? 'إخراج مسبار القياس'
      : 'Remove pH probe'
    : isAr
      ? 'إدخال مسبار القياس'
      : 'Insert pH probe';

  const stopcockAriaLabel = isAr ? 'فتح صمام السحاحة وإضافة قطرة' : 'Open burette stopcock and add a drop';

  const promptLine =
    p.mode === 'measure'
      ? isAr
        ? 'انقر على جهاز القياس أو الكأس لإدخال المسبار'
        : 'Click the pH meter or beaker to insert the probe'
      : p.mode === 'neutral'
        ? isAr
          ? 'انقر على الكأس لخلط المحلولين'
          : 'Click the mixing beaker to combine the solutions'
        : isAr
          ? 'انقر على الصمام الأخضر لإضافة قطرة (0.05 مل)'
          : 'Click the green stopcock to add a drop (0.05 mL)';

  const safetyNote = isAr
    ? 'محاليل قوية • سوائل عديمة اللون دون كاشف • لا ينتج غاز في التعادل'
    : 'Strong electrolytes • Colorless without indicator • No gas evolved in neutralization';

  return (
    <div className="lab-scene">
      <svg viewBox="0 0 760 460" role="group" aria-label={benchAriaLabel}>
        <defs>
          <linearGradient id="glass" x1="0" x2="1">
            <stop stopColor="#ffffff" stopOpacity=".65" />
            <stop offset=".3" stopColor="#bae6fd" stopOpacity=".18" />
            <stop offset=".8" stopColor="#ffffff" stopOpacity=".42" />
            <stop offset="1" stopColor="#7dd3fc" stopOpacity=".55" />
          </linearGradient>
          <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#e2eff8" />
            <stop offset=".25" stopColor="#94b6ce" />
            <stop offset="1" stopColor="#355876" />
          </linearGradient>
          <linearGradient id="benchTop" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#dff3f8" />
            <stop offset=".22" stopColor="#b5dce8" />
            <stop offset="1" stopColor="#6a95b3" />
          </linearGradient>
          <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor={color} stopOpacity=".38" />
            <stop offset="1" stopColor={color} stopOpacity=".85" />
          </linearGradient>
          <radialGradient id="room" cx="50%" cy="35%" r="70%">
            <stop stopColor="#ffffff" />
            <stop offset=".6" stopColor="#e8f7fc" />
            <stop offset="1" stopColor="#d4f2ea" />
          </radialGradient>
        </defs>

        <rect width="760" height="460" rx="20" fill="url(#room)" />
        <path d="M0 112H760M0 224H760M190 0V320M570 0V320" stroke="#7dd3fc" opacity=".25" />
        <path d="M0 350L80 302H690L760 350V460H0Z" fill="url(#benchTop)" />
        <path d="M0 350H760" stroke="#ffffff" strokeWidth="2" opacity=".8" />
        <ellipse cx="390" cy="362" rx="130" ry="17" fill="#0f3c5c" opacity=".16" />

        {/* Reagent Bottles */}
        <g opacity=".95">
          <path d="M65 172V282Q65 297 95 297H125Q146 297 146 282V172Z" fill="url(#glass)" stroke="#3898c8" strokeWidth="2" />
          <path d="M68 244H143V280Q143 293 121 293H95Q68 293 68 280Z" fill="#38bdf8" opacity=".32" />
          <rect x="70" y="152" width="71" height="20" rx="4" fill="#1e496b" />
          <rect x="73" y="207" width="64" height="28" rx="4" fill="#ffffff" stroke="#cbd5e1" />
          <text x="105" y="226" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f2942">{p.acidFormula}</text>

          <path d="M169 183V281Q169 296 193 296H219Q240 296 240 281V183Z" fill="url(#glass)" stroke="#3898c8" strokeWidth="2" />
          <path d="M172 248H237V280Q237 292 216 292H194Q172 292 172 280Z" fill="#2dd4bf" opacity=".3" />
          <rect x="173" y="165" width="63" height="18" rx="4" fill="#1e496b" />
          <rect x="175" y="220" width="59" height="27" rx="4" fill="#ffffff" stroke="#cbd5e1" />
          <text x="204" y="238" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f2942">{p.baseFormula}</text>
        </g>

        {/* Test Tubes Rack */}
        <g>
          <path
            d="M633 213V280Q642 298 651 280V213M660 213V280Q669 298 678 280V213M687 213V280Q696 298 705 280V213"
            fill="url(#glass)"
            stroke="#3898c8"
            strokeWidth="2"
          />
          <path d="M635 251V280Q642 293 649 280V251" fill="#a78bfa" opacity=".75" />
          <path d="M662 240V280Q669 293 676 280V240" fill="#2dd4bf" opacity=".75" />
          <path d="M689 258V280Q696 293 703 280V258" fill="#fb7185" opacity=".75" />
          <path d="M620 230H718M620 293H718" stroke="#355876" strokeWidth="7" strokeLinecap="round" />
        </g>

        {/* Main Beaker */}
        <g
          className={p.disabled ? 'tool-disabled' : 'bench-tool'}
          role="button"
          tabIndex={p.disabled ? -1 : 0}
          aria-disabled={p.disabled}
          aria-label={vesselAriaLabel}
          onClick={() => !p.disabled && action()}
          onKeyDown={e => !p.disabled && key(e, action)}
        >
          <rect x="286" y="216" width="200" height="156" fill="transparent" />
          <path d="M298 229L310 240V340Q310 358 333 358H440Q462 358 462 340V229" fill="url(#glass)" stroke="#0e7490" strokeWidth="2.4" />
          <path
            d={`M313 ${328 - Math.min(p.volume / 2, 68)} Q388 ${335 - Math.min(p.volume / 2, 68)} 459 ${328 - Math.min(p.volume / 2, 68)} V339Q459 355 438 355H333Q313 355 313 339Z`}
            fill="url(#water)"
            className={p.active ? 'solution-moving' : ''}
          />
          <ellipse cx="386" cy="230" rx="76" ry="5" fill="none" stroke="#0e7490" opacity=".45" />
          <path d="M321 247V326M327 247V313" stroke="#ffffff" opacity=".8" strokeWidth="3" />
          {[0, 1, 2, 3].map(i => (
            <g key={i}>
              <path d={`M431 ${265 + i * 21}h22`} stroke="#0f3c5c" opacity=".55" />
              <text x="422" y={269 + i * 21} textAnchor="end" fill="#0f3c5c" fontSize="9" fontWeight="700">
                {200 - i * 50}
              </text>
            </g>
          ))}
          {p.active && (
            <g className="mix-rings">
              <ellipse cx="383" cy="334" rx="40" ry="5" fill="none" stroke="#ffffff" opacity=".8" />
              <ellipse cx="385" cy="325" rx="29" ry="4" fill="none" stroke="#ffffff" opacity=".5" />
            </g>
          )}
        </g>

        {/* Burette for Titration */}
        {p.mode === 'titrate' && (
          <g>
            <path d="M535 66V325M510 328H567" stroke="#355876" strokeWidth="10" strokeLinecap="round" />
            <path d="M395 70H535" stroke="#4b728f" strokeWidth="7" />
            <rect x="381" y="38" width="25" height="148" rx="4" fill="url(#glass)" stroke="#0e7490" strokeWidth="2" />
            <rect
              x="385"
              y={48 + Math.min(p.added / 50, 1) * 110}
              width="17"
              height={Math.max(10, 128 - Math.min(p.added / 50, 1) * 110)}
              fill="#38bdf8"
              opacity=".55"
            />
            {[0, 1, 2, 3, 4, 5].map(i => (
              <g key={i}>
                <path d={`M381 ${48 + i * 24}h10`} stroke="#0f3c5c" />
                <text x="374" y={52 + i * 24} textAnchor="end" fill="#0f3c5c" fontSize="9" fontWeight="700">
                  {i * 10}
                </text>
              </g>
            ))}
            <path d="M394 186V216" stroke="#0e7490" strokeWidth="4" />
            <g
              role="button"
              tabIndex={p.disabled ? -1 : 0}
              aria-disabled={p.disabled}
              aria-label={stopcockAriaLabel}
              className="bench-tool"
              onClick={() => !p.disabled && p.onDrop()}
              onKeyDown={e => !p.disabled && key(e, p.onDrop)}
            >
              <rect x="364" y="174" width="60" height="43" fill="transparent" />
              <path d="M378 193H412" stroke="#0d9488" strokeWidth="8" strokeLinecap="round" />
              <circle cx="394" cy="193" r="6" fill="#5eead4" stroke="#0f766e" strokeWidth="1.5" />
            </g>
            {p.active && <circle className="falling-drop" cx="394" cy="220" r="4.5" fill="#0284c7" />}
          </g>
        )}

        {/* pH Meter & Probe */}
        <g
          role="button"
          tabIndex={p.disabled ? -1 : 0}
          aria-disabled={p.disabled}
          aria-label={probeAriaLabel}
          className="bench-tool"
          onClick={() => !p.disabled && p.onProbe()}
          onKeyDown={e => !p.disabled && key(e, p.onProbe)}
        >
          <rect x="491" y="237" width="112" height="88" rx="12" fill="url(#metal)" stroke="#244a66" strokeWidth="2" />
          <rect x="505" y="250" width="84" height="39" rx="5" fill="#ecfdf5" stroke="#0d9488" strokeWidth="1.5" />
          <text x="547" y="277" textAnchor="middle" fill="#0f3d35" fontSize="21" fontWeight="700" fontFamily="monospace">
            {p.probe && p.active ? p.ph.toFixed(2) : '— —'}
          </text>
          <text x="547" y="310" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
            pH • 25°C
          </text>
        </g>

        <g aria-hidden="true" pointerEvents="none">
          <path
            d={p.probe ? 'M549 237C549 172 357 168 354 285' : 'M549 237C549 170 490 139 481 181'}
            fill="none"
            stroke="#0f2942"
            strokeWidth="6"
          />
          <g style={{ transform: p.probe ? 'translate(-125px,108px)' : 'none', transition: 'transform .4s' }}>
            <path d="M480 177V236" stroke="#0d9488" strokeWidth="6" />
            <path d="M480 180V212" stroke="#1e293b" strokeWidth="12" />
          </g>
        </g>

        <text x="380" y="408" textAnchor="middle" fill="#0f2942" fontSize="13.5" fontWeight="700">
          {promptLine}
        </text>
        <text x="380" y="436" textAnchor="middle" fill="#1e496b" fontSize="10.5" fontWeight="600">
          {safetyNote}
        </text>
      </svg>
    </div>
  );
}
