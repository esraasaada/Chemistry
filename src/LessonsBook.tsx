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
  LESSON_PATHWAYS,
  getAllLocalizedLessonBooks,
  getLessonCoverUrl,
  getLocalizedLessonBook,
  loadCompletedPathwaySteps,
  loadSavedLessonPages,
  saveLessonPage,
  type LessonActionTarget,
  type LessonBookSpec,
  type LessonDiagramId,
} from './lessonsData';
import { ChemText } from './chemFormat';
import { PathwayStageBar } from './PathwayStageBar';
import {
  isLabPathwayLesson,
  loadPathwayStore,
  markPathwayStageDone as markStageDone,
  recordPathwayStage,
} from './pathwayState';
import type { Lang } from './tutorScience';
import type { AudioSource } from './tutorVoice';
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

function LessonDiagramSvg({
  diagramId,
  forCover = false,
  lang = 'ar',
}: {
  diagramId: LessonDiagramId;
  forCover?: boolean;
  lang?: Lang;
}) {
  const isAr = lang === 'ar';
  const [activePh, setActivePh] = useState(3);
  const [selectedBalance, setSelectedBalance] = useState<'acid' | 'neutral' | 'base'>('neutral');

  switch (diagramId) {
    case 'everyday-scale':
      return (
        <svg
          viewBox="0 0 600 320"
          role="img"
          aria-label={
            isAr
              ? 'مقارنة أمثلة الحمض والمتعادل والقاعدة بالرقم الهيدروجيني'
              : 'Comparing acidic, neutral, and basic everyday examples by pH'
          }
        >
          <defs>
            <linearGradient id="lb-bg1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8fcff" />
              <stop offset="100%" stopColor="#eef9ff" />
            </linearGradient>
          </defs>
          <rect width="600" height="320" rx="16" fill="url(#lb-bg1)" />
          <text x="300" y="34" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f2942">
            {isAr ? 'تصنيف أمثلة حياتية عند درجة 25°م' : 'Classifying Everyday Examples at 25 °C'}
          </text>

          {/* Lemon */}
          <rect x="26" y="56" width="166" height="230" rx="16" fill="#fff7ed" stroke="#fdba74" strokeWidth="2" />
          <circle cx="109" cy="120" r="36" fill="#fde047" stroke="#eab308" strokeWidth="3" />
          <circle cx="109" cy="120" r="24" fill="#fef08a" />
          <text x="109" y="185" textAnchor="middle" fontSize="16" fontWeight="800" fill="#9a3412">
            {isAr ? 'عصير الليمون' : 'Lemon Juice'}
          </text>
          <text x="109" y="210" textAnchor="middle" fontSize="14" fontWeight="800" fill="#c2410c" direction="ltr">
            {isAr ? 'pH ≈ 2.4 (حمضي)' : 'pH ≈ 2.4 (Acidic)'}
          </text>
          <text x="109" y="242" textAnchor="middle" fontSize="13" fontWeight="700" fill="#7c2d12">
            {isAr ? 'يزيد [H₃O⁺]' : 'Higher [H₃O⁺]'}
          </text>

          {/* Pure water */}
          <rect x="217" y="56" width="166" height="230" rx="16" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="2" />
          <path d="M270 96 L330 96 L324 156 Q322 166 312 166 L288 166 Q278 166 276 156 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
          <text x="300" y="185" textAnchor="middle" fontSize="16" fontWeight="800" fill="#065f46">
            {isAr ? 'الماء النقي' : 'Pure Water'}
          </text>
          <text x="300" y="210" textAnchor="middle" fontSize="14" fontWeight="800" fill="#047857" direction="ltr">
            {isAr ? 'pH = 7.0 (متعادل)' : 'pH = 7.0 (Neutral)'}
          </text>
          <text x="300" y="242" textAnchor="middle" fontSize="13" fontWeight="700" fill="#064e3b" direction="ltr">
            [H₃O⁺] = [OH⁻]
          </text>

          {/* Soap */}
          <rect x="408" y="56" width="166" height="230" rx="16" fill="#eff6ff" stroke="#93c5fd" strokeWidth="2" />
          <rect x="450" y="96" width="82" height="50" rx="14" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" />
          <text x="491" y="185" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1e3a8a">
            {isAr ? 'محلول الصابون' : 'Soap Solution'}
          </text>
          <text x="491" y="210" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d4ed8" direction="ltr">
            {isAr ? 'pH ≈ 9.8 (قاعدي)' : 'pH ≈ 9.8 (Basic)'}
          </text>
          <text x="491" y="242" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e40af">
            {isAr ? 'يزيد [OH⁻]' : 'Higher [OH⁻]'}
          </text>
        </svg>
      );

    case 'bronsted-transfer':
      return (
        <svg
          viewBox={forCover ? '0 0 480 640' : '0 0 600 340'}
          role="img"
          aria-label={
            isAr
              ? 'نموذج انتقال البروتون H+ من حمض HCl إلى جزيء الماء H2O'
              : 'Proton H+ transfer model from HCl acid to water molecule H2O'
          }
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
              <text x="240" y="490" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f2942" direction="ltr">
                HCl + H₂O ⇌ Cl⁻ + H₃O⁺
              </text>
              <text x="240" y="518" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0369a1">
                {isAr ? 'الحمض يمنح بروتون H⁺ والقاعدة تستقبله' : 'Acid donates H⁺ proton, base accepts it'}
              </text>
            </>
          ) : (
            <>
              <rect width="600" height="340" rx="16" fill="url(#lb-bg-bl)" />
              <rect x="20" y="20" width="260" height="236" rx="16" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.5" />
              <rect x="320" y="20" width="260" height="236" rx="16" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.5" />
              <text x="150" y="46" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#0c4a6e">
                {isAr ? 'قبل الانتقال (مانح + مستقبل)' : 'Before Transfer (Donor + Acceptor)'}
              </text>
              <text x="450" y="46" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#0c4a6e">
                {isAr ? 'بعد الانتقال (النواتج)' : 'After Transfer (Products)'}
              </text>

              <circle cx="92" cy="130" r="32" fill="url(#lb-cl)" />
              <text x="92" y="136" textAnchor="middle" fontSize="16" fontWeight="800" fill="#fff">Cl</text>
              <circle cx="140" cy="130" r="19" fill="url(#lb-hplus)" stroke="#92400e" strokeWidth="2" />
              <text x="140" y="136" textAnchor="middle" fontSize="12" fontWeight="800" fill="#451a03">H⁺</text>
              <text x="112" y="182" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f2942">
                {isAr ? 'HCl (حمض)' : 'HCl (Acid)'}
              </text>

              <circle cx="222" cy="175" r="25" fill="url(#lb-o)" />
              <text x="222" y="181" textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">O</text>
              <circle cx="198" cy="202" r="12" fill="#bae6fd" />
              <circle cx="246" cy="202" r="12" fill="#bae6fd" />
              <text x="222" y="236" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f2942">
                {isAr ? 'H₂O (قاعدة)' : 'H₂O (Base)'}
              </text>

              <path d="M 156 112 Q 295 58 435 138" fill="none" stroke="#d97706" strokeWidth="4" strokeDasharray="7 5" markerEnd="url(#lb-arrow-bl)" />
              <rect x="234" y="64" width="132" height="28" rx="8" fill="#fef3c7" stroke="#f59e0b" />
              <text x="300" y="83" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#92400e">
                {isAr ? 'انتقال H⁺' : 'H⁺ transfer'}
              </text>

              <circle cx="378" cy="130" r="32" fill="url(#lb-cl)" />
              <text x="378" y="136" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">Cl⁻</text>
              <text x="378" y="182" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f2942">
                {isAr ? 'قاعدة مرافقة' : 'Conjugate base'}
              </text>

              <circle cx="496" cy="172" r="26" fill="url(#lb-o)" />
              <text x="496" y="178" textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">O</text>
              <circle cx="465" cy="146" r="15" fill="url(#lb-hplus)" stroke="#92400e" strokeWidth="1.5" />
              <circle cx="472" cy="202" r="12" fill="#bae6fd" />
              <circle cx="520" cy="202" r="12" fill="#bae6fd" />
              <text x="496" y="236" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f2942">
                {isAr ? 'H₃O⁺ (حمض مرافق)' : 'H₃O⁺ (Conjugate acid)'}
              </text>

              <rect x="20" y="272" width="560" height="48" rx="12" fill="#ffffff" stroke="#bae6fd" />
              <text x="300" y="301" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0c4a6e" direction="ltr">
                {isAr
                  ? 'HCl + H₂O ⇌ Cl⁻ + H₃O⁺ · الحمض مانح بروتون'
                  : 'HCl + H₂O ⇌ Cl⁻ + H₃O⁺ · Acid donates H⁺, Base accepts H⁺'}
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
          <svg
            viewBox="0 0 600 220"
            role="img"
            aria-label={isAr ? 'شريط الرقم الهيدروجيني التفاعلي من 0 إلى 14' : 'Interactive 0–14 pH scale'}
          >
            <rect width="600" height="220" rx="14" fill="#f8fcff" />
            <text x="300" y="30" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#0f2942">
              {isAr
                ? 'انقر على أي رقم على مقياس pH لمقارنة التركيز [H₃O⁺]'
                : 'Click any pH value to compare [H₃O⁺] concentration'}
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
            <text x="65" y="148" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#dc2626">
              {isAr ? 'حمضي قوي' : 'Strong Acid'}
            </text>
            <text x="300" y="148" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#047857">
              {isAr ? 'متعادل (7)' : 'Neutral (7)'}
            </text>
            <text x="535" y="148" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#4f46e5">
              {isAr ? 'قاعدي قوي' : 'Strong Base'}
            </text>
            <rect x="22" y="164" width="556" height="42" rx="10" fill="#e0f2fe" stroke="#bae6fd" />
            <text x="300" y="190" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0c4a6e" direction="ltr">
              {isAr
                ? `pH = ${activePh}  |  [H₃O⁺] = 10⁻${activePh} M  (${activePh < 7 ? 'حمضي' : activePh > 7 ? 'قاعدي' : 'متعادل'})`
                : `pH = ${activePh}  →  [H₃O⁺] = 10⁻${activePh} mol/L  (${activePh < 7 ? 'Acidic' : activePh > 7 ? 'Basic' : 'Neutral'})`}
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
          aria-label={
            isAr
              ? 'مقارنة التأين بين الحمض القوي HCl والحمض الضعيف CH3COOH'
              : 'Ionization comparison between strong HCl and weak CH3COOH'
          }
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
              <rect x="34" y="160" width="185" height="270" rx="22" fill="#ffffff" stroke="#0284c7" strokeWidth="3" />
              <rect x="42" y="220" width="169" height="202" rx="16" fill="#fef3c7" fillOpacity="0.6" />
              <circle cx="90" cy="270" r="14" fill="#f59e0b" />
              <circle cx="115" cy="270" r="10" fill="#bae6fd" />
              <circle cx="145" cy="330" r="14" fill="#f59e0b" />
              <circle cx="170" cy="330" r="10" fill="#bae6fd" />
              <circle cx="88" cy="378" r="13" fill="#e11d48" />
              <circle cx="152" cy="382" r="13" fill="#0d9488" />
              <text x="126" y="458" textAnchor="middle" fontSize="15" fontWeight="800" fill="#92400e">
                {isAr ? 'حمض ضعيف' : 'Weak Acid'}
              </text>

              <rect x="261" y="160" width="185" height="270" rx="22" fill="#ffffff" stroke="#0284c7" strokeWidth="3" />
              <rect x="269" y="220" width="169" height="202" rx="16" fill="#bae6fd" fillOpacity="0.5" />
              <circle cx="305" cy="260" r="14" fill="#e11d48" />
              <circle cx="395" cy="275" r="14" fill="#0d9488" />
              <circle cx="322" cy="328" r="14" fill="#e11d48" />
              <circle cx="396" cy="340" r="14" fill="#0d9488" />
              <circle cx="310" cy="388" r="14" fill="#e11d48" />
              <circle cx="390" cy="390" r="14" fill="#0d9488" />
              <text x="353" y="458" textAnchor="middle" fontSize="15" fontWeight="800" fill="#065f46">
                {isAr ? 'حمض قوي' : 'Strong Acid'}
              </text>

              <rect x="44" y="492" width="392" height="72" rx="16" fill="#ffffff" stroke="#bae6fd" strokeWidth="2" />
              <text x="240" y="523" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f2942">
                {isAr ? 'تأيّن كلي (→) مقابل تأيّن جزئي (⇌)' : 'Complete (→) vs. Partial (⇌) Ionization'}
              </text>
              <text x="240" y="547" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0369a1">
                {isAr ? 'القوة تعني نسبة التفكك لا التركيز' : 'Strength means % ionized, not molarity'}
              </text>
            </>
          ) : (
            <>
              <rect width="600" height="330" rx="16" fill="url(#lb-bg-sw)" />
              <rect x="24" y="24" width="260" height="252" rx="18" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
              <text x="154" y="52" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#065f46" direction="ltr">
                {isAr ? 'HCl → H₃O⁺ + Cl⁻ (قوي)' : 'Strong: HCl → H₃O⁺ + Cl⁻'}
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
                {isAr ? 'تأيّن كامل تقريباً إلى أيونات حرة' : 'Nearly 100% dissociated into free ions'}
              </text>

              <rect x="316" y="24" width="260" height="252" rx="18" fill="#ffffff" stroke="#d97706" strokeWidth="2" />
              <text x="446" y="52" textAnchor="middle" fontSize="14" fontWeight="800" fill="#92400e" direction="ltr">
                {isAr ? 'CH₃COOH ⇌ أيونات (ضعيف)' : 'Weak: CH₃COOH ⇌ Ions'}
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
                {isAr ? 'معظم الجزيئات HA تبقى غير متفككة' : 'Most HA molecules stay intact'}
              </text>
              <text x="300" y="308" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f2942">
                {isAr
                  ? 'كلا المحلولين قد يمتلكان نفس التركيز، لكن القوة تحدد عدد الأيونات.'
                  : 'Both may share the same molarity, but strength sets ion count.'}
              </text>
            </>
          )}
        </svg>
      );

    case 'indicators-spectrum':
      return (
        <svg
          viewBox="0 0 600 260"
          role="img"
          aria-label={
            isAr
              ? 'نطاقات تغير ألوان تباع الشمس والفينولفثالين والكاشف العام'
              : 'Color transition ranges of litmus, phenolphthalein, and universal indicator'
          }
        >
          <rect width="600" height="260" rx="16" fill="#f8fcff" />
          <text x="300" y="30" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f2942">
            {isAr ? 'تحوّل ألوان الكواشف الشائعة عبر مقياس pH (0 — 14)' : 'Indicator Color Transitions Across pH (0 – 14)'}
          </text>

          <text x="26" y="72" fontSize="13" fontWeight="800" fill="#0f2942" textAnchor="start">
            {isAr ? 'تباع الشمس:' : 'Litmus:'}
          </text>
          <rect x="145" y="54" width="155" height="28" rx="8" fill="#ef4444" />
          <rect x="300" y="54" width="100" height="28" fill="#a855f7" />
          <rect x="400" y="54" width="170" height="28" rx="8" fill="#2563eb" />
          <text x="222" y="73" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">
            {isAr ? 'أحمر (< 4.5)' : 'Red (< 4.5)'}
          </text>
          <text x="485" y="73" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">
            {isAr ? 'أزرق (> 8.3)' : 'Blue (> 8.3)'}
          </text>

          <text x="26" y="128" fontSize="13" fontWeight="800" fill="#0f2942" textAnchor="start">
            {isAr ? 'الفينولفثالين:' : 'Phenolphthalein:'}
          </text>
          <rect x="145" y="110" width="255" height="28" rx="8" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="400" y="110" width="170" height="28" rx="8" fill="#ec4899" />
          <text x="272" y="129" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#334155">
            {isAr ? 'عديم اللون (حتى 8.2)' : 'Colorless (up to 8.2)'}
          </text>
          <text x="485" y="129" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#fff">
            {isAr ? 'وردي (8.2 – 10)' : 'Pink (8.2 – 10)'}
          </text>

          <defs>
            <linearGradient id="lb-univ" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="25%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#10b981" />
              <stop offset="75%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#6d28d9" />
            </linearGradient>
          </defs>
          <text x="26" y="184" fontSize="13" fontWeight="800" fill="#0f2942" textAnchor="start">
            {isAr ? 'الكاشف العام:' : 'Universal:'}
          </text>
          <rect x="145" y="166" width="425" height="28" rx="8" fill="url(#lb-univ)" />
          <text x="165" y="218" fontSize="12.5" fontWeight="800" fill="#dc2626" direction="ltr">pH = 0</text>
          <text x="355" y="218" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#059669" direction="ltr">pH = 7</text>
          <text x="550" y="218" textAnchor="end" fontSize="12.5" fontWeight="800" fill="#6d28d9" direction="ltr">pH = 14</text>
        </svg>
      );

    case 'neutralization-balance':
      return (
        <div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            {[
              { id: 'acid' as const, labelAr: 'زيادة حمض: n(H⁺) > n(OH⁻)', labelEn: 'Excess Acid: n(H⁺) > n(OH⁻)' },
              { id: 'neutral' as const, labelAr: 'تعادل تام: n(H⁺) = n(OH⁻)', labelEn: 'Exact Neutral: n(H⁺) = n(OH⁻)' },
              { id: 'base' as const, labelAr: 'زيادة قاعدة: n(OH⁻) > n(H⁺)', labelEn: 'Excess Base: n(OH⁻) > n(H⁺)' },
            ].map(item => (
              <button
                key={item.id}
                type="button"
                className={selectedBalance === item.id ? 'active' : ''}
                onClick={() => setSelectedBalance(item.id)}
              >
                <ChemText text={isAr ? item.labelAr : item.labelEn} />
              </button>
            ))}
          </div>
          <svg
            viewBox="0 0 600 200"
            role="img"
            aria-label={isAr ? 'تمثيل المولات المتبقية في تفاعل التعادل' : 'Remaining moles in neutralization reaction'}
          >
            <rect width="600" height="200" rx="14" fill="#f8fcff" />
            <rect x="24" y="22" width="552" height="58" rx="12" fill="#ffffff" stroke="#bae6fd" />
            <text x="300" y="47" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#0c4a6e" direction="ltr">
              HCl + NaOH → NaCl + H₂O  |  H₃O⁺ + OH⁻ → 2H₂O
            </text>
            <text x="300" y="69" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#475569">
              {isAr
                ? selectedBalance === 'acid'
                  ? 'تتبقى أيونات H₃O⁺ غير متفاعلة ⇐ المزيج حمضي (pH < 7)'
                  : selectedBalance === 'neutral'
                    ? 'تتساوى المولات فتنتج جزيئات ماء وملح متعادل ⇐ (pH = 7.0 عند 25°م)'
                    : 'تتبقى أيونات OH⁻ غير متفاعلة ⇐ المزيج قاعدي (pH > 7)'
                : selectedBalance === 'acid'
                  ? 'Unreacted H₃O⁺ ions remain → Acidic mixture (pH < 7)'
                  : selectedBalance === 'neutral'
                    ? 'Equal moles yield neutral water and salt → (pH = 7.0 at 25 °C)'
                    : 'Unreacted OH⁻ ions remain → Basic mixture (pH > 7)'}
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
            <text x="300" y="132" textAnchor="middle" fontSize="17" fontWeight="800" fill="#0f2942">
              {isAr
                ? selectedBalance === 'acid'
                  ? 'pH < 7 · وسط حمضي بسبب فائض الحمض'
                  : selectedBalance === 'neutral'
                    ? 'pH = 7.0 · تعادل تام (ملح NaCl + ماء H₂O)'
                    : 'pH > 7 · وسط قاعدي بسبب فائض القاعدة'
                : selectedBalance === 'acid'
                  ? 'pH < 7 · Acidic medium (excess acid)'
                  : selectedBalance === 'neutral'
                    ? 'pH = 7.0 · Complete neutralization (NaCl + H₂O)'
                    : 'pH > 7 · Basic medium (excess base)'}
            </text>
            <text x="300" y="158" textAnchor="middle" fontSize="13" fontWeight="700" fill="#475569">
              {isAr
                ? selectedBalance === 'acid'
                  ? 'مثال: 30 مل HCl + 20 مل NaOH بالتركيز نفسه'
                  : selectedBalance === 'neutral'
                    ? 'مثال: 25 مل HCl + 25 مل NaOH بالتركيز نفسه'
                    : 'مثال: 20 مل HCl + 30 مل NaOH بالتركيز نفسه'
                : selectedBalance === 'acid'
                  ? 'Example: 30 mL HCl + 20 mL NaOH (equal molarity)'
                  : selectedBalance === 'neutral'
                    ? 'Example: 25 mL HCl + 25 mL NaOH (equal molarity)'
                    : 'Example: 20 mL HCl + 30 mL NaOH (equal molarity)'}
            </text>
          </svg>
        </div>
      );

    case 'titration-curve':
      return (
        <svg
          viewBox="0 0 600 320"
          role="img"
          aria-label={
            isAr
              ? 'السحاحة والدورق إلى جانب منحنى المعايرة وتسميات المحاور ونقطة التكافؤ'
              : 'Burette and flask beside a titration curve with labeled axes and equivalence point'
          }
        >
          <rect width="600" height="320" rx="16" fill="#f8fcff" />
          <rect x="20" y="20" width="160" height="280" rx="14" fill="#ffffff" stroke="#bae6fd" />
          <line x1="56" y1="42" x2="56" y2="275" stroke="#64748b" strokeWidth="5" />
          <line x1="36" y1="275" x2="146" y2="275" stroke="#64748b" strokeWidth="6" />
          <rect x="96" y="42" width="18" height="125" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <line x1="56" y1="95" x2="96" y2="95" stroke="#475569" strokeWidth="4" />
          <circle cx="105" cy="172" r="7" fill="#0d9488" />
          <path d="M98 192 L112 192 L134 265 L76 265 Z" fill="#fce7f3" stroke="#0284c7" strokeWidth="2" />
          <text x="100" y="290" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0c4a6e">
            {isAr ? 'سحاحة + دورق' : 'Burette + Flask'}
          </text>

          <rect x="196" y="20" width="384" height="280" rx="14" fill="#ffffff" stroke="#bae6fd" />
          <text x="388" y="44" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#0f2942">
            {isAr ? 'منحنى معايرة HCl (25 مل، 0.1 M) بـ NaOH (0.1 M)' : 'Titration Curve: HCl (25 mL, 0.1 M) + NaOH (0.1 M)'}
          </text>
          <line x1="252" y1="62" x2="252" y2="254" stroke="#334155" strokeWidth="2" />
          <line x1="252" y1="254" x2="548" y2="254" stroke="#334155" strokeWidth="2" />
          <text x="244" y="70" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#475569">14</text>
          <text x="244" y="162" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#059669">7</text>
          <text x="244" y="256" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#475569">0</text>
          <text x="252" y="272" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">0</text>
          <text x="400" y="272" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#059669">
            {isAr ? '25 مل' : '25 mL'}
          </text>
          <text x="540" y="272" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">
            {isAr ? '50 مل' : '50 mL'}
          </text>
          <text x="398" y="290" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0c4a6e">
            {isAr ? 'حجم القاعدة المضاف (مل)' : 'Added Base Volume (mL)'}
          </text>
          <text x="220" y="160" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0c4a6e" transform="rotate(-90 220 160)">
            pH
          </text>

          <path
            d="M 254 240 C 330 238, 385 232, 396 196 C 400 160, 402 124, 408 92 C 420 76, 480 73, 540 72"
            fill="none"
            stroke="#0d9488"
            strokeWidth="4"
          />
          <line x1="252" y1="158" x2="400" y2="158" stroke="#10b981" strokeDasharray="5 4" strokeWidth="1.5" />
          <line x1="400" y1="158" x2="400" y2="254" stroke="#10b981" strokeDasharray="5 4" strokeWidth="1.5" />
          <circle cx="400" cy="158" r="6" fill="#059669" stroke="#ffffff" strokeWidth="2" />
          <rect x="415" y="136" width="146" height="40" rx="8" fill="#ecfdf5" stroke="#6ee7b7" />
          <text x="488" y="153" textAnchor="middle" fontSize="12" fontWeight="800" fill="#065f46">
            {isAr ? 'نقطة التكافؤ' : 'Equivalence Point'}
          </text>
          <text x="488" y="169" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#047857" direction="ltr">
            {isAr ? '(25 مل ، pH = 7.0)' : '(25 mL, pH = 7.0)'}
          </text>
        </svg>
      );

    case 'uae-environment':
      return (
        <svg
          viewBox="0 0 600 270"
          role="img"
          aria-label={
            isAr
              ? 'نطاقات الرقم الهيدروجيني في مياه الشرب ومياه البحر والتربة في الإمارات'
              : 'pH ranges for drinking water, seawater, and agricultural soil in the UAE'
          }
        >
          <rect width="600" height="270" rx="16" fill="#f8fcff" />
          <text x="300" y="30" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#0f2942">
            {isAr
              ? 'قياسات الرقم الهيدروجيني في التطبيقات البيئية في دولة الإمارات'
              : 'Environmental pH Measurements in UAE Context'}
          </text>
          {[
            {
              y: 58,
              labelAr: 'مياه الشرب الآمنة (تحلية)',
              labelEn: 'Safe Drinking Water (Desalination)',
              range: 'pH 6.5 – 8.5',
              fill: '#0ea5e9',
              x: 250,
            },
            {
              y: 108,
              labelAr: 'مياه الخليج العربي الساحلية',
              labelEn: 'Arabian Gulf Coastal Water',
              range: 'pH 8.0 – 8.3',
              fill: '#0d9488',
              x: 350,
            },
            {
              y: 158,
              labelAr: 'التربة الزراعية الصحراوية',
              labelEn: 'Arid Agricultural Soil',
              range: 'pH 7.2 – 8.3',
              fill: '#d97706',
              x: 315,
            },
            {
              y: 208,
              labelAr: 'الأمطار الحمضية (إنذار بيئي)',
              labelEn: 'Acid Rain (Environmental Alert)',
              range: 'pH < 5.0',
              fill: '#dc2626',
              x: 145,
            },
          ].map(row => (
            <g key={row.labelEn}>
              <rect x="24" y={row.y} width="552" height="38" rx="10" fill="#ffffff" stroke="#bae6fd" />
              <text
                x={isAr ? 562 : 38}
                y={row.y + 24}
                textAnchor={isAr ? 'end' : 'start'}
                fontSize="13"
                fontWeight="800"
                fill="#0f2942"
              >
                {isAr ? row.labelAr : row.labelEn}
              </text>
              <rect x={isAr ? row.x : 435} y={row.y + 8} width="125" height="22" rx="6" fill={row.fill} />
              <text
                x={(isAr ? row.x : 435) + 62}
                y={row.y + 23}
                textAnchor="middle"
                fontSize="12"
                fontWeight="800"
                fill="#ffffff"
                direction="ltr"
              >
                {row.range}
              </text>
            </g>
          ))}
        </svg>
      );
  }
}

export function LessonCoverMedia({ book, lang = 'ar' }: { book: LessonBookSpec; lang?: Lang }) {
  if (book.hasGeneratedWebp) {
    return (
      <img
        src={getLessonCoverUrl(book.coverFile)}
        alt={book.coverAlt}
        referrerPolicy="no-referrer"
      />
    );
  }
  return <LessonDiagramSvg diagramId={book.coverSvgDiagram || 'bronsted-transfer'} forCover lang={lang} />;
}

interface LessonsCatalogProps {
  done: number[];
  lang?: Lang;
  onOpenLesson: (lessonIndex: number) => void;
}

export function LessonsCatalog({ done, lang = 'ar', onOpenLesson }: LessonsCatalogProps) {
  const isAr = lang === 'ar';
  const [savedPages, setSavedPages] = useState<Record<number, number>>({});
  const books = getAllLocalizedLessonBooks(lang);

  useEffect(() => {
    setSavedPages(loadSavedLessonPages());
  }, []);

  return (
    <section className="lessons-shelf-shell" dir={isAr ? 'rtl' : 'ltr'} lang={lang}>
      <div className="lessons-shelf-head">
        <div>
          <h1>{isAr ? 'الكتاب الرقمي المصوّر للدروس' : 'Illustrated Digital Chemistry Book'}</h1>
          <p>
            {isAr
              ? 'تصفّح دروس «عالم الحموض والقواعد» الثمانية كأغلفة كتب مصغّرة، وأكمل القراءة من آخر صفحة توقّفت عندها.'
              : 'Browse all eight lessons of World of Acids & Bases as illustrated book covers and resume right where you left off.'}
          </p>
        </div>
        <div className="lessons-shelf-meta">
          {isAr
            ? `الدروس المكتملة: ${done.length} من ${books.length}`
            : `Completed Lessons: ${done.length} of ${books.length}`}
        </div>
      </div>

      <div className="lesson-shelf-grid">
        {books.map(book => {
          const isCompleted = done.includes(book.index);
          const savedPage = savedPages[book.index] ?? 0;
          const hasBookmark = savedPage > 0;

          return (
            <article key={book.slug} className="lesson-book-card">
              <div className="book-cover-frame">
                <LessonCoverMedia book={book} lang={lang} />
              </div>

              <div className="lesson-book-body">
                <div className="lesson-book-kicker">
                  <span>{book.chapterCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {isCompleted
                      ? isAr
                        ? '✓ مكتمل'
                        : '✓ Completed'
                      : hasBookmark
                        ? isAr
                          ? `محفوظ عند صفحة ${savedPage + 1}`
                          : `Saved at page ${savedPage + 1}`
                        : isAr
                          ? `${book.pages.length} صفحات`
                          : `${book.pages.length} pages`}
                  </span>
                </div>

                <h2 className="lesson-book-title">{book.title}</h2>
                <p className="lesson-book-desc">
                  <ChemText text={book.subtitle} />
                </p>

                <button
                  type="button"
                  className="primary lesson-book-open-btn"
                  onClick={() => onOpenLesson(book.index)}
                >
                  <BookOpen size={17} aria-hidden="true" />
                  <span>
                    {hasBookmark
                      ? isAr
                        ? `افتح الدرس (صفحة ${savedPage + 1})`
                        : `Open Lesson (Page ${savedPage + 1})`
                      : isAr
                        ? 'افتح الدرس'
                        : 'Open Lesson'}
                  </span>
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
    source: AudioSource;
    failed: boolean;
    voiceNotice: string;
    pause: () => void;
    stop: () => void;
  };
  lessonSpeechId: string;
  lessonSpeechScript?: string;
  lessonVoiceTried: boolean;
  onSpeakLesson: () => void;
  onAskTutor: () => void;
  onCompleteLesson: (lessonIndex: number) => void;
  onNavigateAction: (target: LessonActionTarget) => void;
  onStartPathway: (lessonIndex: number) => void;
  onStartQuizStage?: (lessonIndex: number) => void;
  onBackToCatalog: () => void;
  onLessonActivity?: () => void;
  pageRequestKey?: number;
}

export function LessonBookReader({
  lessonIndex,
  done,
  appLang,
  onChangeLang,
  lessonAudio,
  lessonSpeechId,
  lessonSpeechScript = '',
  lessonVoiceTried,
  onSpeakLesson,
  onAskTutor,
  onCompleteLesson,
  onNavigateAction,
  onStartPathway,
  onStartQuizStage,
  onBackToCatalog,
  onLessonActivity,
  pageRequestKey = 0,
}: LessonBookReaderProps) {
  const isAr = appLang === 'ar';
  const book = getLocalizedLessonBook(lessonIndex, appLang);
  const [pageIdx, setPageIdx] = useState<number>(() => loadSavedLessonPages()[book.index] ?? 0);
  const [desktopSpread, setDesktopSpread] = useState(true);
  const [checkSelections, setCheckSelections] = useState<Record<number, number>>({});

  useEffect(() => {
    const saved = loadSavedLessonPages()[book.index] ?? 0;
    setPageIdx(saved);
    saveLessonPage(book.index, saved);
    if (isLabPathwayLesson(book.index)) {
      recordPathwayStage(book.index, 'learn', { learnPage: saved });
    }
    onLessonActivity?.();
  }, [book.index, pageRequestKey]);

  function goToPage(nextPage: number) {
    const clamped = Math.max(0, Math.min(book.pages.length - 1, nextPage));
    setPageIdx(clamped);
    saveLessonPage(book.index, clamped);
    if (isLabPathwayLesson(book.index)) {
      recordPathwayStage(book.index, 'learn', { learnPage: clamped });
    }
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
    <section className="book-reader-shell" dir={isAr ? 'rtl' : 'ltr'} lang={appLang}>
      {/* Top Bar */}
      <div className="book-topbar">
        <div className="book-topbar-left">
          <button type="button" onClick={onBackToCatalog}>
            {isAr ? <ArrowRight size={16} aria-hidden="true" /> : <ArrowLeft size={16} aria-hidden="true" />}
            <span>{isAr ? 'جميع الدروس' : 'All Lessons'}</span>
          </button>
          <div>
            <span className="book-page-tag">{book.chapterCode}</span>
            <h1 className="book-topbar-title">{book.title}</h1>
          </div>
        </div>

        <div className="book-layout-toggle" role="group" aria-label={isAr ? 'تخطيط عرض الصفحات' : 'Page layout'}>
          <button
            type="button"
            className={desktopSpread ? 'active' : ''}
            onClick={() => setDesktopSpread(true)}
          >
            {isAr ? 'صفحتان متقابلتان' : 'Two-Page Spread'}
          </button>
          <button
            type="button"
            className={!desktopSpread ? 'active' : ''}
            onClick={() => setDesktopSpread(false)}
          >
            {isAr ? 'صفحة واحدة' : 'Single Page'}
          </button>
        </div>
      </div>

      {/* Persistent Lesson Audio Bar */}
      <div className="lesson-audio-bar">
        {!isLessonAudioActive ? (
          <button type="button" className="primary audio-btn" onClick={onSpeakLesson}>
            <Volume2 size={18} aria-hidden="true" />
            <span>{isAr ? 'استمع للشرح' : 'Listen to Lesson'}</span>
          </button>
        ) : (
          <>
            <button type="button" className="primary audio-btn" onClick={lessonAudio.pause}>
              {lessonAudio.status === 'paused' ? (
                <>
                  <Play size={16} aria-hidden="true" />
                  <span>{isAr ? 'استئناف' : 'Resume'}</span>
                </>
              ) : (
                <>
                  <Pause size={16} aria-hidden="true" />
                  <span>{isAr ? 'إيقاف مؤقت' : 'Pause'}</span>
                </>
              )}
            </button>
            <button type="button" className="audio-btn" onClick={lessonAudio.stop}>
              <Square size={15} aria-hidden="true" />
              <span>{isAr ? 'إيقاف' : 'Stop'}</span>
            </button>
          </>
        )}
        <button type="button" className="audio-btn" onClick={onSpeakLesson}>
          <RotateCcw size={15} aria-hidden="true" />
          <span>{isAr ? 'إعادة' : 'Replay'}</span>
        </button>

        <div className="lang-segmented" role="group" aria-label={isAr ? 'لغة صوت الدرس' : 'Lesson language'}>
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
          {isAr ? 'اسأل مساعد الكيمياء' : 'Ask Chemistry Tutor'}
        </button>

        {lessonVoiceTried && lessonAudio.source !== 'mp3' && (lessonAudio.voiceNotice || !isAr) && (
          <div className="voice-notice-inline" role="status">
            {lessonAudio.voiceNotice && <div>{lessonAudio.voiceNotice}</div>}
            {!isAr && lessonSpeechScript && (
              <div style={{ marginTop: lessonAudio.voiceNotice ? 6 : 0, fontWeight: 600 }}>
                {lessonSpeechScript}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3-Stage Pathway Progress Bar for Guided Lab Lessons */}
      {isLabPathwayLesson(book.index) && (
        <PathwayStageBar
          lessonTitle={book.title}
          currentStage="learn"
          completedStages={loadPathwayStore().lessons[book.index]?.completedStages}
          lang={appLang}
          onSelectStage={stage => {
            saveLessonPage(book.index, pageIdx);
            if (stage === 'try') {
              markStageDone(book.index, 'learn');
              onStartPathway(book.index);
            } else if (stage === 'check') {
              markStageDone(book.index, 'learn');
              onStartQuizStage?.(book.index);
            }
          }}
        />
      )}

      {/* Mini Table of Contents & Page Number */}
      <div className="book-toc-bar">
        <div className="book-toc-tabs" role="tablist" aria-label={isAr ? 'فهرس صفحات الدرس' : 'Lesson pages index'}>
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
          {isAr ? `صفحة ${pageIdx + 1} من ${book.pages.length}` : `Page ${pageIdx + 1} of ${book.pages.length}`}
        </div>
      </div>

      {/* Book Content Stage */}
      <article key={currentPage.id} className="book-stage">
        {currentPage.kind === 'cover' ? (
          <div className="book-cover-spread">
            <div className="book-inner-cover-art">
              <LessonCoverMedia book={book} lang={appLang} />
            </div>

            <div className="book-cover-info">
              <span className="book-page-tag">
                {book.chapterCode} · {isAr ? 'الغلاف الداخلي' : 'Inside Cover'}
              </span>
              <h2>{currentPage.title}</h2>
              <p className="book-lead">
                <ChemText text={currentPage.lead} />
              </p>
              {currentPage.paragraphs.map((para, i) => (
                <p key={i} className="book-prose">
                  <ChemText text={para} />
                </p>
              ))}

              <div className="book-callout">
                <strong>{isAr ? 'هدف التعلّم:' : 'Learning Goal:'}</strong>
                <p>
                  <ChemText text={book.learningGoal} />
                </p>
              </div>

              {currentPage.highlights && (
                <div className="book-highlights-grid">
                  {currentPage.highlights.map(item => (
                    <div key={item.label} className="book-highlight-cell">
                      <span>
                        <ChemText text={item.label} />
                      </span>
                      <strong>
                        <ChemText text={item.value} />
                      </strong>
                    </div>
                  ))}
                </div>
              )}

              <div className="book-action-links">
                <button type="button" className="primary" onClick={() => goToPage(1)}>
                  <span>{isAr ? 'ابدأ قراءة الفكرة الأساسية' : 'Start Core Idea'}</span>
                  {isAr ? <ArrowLeft size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className={`book-spread-grid${desktopSpread ? '' : ' single-col'}`}>
            {/* Primary Page */}
            <div className="book-page-pane">
              <span className="book-page-tag">
                {book.chapterCode} · {isAr ? `صفحة ${pageIdx + 1}` : `Page ${pageIdx + 1}`} · {currentPage.shortLabel}
              </span>
              <h2>{currentPage.title}</h2>
              <p className="book-lead">
                <ChemText text={currentPage.lead} />
              </p>

              {currentPage.paragraphs.map((para, i) => (
                <p key={i} className="book-prose">
                  <ChemText text={para} />
                </p>
              ))}

              {currentPage.highlights && (
                <div className="book-highlights-grid">
                  {currentPage.highlights.map(item => (
                    <div key={item.label} className="book-highlight-cell">
                      <span>
                        <ChemText text={item.label} />
                      </span>
                      <strong>
                        <ChemText text={item.value} />
                      </strong>
                    </div>
                  ))}
                </div>
              )}

              {currentPage.workedExample && (
                <div className="book-example-steps">
                  <div className="book-example-step">
                    <strong>
                      <ChemText text={currentPage.workedExample.title} />:{' '}
                    </strong>
                    <ChemText text={currentPage.workedExample.given} />
                  </div>
                  {currentPage.workedExample.steps.map((step, i) => (
                    <div key={i} className="book-example-step">
                      <strong>{isAr ? `الخطوة ${i + 1}: ` : `Step ${i + 1}: `}</strong>
                      <ChemText text={step} />
                    </div>
                  ))}
                  <div className="book-example-result">
                    {isAr ? 'النتيجة النهائية: ' : 'Final Result: '}
                    <ChemText text={currentPage.workedExample.result} />
                  </div>
                </div>
              )}

              {currentPage.summaryPoints && (
                <div className="book-example-steps">
                  {currentPage.summaryPoints.map((pt, i) => (
                    <div key={i} className="book-example-step">
                      {i + 1}. <ChemText text={pt} />
                    </div>
                  ))}
                </div>
              )}

              {currentPage.calloutTitle && currentPage.calloutText && (
                <div className="book-callout">
                  <strong>{currentPage.calloutTitle}</strong>
                  <p>
                    <ChemText text={currentPage.calloutText} />
                  </p>
                </div>
              )}
            </div>

            {/* Companion Facing Page */}
            <div className="book-page-pane companion">
              {currentPage.diagram && (
                <>
                  <span className="book-page-tag">{isAr ? 'رسم توضيحي علمي' : 'Scientific Diagram'}</span>
                  <div className="book-diagram-frame">
                    <LessonDiagramSvg diagramId={currentPage.diagram} lang={appLang} />
                  </div>
                </>
              )}

              {currentPage.kind === 'core' && (
                <>
                  <span className="book-page-tag">{isAr ? 'نظرة بصرية للدرس' : 'Visual Overview'}</span>
                  <div className="book-diagram-frame">
                    <LessonDiagramSvg diagramId={book.pages[2]?.diagram || 'everyday-scale'} lang={appLang} />
                  </div>
                </>
              )}

              {currentPage.kind === 'example' && (
                <>
                  <span className="book-page-tag">{isAr ? 'ملصق المثال والتطبيق' : 'Practice Connection'}</span>
                  <div className="book-callout">
                    <strong>{isAr ? 'تطبيق سريع في المختبر الافتراضي' : 'Quick Practice Activity'}</strong>
                    <p>
                      <ChemText text={book.practiceLink.description} />
                    </p>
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
                  <span className="book-page-tag">{isAr ? 'تحقّق من فهمك' : 'Check Your Understanding'}</span>
                  <h3 style={{ margin: 0, fontSize: '18px' }}>
                    <ChemText text={currentPage.checkQuestion.prompt} />
                  </h3>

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
                          <span>
                            <ChemText text={label} />
                          </span>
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
                      <ChemText
                        text={
                          chosenCheck === currentPage.checkQuestion.correctIndex
                            ? currentPage.checkQuestion.feedbackCorrect
                            : currentPage.checkQuestion.feedbackWrong
                        }
                      />
                    </div>
                  )}

                  {(() => {
                    const pathway = LESSON_PATHWAYS[book.index];
                    const completedMap = loadCompletedPathwaySteps();
                    if (!pathway) return null;
                    const pathwayStartedOrDone = pathway.steps.some(
                      (_, sIdx) => completedMap[`${book.index}:${sIdx}`],
                    );
                    return (
                      <div className="book-next-step-card">
                        <div className="book-next-step-head">
                          <strong>{isAr ? 'خطوتك التالية' : 'Your Next Step'}</strong>
                          {pathwayStartedOrDone && (
                            <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#047857' }}>
                              ✓ {isAr ? 'مسار مفعّل' : 'Progress saved'}
                            </span>
                          )}
                        </div>
                        <p>{isAr ? pathway.nextSummaryAr : pathway.nextSummaryEn}</p>
                        <div className="book-action-links">
                          <button
                            type="button"
                            className="primary"
                            onClick={() => {
                              saveLessonPage(book.index, pageIdx);
                              if (isLabPathwayLesson(book.index)) {
                                markStageDone(book.index, 'learn');
                              }
                              onStartPathway(book.index);
                            }}
                          >
                            {pathway.nextIcon === 'game' ? (
                              <Gamepad2 size={17} aria-hidden="true" />
                            ) : (
                              <FlaskConical size={17} aria-hidden="true" />
                            )}
                            <span>{isAr ? pathway.nextButtonLabelAr : pathway.nextButtonLabelEn}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onCompleteLesson(book.index)}
                          >
                            <CheckCircle2 size={17} aria-hidden="true" />
                            <span>
                              {isAlreadyDone
                                ? isAr
                                  ? '✓ تم إتمام الدرس'
                                  : '✓ Lesson Completed'
                                : isAr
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
          {isAr ? <ArrowRight size={16} aria-hidden="true" /> : <ArrowLeft size={16} aria-hidden="true" />}
          <span>{isAr ? 'السابق' : 'Previous'}</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="book-page-counter">
            {isAr ? `صفحة ${pageIdx + 1} من ${book.pages.length}` : `Page ${pageIdx + 1} of ${book.pages.length}`}
          </span>
          {pageIdx > 0 && (
            <button type="button" onClick={() => goToPage(0)}>
              {isAr ? 'العودة للغلاف' : 'Back to Cover'}
            </button>
          )}
        </div>

        {pageIdx < book.pages.length - 1 ? (
          <button
            type="button"
            className="primary"
            onClick={() => goToPage(pageIdx + 1)}
          >
            <span>{isAr ? 'التالي' : 'Next'}</span>
            {isAr ? <ArrowLeft size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
          </button>
        ) : (
          <button
            type="button"
            className="primary"
            onClick={() => onCompleteLesson(book.index)}
          >
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{isAr ? 'أنهيت هذا الدرس ✓' : 'Finish Lesson ✓'}</span>
          </button>
        )}
      </div>
    </section>
  );
}
