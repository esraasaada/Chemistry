import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Gamepad2,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import {
  LESSON_BOOKS,
  LESSON_PATHWAYS,
  getLessonCoverUrl,
  loadCompletedPathwaySteps,
  loadSavedLessonPages,
  saveLessonPage,
  type LessonActionTarget,
  type LessonBookSpec,
  type LessonDiagramId,
} from './lessonsData';
import type { Lang } from './tutorScience';
import './lessons.css';

const CHECK_PERMUTATIONS: number[][] = [
  [1, 0, 2],
  [2, 0, 1],
  [0, 2, 1],
  [1, 2, 0],
  [2, 1, 0],
  [0, 1, 2],
  [1, 0, 2],
  [2, 0, 1],
];

function LessonDiagramSvg({ diagramId, forCover = false }: { diagramId: LessonDiagramId; forCover?: boolean }) {
  const [activePh, setActivePh] = useState(3);
  const [selectedBalance, setSelectedBalance] = useState<'acid' | 'neutral' | 'base'>('neutral');

  switch (diagramId) {
    case 'everyday-scale':
      return (
        <svg viewBox="0 0 600 320" role="img" aria-label="مقارنة أمثلة الحمض والمتعادل والقاعدة بالرقم الهيدروجيني">
          <defs>
            <linearGradient id="lb-bg1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8fcff" />
              <stop offset="100%" stopColor="#eef9ff" />
            </linearGradient>
          </defs>
          <rect width="600" height="320" rx="16" fill="url(#lb-bg1)" />
          <text x="300" y="34" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f2942">
            تصنيف أمثلة حياتية عند درجة 25°م
          </text>

          {/* Lemon */}
          <rect x="26" y="56" width="166" height="230" rx="16" fill="#fff7ed" stroke="#fdba74" strokeWidth="2" />
          <circle cx="109" cy="120" r="36" fill="#fde047" stroke="#eab308" strokeWidth="3" />
          <circle cx="109" cy="120" r="24" fill="#fef08a" />
          <text x="109" y="185" textAnchor="middle" fontSize="16" fontWeight="800" fill="#9a3412">عصير الليمون</text>
          <text x="109" y="210" textAnchor="middle" fontSize="14" fontWeight="800" fill="#c2410c">pH ≈ 2.4 (حمضي)</text>
          <text x="109" y="242" textAnchor="middle" fontSize="13" fontWeight="700" fill="#7c2d12">يزيد [H₃O⁺]</text>

          {/* Pure water */}
          <rect x="217" y="56" width="166" height="230" rx="16" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="2" />
          <path d="M270 96 L330 96 L324 156 Q322 166 312 166 L288 166 Q278 166 276 156 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
          <text x="300" y="185" textAnchor="middle" fontSize="16" fontWeight="800" fill="#065f46">الماء النقي</text>
          <text x="300" y="210" textAnchor="middle" fontSize="14" fontWeight="800" fill="#047857">pH = 7.0 (متعادل)</text>
          <text x="300" y="242" textAnchor="middle" fontSize="13" fontWeight="700" fill="#064e3b">[H₃O⁺] = [OH⁻]</text>

          {/* Soap */}
          <rect x="408" y="56" width="166" height="230" rx="16" fill="#eff6ff" stroke="#93c5fd" strokeWidth="2" />
          <rect x="450" y="96" width="82" height="50" rx="14" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" />
          <text x="491" y="185" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1e3a8a">محلول الصابون</text>
          <text x="491" y="210" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d4ed8">pH ≈ 9.8 (قاعدي)</text>
          <text x="491" y="242" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e40af">يزيد [OH⁻]</text>
        </svg>
      );

    case 'bronsted-transfer':
      return (
        <svg
          viewBox={forCover ? '0 0 480 640' : '0 0 600 340'}
          role="img"
          aria-label="نموذج انتقال البروتون H+ من حمض HCl إلى جزيء الماء H2O"
        >
          <defs>
            <linearGradient id="lb-bg-bl" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f5faff" />
              <stop offset="100%" stopColor="#e2f2fe" />
            </linearGradient>
            <radialGradient id="lb-cl" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#5eead4" />
              <stop offset="70%" stopColor="#0d9488" />
              <stop offset="100%" stopColor="#0f766e" />
            </radialGradient>
            <radialGradient id="lb-o" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="70%" stopColor="#e11d48" />
              <stop offset="100%" stopColor="#9f1239" />
            </radialGradient>
            <radialGradient id="lb-hplus" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="65%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </radialGradient>
            <marker id="lb-arrow-bl" markerWidth="10" markerHeight="10" refX="7" refY="5" orient="auto">
              <path d="M0,1 L9,5 L0,9 Z" fill="#d97706" />
            </marker>
          </defs>
          {forCover ? (
            <>
              <rect width="480" height="640" fill="url(#lb-bg-bl)" />
              <circle cx="240" cy="240" r="165" fill="#ffffff" fillOpacity="0.65" />
              <circle cx="135" cy="195" r="54" fill="url(#lb-cl)" />
              <text x="135" y="203" textAnchor="middle" fontSize="24" fontWeight="800" fill="#ffffff">Cl⁻</text>
              <circle cx="215" cy="195" r="28" fill="url(#lb-hplus)" stroke="#92400e" strokeWidth="2.5" />
              <text x="215" y="203" textAnchor="middle" fontSize="18" fontWeight="800" fill="#451a03">H⁺</text>

              <path d="M 245 190 Q 300 138 338 225" fill="none" stroke="#d97706" strokeWidth="5" strokeDasharray="9 6" markerEnd="url(#lb-arrow-bl)" />

              <circle cx="345" cy="305" r="46" fill="url(#lb-o)" />
              <text x="345" y="313" textAnchor="middle" fontSize="22" fontWeight="800" fill="#ffffff">O</text>
              <circle cx="305" cy="355" r="20" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
              <circle cx="385" cy="355" r="20" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />

              <rect x="52" y="455" width="376" height="84" rx="18" fill="#ffffff" stroke="#bae6fd" strokeWidth="2" />
              <text x="240" y="490" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f2942">
                HCl + H₂O ⇌ Cl⁻ + H₃O⁺
              </text>
              <text x="240" y="518" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0369a1">
                الحمض يمنح بروتون H⁺ والقاعدة تستقبله
              </text>
            </>
          ) : (
            <>
              <rect width="600" height="340" rx="16" fill="url(#lb-bg-bl)" />
              <rect x="20" y="20" width="260" height="236" rx="16" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.5" />
              <rect x="320" y="20" width="260" height="236" rx="16" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.5" />
              <text x="150" y="46" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#0c4a6e">قبل الانتقال (مانح + مستقبل)</text>
              <text x="450" y="46" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#0c4a6e">بعد الانتقال (النواتج)</text>

              <circle cx="92" cy="130" r="32" fill="url(#lb-cl)" />
              <text x="92" y="136" textAnchor="middle" fontSize="16" fontWeight="800" fill="#fff">Cl</text>
              <circle cx="140" cy="130" r="19" fill="url(#lb-hplus)" stroke="#92400e" strokeWidth="2" />
              <text x="140" y="136" textAnchor="middle" fontSize="12" fontWeight="800" fill="#451a03">H⁺</text>
              <text x="112" y="182" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f2942">HCl (حمض)</text>

              <circle cx="222" cy="175" r="25" fill="url(#lb-o)" />
              <text x="222" y="181" textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">O</text>
              <circle cx="198" cy="202" r="12" fill="#bae6fd" />
              <circle cx="246" cy="202" r="12" fill="#bae6fd" />
              <text x="222" y="236" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f2942">H₂O (قاعدة)</text>

              <path d="M 156 112 Q 295 58 435 138" fill="none" stroke="#d97706" strokeWidth="4" strokeDasharray="7 5" markerEnd="url(#lb-arrow-bl)" />
              <rect x="242" y="64" width="116" height="28" rx="8" fill="#fef3c7" stroke="#f59e0b" />
              <text x="300" y="83" textAnchor="middle" fontSize="13" fontWeight="800" fill="#92400e">انتقال H⁺</text>

              <circle cx="378" cy="130" r="32" fill="url(#lb-cl)" />
              <text x="378" y="136" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">Cl⁻</text>
              <text x="378" y="182" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f2942">قاعدة مرافقة</text>

              <circle cx="496" cy="172" r="26" fill="url(#lb-o)" />
              <text x="496" y="178" textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">O</text>
              <circle cx="465" cy="146" r="15" fill="url(#lb-hplus)" stroke="#92400e" strokeWidth="1.5" />
              <circle cx="472" cy="202" r="12" fill="#bae6fd" />
              <circle cx="520" cy="202" r="12" fill="#bae6fd" />
              <text x="496" y="236" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#0f2942">H₃O⁺ (حمض مرافق)</text>

              <rect x="20" y="272" width="560" height="48" rx="12" fill="#ffffff" stroke="#bae6fd" />
              <text x="300" y="301" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#0c4a6e">
                HCl + H₂O ⇌ Cl⁻ + H₃O⁺ · الحمض مانح بروتون والقاعدة مستقبلة له
              </text>
            </>
          )}
        </svg>
      );

    case 'ph-meter-scale': {
      const steps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
      const colors = [
        '#dc2626', '#ea580c', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e',
        '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#7c3aed', '#6d28d9',
      ];
      return (
        <div>
          <svg viewBox="0 0 600 220" role="img" aria-label="شريط الرقم الهيدروجيني التفاعلي من 0 إلى 14">
            <rect width="600" height="220" rx="14" fill="#f8fcff" />
            <text x="300" y="30" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f2942">
              انقر على أي رقم على مقياس pH لمقارنة التركيز [H₃O⁺]
            </text>
            {steps.map(v => {
              const x = 22 + v * 37.5;
              const isSelected = activePh === v;
              return (
                <g key={v} style={{ cursor: 'pointer' }} onClick={() => setActivePh(v)}>
                  <rect
                    x={x}
                    y={isSelected ? 52 : 62}
                    width="34"
                    height={isSelected ? 74 : 60}
                    rx="7"
                    fill={colors[v]}
                    stroke={isSelected ? '#0f2942' : 'none'}
                    strokeWidth="2.5"
                  />
                  <text x={x + 17} y="97" textAnchor="middle" fontSize="14" fontWeight="800" fill="#ffffff">
                    {v}
                  </text>
                </g>
              );
            })}
            <text x="65" y="148" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#dc2626">حمضي قوي</text>
            <text x="300" y="148" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#047857">متعادل (7)</text>
            <text x="535" y="148" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#4f46e5">قاعدي قوي</text>
            <rect x="22" y="164" width="556" height="42" rx="10" fill="#e0f2fe" stroke="#bae6fd" />
            <text x="300" y="190" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0c4a6e">
              pH = {activePh} ⇐ [H₃O⁺] = 10⁻{activePh} مول/لتر · النوع:{' '}
              {activePh < 7 ? 'حمضي' : activePh > 7 ? 'قاعدي' : 'متعادل'}
            </text>
          </svg>
        </div>
      );
    }

    case 'strong-weak-ions':
      return (
        <svg
          viewBox={forCover ? '0 0 480 640' : '0 0 600 330'}
          role="img"
          aria-label="مقارنة التأين بين الحمض القوي HCl والحمض الضعيف CH3COOH"
        >
          <defs>
            <linearGradient id="lb-bg-sw" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8fcff" />
              <stop offset="100%" stopColor="#e6f5fe" />
            </linearGradient>
          </defs>
          {forCover ? (
            <>
              <rect width="480" height="640" fill="url(#lb-bg-sw)" />
              {/* Left Beaker: Weak */}
              <rect x="34" y="160" width="185" height="270" rx="22" fill="#ffffff" stroke="#0284c7" strokeWidth="3" />
              <rect x="42" y="220" width="169" height="202" rx="16" fill="#fef3c7" fillOpacity="0.6" />
              <circle cx="90" cy="270" r="14" fill="#f59e0b" />
              <circle cx="115" cy="270" r="10" fill="#bae6fd" />
              <circle cx="145" cy="330" r="14" fill="#f59e0b" />
              <circle cx="170" cy="330" r="10" fill="#bae6fd" />
              <circle cx="88" cy="378" r="13" fill="#e11d48" />
              <circle cx="152" cy="382" r="13" fill="#0d9488" />
              <text x="126" y="458" textAnchor="middle" fontSize="15" fontWeight="800" fill="#92400e">حمض ضعيف</text>

              {/* Right Beaker: Strong */}
              <rect x="261" y="160" width="185" height="270" rx="22" fill="#ffffff" stroke="#0284c7" strokeWidth="3" />
              <rect x="269" y="220" width="169" height="202" rx="16" fill="#bae6fd" fillOpacity="0.5" />
              <circle cx="305" cy="260" r="14" fill="#e11d48" />
              <circle cx="395" cy="275" r="14" fill="#0d9488" />
              <circle cx="322" cy="328" r="14" fill="#e11d48" />
              <circle cx="396" cy="340" r="14" fill="#0d9488" />
              <circle cx="310" cy="388" r="14" fill="#e11d48" />
              <circle cx="390" cy="390" r="14" fill="#0d9488" />
              <text x="353" y="458" textAnchor="middle" fontSize="15" fontWeight="800" fill="#065f46">حمض قوي</text>

              <rect x="44" y="492" width="392" height="72" rx="16" fill="#ffffff" stroke="#bae6fd" strokeWidth="2" />
              <text x="240" y="523" textAnchor="middle" fontSize="15.5" fontWeight="800" fill="#0f2942">
                تأيّن كلي (→) مقابل تأيّن جزئي (⇌)
              </text>
              <text x="240" y="547" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0369a1">
                القوة تعني نسبة التفكك لا التركيز
              </text>
            </>
          ) : (
            <>
              <rect width="600" height="330" rx="16" fill="url(#lb-bg-sw)" />
              <rect x="24" y="24" width="260" height="252" rx="18" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
              <text x="154" y="52" textAnchor="middle" fontSize="15" fontWeight="800" fill="#065f46">
                حمض قوي: HCl → H₃O⁺ + Cl⁻
              </text>
              <rect x="42" y="72" width="224" height="156" rx="14" fill="#e0f2fe" />
              {[
                [84, 112, true],
                [140, 124, false],
                [202, 108, true],
                [95, 174, false],
                [160, 186, true],
                [222, 172, false],
              ].map(([x, y, pos], idx) => (
                <g key={idx}>
                  <circle cx={Number(x)} cy={Number(y)} r="16" fill={pos ? '#e11d48' : '#0d9488'} />
                  <text x={Number(x)} y={Number(y) + 5} textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
                    {pos ? 'H₃O⁺' : 'Cl⁻'}
                  </text>
                </g>
              ))}
              <text x="154" y="254" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0c4a6e">
                تأيّن كامل تقريباً إلى أيونات حرة
              </text>

              <rect x="316" y="24" width="260" height="252" rx="18" fill="#ffffff" stroke="#d97706" strokeWidth="2" />
              <text x="446" y="52" textAnchor="middle" fontSize="15" fontWeight="800" fill="#92400e">
                حمض ضعيف: CH₃COOH ⇌ أيونات
              </text>
              <rect x="334" y="72" width="224" height="156" rx="14" fill="#fef3c7" />
              {[
                [392, 114],
                [488, 120],
                [402, 186],
              ].map(([x, y], idx) => (
                <g key={idx}>
                  <rect x={Number(x) - 24} y={Number(y) - 14} width="48" height="28" rx="14" fill="#f59e0b" />
                  <text x={Number(x)} y={Number(y) + 4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#451a03">
                    HA
                  </text>
                </g>
              ))}
              <circle cx="496" cy="184" r="15" fill="#e11d48" />
              <text x="496" y="188" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#fff">H₃O⁺</text>
              <circle cx="530" cy="184" r="15" fill="#0d9488" />
              <text x="530" y="188" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#fff">A⁻</text>
              <text x="446" y="254" textAnchor="middle" fontSize="13" fontWeight="800" fill="#78350f">
                معظم الجزيئات HA تبقى غير متفككة
              </text>
              <text x="300" y="308" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#0f2942">
                كلا المحلولين قد يمتلكان نفس التركيز، لكن القوة تحدد عدد الأيونات.
              </text>
            </>
          )}
        </svg>
      );

    case 'indicators-spectrum':
      return (
        <svg viewBox="0 0 600 260" role="img" aria-label="نطاقات تغير ألوان تباع الشمس والفينولفثالين والكاشف العام">
          <rect width="600" height="260" rx="16" fill="#f8fcff" />
          <text x="300" y="30" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f2942">
            تحوّل ألوان الكواشف الشائعة عبر مقياس pH (0 — 14)
          </text>

          {/* Litmus */}
          <text x="30" y="72" fontSize="13.5" fontWeight="800" fill="#0f2942">تباع الشمس:</text>
          <rect x="140" y="54" width="160" height="28" rx="8" fill="#ef4444" />
          <rect x="300" y="54" width="100" height="28" fill="#a855f7" />
          <rect x="400" y="54" width="170" height="28" rx="8" fill="#2563eb" />
          <text x="220" y="73" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">أحمر (&lt; 4.5)</text>
          <text x="485" y="73" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">أزرق (&gt; 8.3)</text>

          {/* Phenolphthalein */}
          <text x="30" y="128" fontSize="13.5" fontWeight="800" fill="#0f2942">الفينولفثالين:</text>
          <rect x="140" y="110" width="260" height="28" rx="8" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="400" y="110" width="170" height="28" rx="8" fill="#ec4899" />
          <text x="270" y="129" textAnchor="middle" fontSize="12" fontWeight="800" fill="#334155">عديم اللون (حتى 8.2)</text>
          <text x="485" y="129" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">وردي (8.2 – 10)</text>

          {/* Universal */}
          <defs>
            <linearGradient id="lb-univ" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="25%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#10b981" />
              <stop offset="75%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#6d28d9" />
            </linearGradient>
          </defs>
          <text x="30" y="184" fontSize="13.5" fontWeight="800" fill="#0f2942">الكاشف العام:</text>
          <rect x="140" y="166" width="430" height="28" rx="8" fill="url(#lb-univ)" />
          <text x="160" y="218" fontSize="12.5" fontWeight="800" fill="#dc2626">pH = 0</text>
          <text x="355" y="218" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#059669">pH = 7</text>
          <text x="550" y="218" textAnchor="end" fontSize="12.5" fontWeight="800" fill="#6d28d9">pH = 14</text>
        </svg>
      );

    case 'neutralization-balance':
      return (
        <div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            {[
              { id: 'acid' as const, label: 'زيادة حمض: n(H⁺) > n(OH⁻)' },
              { id: 'neutral' as const, label: 'تعادل تام: n(H⁺) = n(OH⁻)' },
              { id: 'base' as const, label: 'زيادة قاعدة: n(OH⁻) > n(H⁺)' },
            ].map(item => (
              <button
                key={item.id}
                type="button"
                className={selectedBalance === item.id ? 'active' : ''}
                onClick={() => setSelectedBalance(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <svg viewBox="0 0 600 200" role="img" aria-label="تمثيل المولات المتبقية في تفاعل التعادل">
            <rect width="600" height="200" rx="14" fill="#f8fcff" />
            <rect x="24" y="22" width="552" height="58" rx="12" fill="#ffffff" stroke="#bae6fd" />
            <text x="300" y="47" textAnchor="middle" fontSize="15.5" fontWeight="800" fill="#0c4a6e">
              HCl + NaOH → NaCl + H₂O (الأيونات المتفاعلة: H₃O⁺ + OH⁻ → 2H₂O)
            </text>
            <text x="300" y="69" textAnchor="middle" fontSize="13" fontWeight="700" fill="#475569">
              الحالة المختارة:{' '}
              {selectedBalance === 'acid'
                ? 'تتبقى أيونات H₃O⁺ غير متفاعلة ⇐ المزيج حمضي (pH < 7)'
                : selectedBalance === 'neutral'
                  ? 'تتساوى المولات فتنتج جزيئات ماء وملح متعادل ⇐ (pH = 7.0 عند 25°م)'
                  : 'تتبقى أيونات OH⁻ غير متفاعلة ⇐ المزيج قاعدي (pH > 7)'}
            </text>
            <rect
              x="24"
              y="98"
              width="552"
              height="78"
              rx="14"
              fill={selectedBalance === 'acid' ? '#fff7ed' : selectedBalance === 'neutral' ? '#ecfdf5' : '#eff6ff'}
              stroke={selectedBalance === 'acid' ? '#fdba74' : selectedBalance === 'neutral' ? '#6ee7b7' : '#93c5fd'}
              strokeWidth="2"
            />
            <text x="300" y="132" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f2942">
              {selectedBalance === 'acid'
                ? 'pH < 7 · وسط حمضي بسبب فائض الحمض'
                : selectedBalance === 'neutral'
                  ? 'pH = 7.0 · تعادل تام (ملح NaCl + ماء H₂O)'
                  : 'pH > 7 · وسط قاعدي بسبب فائض القاعدة'}
            </text>
            <text x="300" y="158" textAnchor="middle" fontSize="13" fontWeight="700" fill="#475569">
              {selectedBalance === 'acid'
                ? 'مثال: 30 مل HCl + 20 مل NaOH بالتركيز نفسه'
                : selectedBalance === 'neutral'
                  ? 'مثال: 25 مل HCl + 25 مل NaOH بالتركيز نفسه'
                  : 'مثال: 20 مل HCl + 30 مل NaOH بالتركيز نفسه'}
            </text>
          </svg>
        </div>
      );

    case 'titration-curve':
      return (
        <svg viewBox="0 0 600 320" role="img" aria-label="السحاحة والدورق إلى جانب منحنى المعايرة وتسميات المحاور ونقطة التكافؤ">
          <rect width="600" height="320" rx="16" fill="#f8fcff" />
          {/* Left: Burette + Flask */}
          <rect x="20" y="20" width="160" height="280" rx="14" fill="#ffffff" stroke="#bae6fd" />
          <line x1="56" y1="42" x2="56" y2="275" stroke="#64748b" strokeWidth="5" />
          <line x1="36" y1="275" x2="146" y2="275" stroke="#64748b" strokeWidth="6" />
          <rect x="96" y="42" width="18" height="125" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <line x1="56" y1="95" x2="96" y2="95" stroke="#475569" strokeWidth="4" />
          <circle cx="105" cy="172" r="7" fill="#0d9488" />
          <path d="M98 192 L112 192 L134 265 L76 265 Z" fill="#fce7f3" stroke="#0284c7" strokeWidth="2" />
          <text x="100" y="290" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0c4a6e">
            سحاحة + دورق
          </text>

          {/* Right: Titration Curve with clear Arabic UI labels */}
          <rect x="196" y="20" width="384" height="280" rx="14" fill="#ffffff" stroke="#bae6fd" />
          <text x="388" y="44" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f2942">
            منحنى معايرة HCl (25 مل، 0.1 M) بـ NaOH (0.1 M)
          </text>
          {/* Axes */}
          <line x1="252" y1="62" x2="252" y2="254" stroke="#334155" strokeWidth="2" />
          <line x1="252" y1="254" x2="548" y2="254" stroke="#334155" strokeWidth="2" />
          {/* Grid ticks */}
          <text x="244" y="70" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#475569">14</text>
          <text x="244" y="162" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#059669">7</text>
          <text x="244" y="256" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#475569">0</text>
          <text x="252" y="272" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">0</text>
          <text x="400" y="272" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#059669">25 مل</text>
          <text x="540" y="272" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">50 مل</text>
          <text x="398" y="290" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0c4a6e">
            حجم القاعدة المضاف (مل)
          </text>
          <text x="220" y="160" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0c4a6e" transform="rotate(-90 220 160)">
            pH
          </text>

          {/* Curve S-shape */}
          <path
            d="M 254 240 C 330 238, 385 232, 396 196 C 400 160, 402 124, 408 92 C 420 76, 480 73, 540 72"
            fill="none"
            stroke="#0d9488"
            strokeWidth="4"
          />
          <line x1="252" y1="158" x2="400" y2="158" stroke="#10b981" strokeDasharray="5 4" strokeWidth="1.5" />
          <line x1="400" y1="158" x2="400" y2="254" stroke="#10b981" strokeDasharray="5 4" strokeWidth="1.5" />
          <circle cx="400" cy="158" r="6" fill="#059669" stroke="#ffffff" strokeWidth="2" />
          <rect x="415" y="136" width="142" height="40" rx="8" fill="#ecfdf5" stroke="#6ee7b7" />
          <text x="486" y="153" textAnchor="middle" fontSize="12" fontWeight="800" fill="#065f46">نقطة التكافؤ</text>
          <text x="486" y="169" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#047857">(25 مل ، pH = 7.0)</text>
        </svg>
      );

    case 'uae-environment':
      return (
        <svg viewBox="0 0 600 270" role="img" aria-label="نطاقات الرقم الهيدروجيني في مياه الشرب ومياه البحر والتربة في الإمارات">
          <rect width="600" height="270" rx="16" fill="#f8fcff" />
          <text x="300" y="30" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f2942">
            قياسات الرقم الهيدروجيني في التطبيقات البيئية في دولة الإمارات
          </text>
          {[
            { y: 58, label: 'مياه الشرب الآمنة (تحلية)', range: 'pH 6.5 – 8.5', fill: '#0ea5e9', width: 220, x: 250 },
            { y: 108, label: 'مياه الخليج العربي الساحلية', range: 'pH 8.0 – 8.3', fill: '#0d9488', width: 120, x: 350 },
            { y: 158, label: 'التربة الزراعية الصحراوية', range: 'pH 7.2 – 8.3', fill: '#d97706', width: 150, x: 315 },
            { y: 208, label: 'الأمطار الحمضية (إنذار بيئي)', range: 'pH < 5.0', fill: '#dc2626', width: 155, x: 145 },
          ].map(row => (
            <g key={row.label}>
              <rect x="24" y={row.y} width="552" height="38" rx="10" fill="#ffffff" stroke="#bae6fd" />
              <text x="562" y={row.y + 24} textAnchor="end" fontSize="13.5" fontWeight="800" fill="#0f2942">
                {row.label}
              </text>
              <rect x={row.x} y={row.y + 8} width="125" height="22" rx="6" fill={row.fill} />
              <text x={row.x + 62} y={row.y + 23} textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
                {row.range}
              </text>
            </g>
          ))}
        </svg>
      );
  }
}

export function LessonCoverMedia({ book }: { book: LessonBookSpec }) {
  if (book.hasGeneratedWebp) {
    return (
      <img
        src={getLessonCoverUrl(book.coverFile)}
        alt={book.coverAlt}
        referrerPolicy="no-referrer"
      />
    );
  }
  return <LessonDiagramSvg diagramId={book.coverSvgDiagram || 'bronsted-transfer'} forCover />;
}

interface LessonsCatalogProps {
  done: number[];
  onOpenLesson: (lessonIndex: number) => void;
}

export function LessonsCatalog({ done, onOpenLesson }: LessonsCatalogProps) {
  const [savedPages, setSavedPages] = useState<Record<number, number>>({});

  useEffect(() => {
    setSavedPages(loadSavedLessonPages());
  }, []);

  return (
    <section className="lessons-shelf-shell" dir="rtl" lang="ar">
      <div className="lessons-shelf-head">
        <div>
          <h1>الكتاب الرقمي المصوّر للدروس</h1>
          <p>تصفّح دروس «عالم الحموض والقواعد» الثمانية كأغلفة كتب مصغّرة، وأكمل القراءة من آخر صفحة توقّفت عندها.</p>
        </div>
        <div className="lessons-shelf-meta">
          الدروس المكتملة: {done.length} من {LESSON_BOOKS.length}
        </div>
      </div>

      <div className="lesson-shelf-grid">
        {LESSON_BOOKS.map(book => {
          const isCompleted = done.includes(book.index);
          const savedPage = savedPages[book.index] ?? 0;
          const hasBookmark = savedPage > 0;

          return (
            <article key={book.slug} className="lesson-book-card">
              <div className="book-cover-frame">
                <LessonCoverMedia book={book} />
              </div>

              <div className="lesson-book-body">
                <div className="lesson-book-kicker">
                  <span>{book.chapterCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {isCompleted
                      ? '✓ مكتمل'
                      : hasBookmark
                        ? `محفوظ عند صفحة ${savedPage + 1}`
                        : `${book.pages.length} صفحات`}
                  </span>
                </div>

                <h2 className="lesson-book-title">{book.title}</h2>
                <p className="lesson-book-desc">{book.subtitle}</p>

                <button
                  type="button"
                  className="primary lesson-book-open-btn"
                  onClick={() => onOpenLesson(book.index)}
                >
                  <BookOpen size={17} aria-hidden="true" />
                  <span>{hasBookmark ? `افتح الدرس (صفحة ${savedPage + 1})` : 'افتح الدرس'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

interface LessonBookReaderProps {
  lessonIndex: number;
  done: number[];
  appLang: Lang;
  onChangeLang: (lang: Lang) => void;
  lessonAudio: {
    status: 'idle' | 'loading' | 'listening' | 'speaking' | 'paused';
    activeId: string | null;
    failed: boolean;
    voiceNotice: string;
    pause: () => void;
    stop: () => void;
  };
  lessonSpeechId: string;
  lessonVoiceTried: boolean;
  onSpeakLesson: () => void;
  onAskTutor: () => void;
  onCompleteLesson: (lessonIndex: number) => void;
  onNavigateAction: (target: LessonActionTarget) => void;
  onStartPathway: (lessonIndex: number) => void;
  onBackToCatalog: () => void;
  onLessonActivity?: () => void;
}

export function LessonBookReader({
  lessonIndex,
  done,
  appLang,
  onChangeLang,
  lessonAudio,
  lessonSpeechId,
  lessonVoiceTried,
  onSpeakLesson,
  onAskTutor,
  onCompleteLesson,
  onNavigateAction,
  onStartPathway,
  onBackToCatalog,
  onLessonActivity,
}: LessonBookReaderProps) {
  const book = LESSON_BOOKS[lessonIndex] ?? LESSON_BOOKS[0];
  const [pageIdx, setPageIdx] = useState<number>(() => loadSavedLessonPages()[book.index] ?? 0);
  const [desktopSpread, setDesktopSpread] = useState(true);
  const [checkSelections, setCheckSelections] = useState<Record<number, number>>({});

  useEffect(() => {
    const saved = loadSavedLessonPages()[book.index] ?? 0;
    setPageIdx(saved);
    saveLessonPage(book.index, saved);
    onLessonActivity?.();
  }, [book.index]);

  function goToPage(nextPage: number) {
    const clamped = Math.max(0, Math.min(book.pages.length - 1, nextPage));
    setPageIdx(clamped);
    saveLessonPage(book.index, clamped);
    onLessonActivity?.();
  }

  const isLessonAudioActive =
    lessonAudio.activeId === lessonSpeechId &&
    (lessonAudio.status === 'speaking' || lessonAudio.status === 'paused' || lessonAudio.status === 'loading');

  const currentPage = book.pages[pageIdx] ?? book.pages[0];
  const isAlreadyDone = done.includes(book.index);
  const checkPerm = CHECK_PERMUTATIONS[book.index] ?? [0, 1, 2];
  const chosenCheck = checkSelections[book.index];

  return (
    <section className="book-reader-shell" dir="rtl" lang="ar">
      {/* Top Bar */}
      <div className="book-topbar">
        <div className="book-topbar-left">
          <button type="button" onClick={onBackToCatalog}>
            <ArrowRight size={16} aria-hidden="true" />
            <span>جميع الدروس</span>
          </button>
          <div>
            <span className="book-page-tag">{book.chapterCode}</span>
            <h1 className="book-topbar-title">{book.title}</h1>
          </div>
        </div>

        <div className="book-layout-toggle" role="group" aria-label="تخطيط عرض الصفحات">
          <button
            type="button"
            className={desktopSpread ? 'active' : ''}
            onClick={() => setDesktopSpread(true)}
          >
            صفحتان متقابلتان
          </button>
          <button
            type="button"
            className={!desktopSpread ? 'active' : ''}
            onClick={() => setDesktopSpread(false)}
          >
            صفحة واحدة
          </button>
        </div>
      </div>

      {/* Persistent Lesson Audio Bar (remains continuous while turning pages inside the same lesson) */}
      <div className="lesson-audio-bar">
        {!isLessonAudioActive ? (
          <button type="button" className="primary audio-btn" onClick={onSpeakLesson}>
            <Volume2 size={18} aria-hidden="true" /> استمع للشرح
          </button>
        ) : (
          <>
            <button type="button" className="primary audio-btn" onClick={lessonAudio.pause}>
              {lessonAudio.status === 'paused' ? (
                <>
                  <Play size={16} aria-hidden="true" /> استئناف
                </>
              ) : (
                <>
                  <Pause size={16} aria-hidden="true" /> إيقاف مؤقت
                </>
              )}
            </button>
            <button type="button" className="audio-btn" onClick={lessonAudio.stop}>
              <Square size={15} aria-hidden="true" /> إيقاف
            </button>
          </>
        )}
        <button type="button" className="audio-btn" onClick={onSpeakLesson}>
          <RotateCcw size={15} aria-hidden="true" /> إعادة
        </button>

        <div className="lang-segmented" role="group" aria-label="لغة صوت الدرس">
          <button
            type="button"
            className={appLang === 'ar' ? 'active' : ''}
            aria-pressed={appLang === 'ar'}
            onClick={() => onChangeLang('ar')}
          >
            العربية
          </button>
          <button
            type="button"
            className={appLang === 'en' ? 'active' : ''}
            aria-pressed={appLang === 'en'}
            onClick={() => onChangeLang('en')}
          >
            English
          </button>
        </div>

        <button type="button" onClick={onAskTutor}>
          اسأل مساعد الكيمياء
        </button>

        {appLang === 'en' ? (
          <span className="voice-notice-inline" role="status">
            التسجيل الإنجليزي غير متاح حاليًا
          </span>
        ) : (
          lessonVoiceTried &&
          lessonAudio.failed &&
          lessonAudio.voiceNotice && (
            <span className="voice-notice-inline" role="status">
              {lessonAudio.voiceNotice}
            </span>
          )
        )}
      </div>

      {/* Mini Table of Contents & Page Number */}
      <div className="book-toc-bar">
        <div className="book-toc-tabs" role="tablist" aria-label="فهرس صفحات الدرس">
          {book.pages.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={pageIdx === idx}
              className={`book-toc-tab${pageIdx === idx ? ' active' : ''}`}
              onClick={() => goToPage(idx)}
            >
              {idx + 1}. {p.shortLabel}
            </button>
          ))}
        </div>
        <div className="book-page-counter">
          صفحة {pageIdx + 1} من {book.pages.length}
        </div>
      </div>

      {/* Book Content Stage */}
      <article key={currentPage.id} className="book-stage">
        {currentPage.kind === 'cover' ? (
          <div className="book-cover-spread">
            <div className="book-inner-cover-art">
              <LessonCoverMedia book={book} />
            </div>

            <div className="book-cover-info">
              <span className="book-page-tag">
                {book.chapterCode} · الغلاف الداخلي
              </span>
              <h2>{currentPage.title}</h2>
              <p className="book-lead">{currentPage.lead}</p>
              {currentPage.paragraphs.map((para, i) => (
                <p key={i} className="book-prose">{para}</p>
              ))}

              <div className="book-callout">
                <strong>هدف التعلّم:</strong>
                <p>{book.learningGoal}</p>
              </div>

              {currentPage.highlights && (
                <div className="book-highlights-grid">
                  {currentPage.highlights.map(item => (
                    <div key={item.label} className="book-highlight-cell">
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
              )}

              <div className="book-action-links">
                <button type="button" className="primary" onClick={() => goToPage(1)}>
                  <span>ابدأ قراءة الفكرة الأساسية</span>
                  <ArrowLeft size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className={`book-spread-grid${desktopSpread ? '' : ' single-col'}`}>
            {/* Right Page (Primary Text / Steps / Summary) */}
            <div className="book-page-pane">
              <span className="book-page-tag">
                {book.chapterCode} · صفحة {pageIdx + 1} · {currentPage.shortLabel}
              </span>
              <h2>{currentPage.title}</h2>
              <p className="book-lead">{currentPage.lead}</p>

              {currentPage.paragraphs.map((para, i) => (
                <p key={i} className="book-prose">{para}</p>
              ))}

              {currentPage.highlights && (
                <div className="book-highlights-grid">
                  {currentPage.highlights.map(item => (
                    <div key={item.label} className="book-highlight-cell">
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
              )}

              {currentPage.workedExample && (
                <div className="book-example-steps">
                  <div className="book-example-step">
                    <strong>{currentPage.workedExample.title}: </strong>
                    {currentPage.workedExample.given}
                  </div>
                  {currentPage.workedExample.steps.map((step, i) => (
                    <div key={i} className="book-example-step">
                      <strong>الخطوة {i + 1}: </strong>
                      {step}
                    </div>
                  ))}
                  <div className="book-example-result">
                    النتيجة النهائية: {currentPage.workedExample.result}
                  </div>
                </div>
              )}

              {currentPage.summaryPoints && (
                <div className="book-example-steps">
                  {currentPage.summaryPoints.map((pt, i) => (
                    <div key={i} className="book-example-step">
                      {i + 1}. {pt}
                    </div>
                  ))}
                </div>
              )}

              {currentPage.calloutTitle && currentPage.calloutText && (
                <div className="book-callout">
                  <strong>{currentPage.calloutTitle}</strong>
                  <p>{currentPage.calloutText}</p>
                </div>
              )}
            </div>

            {/* Left Facing Page (Diagram / Companion Visual / Check Question & Practice Links) */}
            <div className="book-page-pane companion">
              {currentPage.diagram && (
                <>
                  <span className="book-page-tag">رسم توضيحي علمي</span>
                  <div className="book-diagram-frame">
                    <LessonDiagramSvg diagramId={currentPage.diagram} />
                  </div>
                </>
              )}

              {currentPage.kind === 'core' && (
                <>
                  <span className="book-page-tag">نظرة بصرية للدرس</span>
                  <div className="book-diagram-frame">
                    <LessonDiagramSvg diagramId={book.pages[2]?.diagram || 'everyday-scale'} />
                  </div>
                </>
              )}

              {currentPage.kind === 'example' && (
                <>
                  <span className="book-page-tag">ملصق المثال والتطبيق</span>
                  <div className="book-callout">
                    <strong>تطبيق سريع في المختبر الافتراضي</strong>
                    <p>{book.practiceLink.description}</p>
                  </div>
                  <div className="book-action-links">
                    <button type="button" onClick={() => onNavigateAction(book.practiceLink)}>
                      {book.practiceLink.targetPage === 'المختبر' ? (
                        <FlaskConical size={16} aria-hidden="true" />
                      ) : (
                        <Gamepad2 size={16} aria-hidden="true" />
                      )}
                      <span>{book.practiceLink.label}</span>
                    </button>
                  </div>
                </>
              )}

              {currentPage.checkQuestion && (
                <>
                  <span className="book-page-tag">تحقّق من فهمك</span>
                  <h3 style={{ margin: 0, fontSize: '18px' }}>{currentPage.checkQuestion.prompt}</h3>

                  <div className="book-check-options">
                    {checkPerm.map(origIdx => {
                      const label = currentPage.checkQuestion!.options[origIdx];
                      const isChosen = chosenCheck === origIdx;
                      const isRight = origIdx === currentPage.checkQuestion!.correctIndex;
                      const cls = isChosen ? (isRight ? ' ok' : ' wrong') : '';
                      return (
                        <button
                          key={origIdx}
                          type="button"
                          className={`book-check-btn${cls}`}
                          onClick={() => setCheckSelections(prev => ({ ...prev, [book.index]: origIdx }))}
                        >
                          <span>{label}</span>
                          {isChosen && <CheckCircle2 size={16} aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>

                  {chosenCheck !== undefined && (
                    <div
                      className={`book-check-feedback ${chosenCheck === currentPage.checkQuestion.correctIndex ? 'ok' : 'wrong'}`}
                      role="status"
                    >
                      {chosenCheck === currentPage.checkQuestion.correctIndex
                        ? currentPage.checkQuestion.feedbackCorrect
                        : currentPage.checkQuestion.feedbackWrong}
                    </div>
                  )}

                  {(() => {
                    const pathway = LESSON_PATHWAYS[book.index];
                    const completedMap = loadCompletedPathwaySteps();
                    const isArLang = appLang === 'ar';
                    if (!pathway) return null;
                    const pathwayStartedOrDone = pathway.steps.some(
                      (_, sIdx) => completedMap[`${book.index}:${sIdx}`],
                    );
                    return (
                      <div className="book-next-step-card">
                        <div className="book-next-step-head">
                          <strong>{isArLang ? 'خطوتك التالية' : 'Your Next Step'}</strong>
                          {pathwayStartedOrDone && (
                            <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#047857' }}>
                              ✓ {isArLang ? 'مسار مفعّل' : 'Progress saved'}
                            </span>
                          )}
                        </div>
                        <p>{isArLang ? pathway.nextSummaryAr : pathway.nextSummaryEn}</p>
                        <div className="book-action-links">
                          <button
                            type="button"
                            className="primary"
                            onClick={() => {
                              saveLessonPage(book.index, pageIdx);
                              onStartPathway(book.index);
                            }}
                          >
                            {pathway.nextIcon === 'game' ? (
                              <Gamepad2 size={17} aria-hidden="true" />
                            ) : (
                              <FlaskConical size={17} aria-hidden="true" />
                            )}
                            <span>{isArLang ? pathway.nextButtonLabelAr : pathway.nextButtonLabelEn}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onCompleteLesson(book.index)}
                          >
                            <CheckCircle2 size={17} aria-hidden="true" />
                            <span>
                              {isAlreadyDone
                                ? isArLang
                                  ? '✓ تم إتمام الدرس'
                                  : '✓ Lesson Completed'
                                : isArLang
                                  ? 'أنهيت هذا الدرس ✓'
                                  : 'Complete Lesson ✓'}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </>
              )}
            </div>
          </div>
        )}
      </article>

      {/* Bottom Book Page Navigation */}
      <div className="book-footer-nav">
        <button
          type="button"
          disabled={pageIdx === 0}
          onClick={() => goToPage(pageIdx - 1)}
        >
          <ArrowRight size={16} aria-hidden="true" />
          <span>السابق</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="book-page-counter">
            صفحة {pageIdx + 1} من {book.pages.length}
          </span>
          {pageIdx > 0 && (
            <button type="button" onClick={() => goToPage(0)}>
              العودة للغلاف
            </button>
          )}
        </div>

        {pageIdx < book.pages.length - 1 ? (
          <button
            type="button"
            className="primary"
            onClick={() => goToPage(pageIdx + 1)}
          >
            <span>التالي</span>
            <ArrowLeft size={16} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            className="primary"
            onClick={() => onCompleteLesson(book.index)}
          >
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>أنهيت هذا الدرس ✓</span>
          </button>
        )}
      </div>
    </section>
  );
}
