import React from 'react';
import type { Lang } from './tutorScience';

export type CharacterVariant = 'welcome' | 'guide' | 'encourage' | 'celebrate';
export type CharacterMood = 'happy' | 'hint' | 'celebrate';

interface Props {
  variant: CharacterVariant;
  mood?: CharacterMood;
  lang?: Lang;
  className?: string;
}

function StudentGirl({ mood = 'happy', waving = false }: { mood?: CharacterMood; waving?: boolean }) {
  return (
    <g>
      {/* Hijab / hair wrap & lab coat */}
      <path d="M44 50c0-20 14-34 32-34s32 14 32 34v34c0 8-7 14-16 14H60c-9 0-16-6-16-14V50z" fill="#0d9488" />
      <path d="M51 47c0-15 11-26 25-26s25 11 25 26v19c0 12-11 21-25 21S51 78 51 66V47z" fill="#fbd7c0" />
      <path d="M51 45c8-11 42-11 50 0-7-15-43-15-50 0z" fill="#0f766e" />
      {/* Safety goggles */}
      <rect x="52" y="47" width="21" height="14" rx="6" fill="#e0f7ff" fillOpacity="0.82" stroke="#0284c7" strokeWidth="2.5" />
      <rect x="79" y="47" width="21" height="14" rx="6" fill="#e0f7ff" fillOpacity="0.82" stroke="#0284c7" strokeWidth="2.5" />
      <path d="M73 53h6" stroke="#0284c7" strokeWidth="2.5" />
      <circle cx="62" cy="54" r="2.6" fill="#0f2942" />
      <circle cx="89" cy="54" r="2.6" fill="#0f2942" />
      <circle cx="63" cy="53" r="0.9" fill="#fff" />
      <circle cx="90" cy="53" r="0.9" fill="#fff" />
      {/* Cheeks & expression */}
      <circle cx="57" cy="63" r="3.4" fill="#fca5a5" opacity="0.55" />
      <circle cx="95" cy="63" r="3.4" fill="#fca5a5" opacity="0.55" />
      {mood === 'hint' ? (
        <path d="M70 69q6-2 12 0" fill="none" stroke="#9a3412" strokeWidth="2.3" strokeLinecap="round" />
      ) : (
        <path d="M68 67q8 8 16 0" fill="none" stroke="#9a3412" strokeWidth="2.4" strokeLinecap="round" />
      )}
      {/* White lab coat */}
      <path d="M40 94c4-11 15-16 36-16s32 5 36 16l7 42H33l7-42z" fill="#ffffff" stroke="#94c6d8" strokeWidth="2.2" />
      <path d="M64 81l12 20 12-20" fill="#d9f7f0" stroke="#7ecdc0" strokeWidth="1.8" />
      <line x1="76" y1="101" x2="76" y2="136" stroke="#bae6fd" strokeWidth="2" />
      <rect x="85" y="106" width="14" height="15" rx="3" fill="#f0fdf9" stroke="#99e2d4" strokeWidth="1.5" />
      {/* Flask or waving arm */}
      {waving ? (
        <g>
          <path d="M40 97c-10-4-17-12-19-23" fill="none" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" />
          <path d="M40 97c-10-4-17-12-19-23" fill="none" stroke="#94c6d8" strokeWidth="2" strokeLinecap="round" />
          <circle cx="20" cy="70" r="6" fill="#fbd7c0" />
        </g>
      ) : (
        <g>
          <path d="M111 98l11 15" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" />
          <circle cx="123" cy="113" r="5.5" fill="#fbd7c0" />
          <path d="M118 93h10l5 18c1 3-1 6-4 6h-12c-3 0-5-3-4-6l5-18z" fill="#e0f7ff" stroke="#0ea5e9" strokeWidth="1.8" />
          <path d="M115 106h16l2 5c1 2-1 4-3 4h-14c-2 0-4-2-3-4l2-5z" fill="#34d399" opacity="0.8" />
        </g>
      )}
    </g>
  );
}

function StudentBoy({ mood = 'happy', pointing = false }: { mood?: CharacterMood; pointing?: boolean }) {
  return (
    <g>
      {/* Hair & head */}
      <path d="M51 44c0-16 11-27 25-27s25 11 25 27v21c0 13-11 22-25 22S51 78 51 65V44z" fill="#f6ccb0" />
      <path d="M49 44c0-18 12-30 27-30 14 0 26 10 27 26-8-7-20-9-30-6-9 2-17 6-24 10z" fill="#1e3a5f" />
      {/* Safety goggles */}
      <rect x="52" y="47" width="21" height="14" rx="6" fill="#e0f7ff" fillOpacity="0.84" stroke="#0ea5e9" strokeWidth="2.5" />
      <rect x="79" y="47" width="21" height="14" rx="6" fill="#e0f7ff" fillOpacity="0.84" stroke="#0ea5e9" strokeWidth="2.5" />
      <path d="M73 53h6" stroke="#0ea5e9" strokeWidth="2.5" />
      <circle cx="62" cy="54" r="2.6" fill="#0f2942" />
      <circle cx="89" cy="54" r="2.6" fill="#0f2942" />
      <circle cx="63" cy="53" r="0.9" fill="#fff" />
      <circle cx="90" cy="53" r="0.9" fill="#fff" />
      <circle cx="57" cy="63" r="3.2" fill="#fca5a5" opacity="0.45" />
      <circle cx="95" cy="63" r="3.2" fill="#fca5a5" opacity="0.45" />
      {mood === 'hint' ? (
        <path d="M69 68q7-3 14 0" fill="none" stroke="#9a3412" strokeWidth="2.3" strokeLinecap="round" />
      ) : (
        <path d="M68 66q8 8 16 0" fill="none" stroke="#9a3412" strokeWidth="2.4" strokeLinecap="round" />
      )}
      {/* White lab coat */}
      <path d="M40 94c4-11 15-16 36-16s32 5 36 16l7 42H33l7-42z" fill="#ffffff" stroke="#94c6d8" strokeWidth="2.2" />
      <path d="M64 81l12 19 12-19" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="1.8" />
      <line x1="76" y1="100" x2="76" y2="136" stroke="#bae6fd" strokeWidth="2" />
      <rect x="53" y="106" width="14" height="15" rx="3" fill="#f0f9ff" stroke="#93c5fd" strokeWidth="1.5" />
      {pointing ? (
        <g>
          <path d="M39 97l-14-14" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" />
          <circle cx="23" cy="81" r="5.5" fill="#f6ccb0" />
          {/* Clipboard */}
          <rect x="96" y="96" width="24" height="30" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.8" />
          <line x1="101" y1="106" x2="115" y2="106" stroke="#0d9488" strokeWidth="2" />
          <line x1="101" y1="113" x2="115" y2="113" stroke="#0284c7" strokeWidth="2" />
          <line x1="101" y1="120" x2="111" y2="120" stroke="#64748b" strokeWidth="2" />
        </g>
      ) : (
        <g>
          <path d="M39 98l-11 14" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" />
          <circle cx="27" cy="113" r="5.5" fill="#f6ccb0" />
        </g>
      )}
    </g>
  );
}

export function LabCharacter({ variant, mood = 'happy', lang = 'ar', className = '' }: Props) {
  const label =
    lang === 'ar'
      ? variant === 'welcome'
        ? 'طالبة وطالب يرتديان معاطف المختبر والنظارات الواقية للترحيب بك'
        : variant === 'guide'
          ? 'طالب مختبر يرتدي النظارات الواقية ويرشدك للخطوات'
          : variant === 'celebrate'
            ? 'طلاب مختبر يحتفلون بإتمام وحدة الحموض والقواعد'
            : 'طالبة مختبر تشجعك أثناء التجربة'
      : variant === 'welcome'
        ? 'Male and female students wearing lab coats and safety goggles welcoming you'
        : variant === 'guide'
          ? 'Lab student wearing goggles guiding you through the steps'
          : variant === 'celebrate'
            ? 'Lab students celebrating unit completion'
            : 'Lab student cheering you on during the experiment';

  if (variant === 'welcome' || variant === 'celebrate') {
    return (
      <svg
        viewBox="0 0 280 150"
        role="img"
        aria-label={label}
        className={`lab-character-svg duo ${className}`}
      >
        <ellipse cx="140" cy="138" rx="118" ry="9" fill="#99e2d4" opacity="0.35" />
        {variant === 'celebrate' && (
          <g aria-hidden="true">
            <circle cx="42" cy="24" r="5" fill="#f472b6" opacity="0.7" />
            <circle cx="242" cy="26" r="5" fill="#38bdf8" opacity="0.7" />
            <path d="M138 14l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z" fill="#fbbf24" />
          </g>
        )}
        <g transform="translate(8, 6)">
          <StudentGirl mood={mood} waving={variant === 'welcome'} />
        </g>
        <g transform="translate(124, 6)">
          <StudentBoy mood={mood} pointing={variant === 'celebrate'} />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 150 148"
      role="img"
      aria-label={label}
      className={`lab-character-svg single ${className}`}
    >
      <ellipse cx="75" cy="138" rx="54" ry="8" fill="#bae6fd" opacity="0.45" />
      {variant === 'guide' ? <StudentBoy mood={mood} pointing /> : <StudentGirl mood={mood} />}
    </svg>
  );
}
