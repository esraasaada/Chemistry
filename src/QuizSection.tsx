import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Expand,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  LESSON_FOCUS_QUIZZES,
  QUIZ_QUESTIONS,
  calculateQuizPercentage,
  getQuizImageUrl,
  type QuizHotspot,
  type QuizQuestionSpec,
} from './quizData';
import { getLocalizedLessonBook } from './lessonsData';
import { ChemText } from './chemFormat';
import { PathwayStageBar } from './PathwayStageBar';
import {
  clearFocusedQuizDraft,
  isLabPathwayLesson,
  loadFocusedQuizDraft,
  loadPathwayStore,
  recordPathwayStage,
  saveFocusedQuizDraft,
} from './pathwayState';
import type { Lang } from './tutorScience';
import { playAudioClip, stopAllSpeech } from './tutorVoice';
import './quiz.css';

type QuizMode = 'practice' | 'graded';

// Deterministic per-question visual order mapping visual slot -> original option index (where 0 is always the answer key).
const OPTION_PERMUTATIONS: number[][] = [
  [1, 0, 2],
  [0, 2, 1],
  [2, 0, 1],
  [1, 2, 0],
  [0, 1, 2],
  [2, 1, 0],
  [1, 0, 2],
  [0, 2, 1],
];

function BronstedDiagram({ lang }: { lang: Lang }) {
  const isAr = lang === 'ar';
  const [focusNode, setFocusNode] = useState<'hcl' | 'h2o' | 'proton' | null>(null);

  return (
    <svg
      className="quiz-svg-stage"
      viewBox="0 0 640 480"
      role="img"
      aria-label={
        isAr
          ? 'رسم جزيئي تفاعلي يوضح انتقال الجسيم الموجب من جزيء حمض الهيدروكلوريك إلى جزيء الماء'
          : 'Interactive molecular diagram showing a positive H+ particle transferring from HCl to water'
      }
    >
      <defs>
        <linearGradient id="qz-bg-bl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f4faff" />
          <stop offset="100%" stopColor="#e4f2fe" />
        </linearGradient>
        <radialGradient id="qz-cl-grad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="65%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#065f46" />
        </radialGradient>
        <radialGradient id="qz-o-grad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="65%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#881337" />
        </radialGradient>
        <radialGradient id="qz-h-grad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#0284c7" />
        </radialGradient>
        <radialGradient id="qz-proton-grad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="60%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </radialGradient>
        <marker id="qz-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
          <path d="M0,1 L9,5 L0,9 Z" fill="#d97706" />
        </marker>
      </defs>

      <rect width="640" height="480" fill="url(#qz-bg-bl)" />
      <rect x="28" y="34" width="272" height="330" rx="22" fill="#ffffff" fillOpacity="0.72" stroke="#bae6fd" strokeWidth="2" />
      <rect x="340" y="34" width="272" height="330" rx="22" fill="#ffffff" fillOpacity="0.72" stroke="#bae6fd" strokeWidth="2" />

      <text x="164" y="68" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0c4a6e">
        {isAr ? 'المتفاعلات (قبل الانتقال)' : 'Reactants (Before Transfer)'}
      </text>
      <text x="476" y="68" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0c4a6e">
        {isAr ? 'النواتج (بعد الانتقال)' : 'Products (After Transfer)'}
      </text>

      {/* HCl on left */}
      <g
        style={{ cursor: 'pointer' }}
        onClick={() => setFocusNode(prev => (prev === 'hcl' ? null : 'hcl'))}
      >
        <circle cx="110" cy="175" r="40" fill="url(#qz-cl-grad)" stroke={focusNode === 'hcl' ? '#0284c7' : 'none'} strokeWidth="4" />
        <text x="110" y="182" textAnchor="middle" fontSize="20" fontWeight="800" fill="#ffffff">Cl</text>
        <circle cx="168" cy="175" r="22" fill="url(#qz-proton-grad)" stroke="#b45309" strokeWidth="2" />
        <text x="168" y="181" textAnchor="middle" fontSize="14" fontWeight="800" fill="#451a03">H⁺</text>
        <text x="135" y="238" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f2942">HCl</text>
      </g>

      {/* H2O on left */}
      <g
        style={{ cursor: 'pointer' }}
        onClick={() => setFocusNode(prev => (prev === 'h2o' ? null : 'h2o'))}
      >
        <circle cx="235" cy="272" r="32" fill="url(#qz-o-grad)" stroke={focusNode === 'h2o' ? '#0284c7' : 'none'} strokeWidth="4" />
        <text x="235" y="279" textAnchor="middle" fontSize="18" fontWeight="800" fill="#ffffff">O</text>
        <circle cx="204" cy="304" r="16" fill="url(#qz-h-grad)" />
        <text x="204" y="309" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0c4a6e">H</text>
        <circle cx="266" cy="304" r="16" fill="url(#qz-h-grad)" />
        <text x="266" y="309" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0c4a6e">H</text>
        <text x="235" y="344" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f2942">H₂O</text>
      </g>

      {/* Transfer arc arrow */}
      <g
        style={{ cursor: 'pointer' }}
        onClick={() => setFocusNode(prev => (prev === 'proton' ? null : 'proton'))}
      >
        <path
          d="M 185 152 Q 315 84 445 190"
          fill="none"
          stroke="#d97706"
          strokeWidth="4.5"
          strokeDasharray="8 6"
          markerEnd="url(#qz-arrow)"
        />
        <rect x="255" y="96" width="130" height="32" rx="10" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
        <text x="320" y="117" textAnchor="middle" fontSize="14" fontWeight="800" fill="#92400e">
          {isAr ? 'انتقال جسيم H⁺' : 'H⁺ Transfer'}
        </text>
      </g>

      {/* Products on right: Cl- and H3O+ */}
      <g>
        <circle cx="404" cy="175" r="40" fill="url(#qz-cl-grad)" />
        <text x="404" y="182" textAnchor="middle" fontSize="19" fontWeight="800" fill="#ffffff">Cl⁻</text>
        <text x="404" y="236" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f2942">Cl⁻</text>

        <circle cx="515" cy="252" r="34" fill="url(#qz-o-grad)" />
        <text x="515" y="259" textAnchor="middle" fontSize="18" fontWeight="800" fill="#ffffff">O</text>
        <circle cx="477" cy="222" r="18" fill="url(#qz-proton-grad)" stroke="#b45309" strokeWidth="2" />
        <text x="477" y="227" textAnchor="middle" fontSize="11" fontWeight="800" fill="#451a03">H⁺</text>
        <circle cx="484" cy="288" r="16" fill="url(#qz-h-grad)" />
        <text x="484" y="293" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0c4a6e">H</text>
        <circle cx="546" cy="288" r="16" fill="url(#qz-h-grad)" />
        <text x="546" y="293" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0c4a6e">H</text>
        <text x="515" y="334" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f2942">H₃O⁺</text>
      </g>

      {/* Interactive caption box at bottom */}
      <rect x="28" y="384" width="584" height="64" rx="14" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.5" />
      <text x="320" y="413" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#0c4a6e">
        {focusNode === 'hcl'
          ? isAr
            ? 'جزيء HCl يرتبط ببروتون H⁺ قبل انطلاقه نحو الماء'
            : 'HCl molecule releases its H⁺ particle toward water'
          : focusNode === 'h2o'
            ? isAr
              ? 'جزيء الماء H₂O يرتبط بالجسيم المنتقل ليصبح H₃O⁺'
              : 'Water H₂O binds the incoming H⁺ to form H₃O⁺'
            : focusNode === 'proton'
              ? isAr
                ? 'ينتقل البروتون H⁺ من HCl إلى H₂O في التفاعل'
                : 'The H⁺ particle moves from HCl to H₂O'
              : isAr
                ? 'انقر على الجزيئات لاستكشاف مسار الجسيم H⁺ في النموذج'
                : 'Tap any molecule above to inspect how H⁺ moves'}
      </text>
      <text x="320" y="435" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#475569">
        {isAr ? 'HCl + H₂O ⇌ Cl⁻ + H₃O⁺' : 'HCl + H₂O ⇌ Cl⁻ + H₃O⁺'}
      </text>
    </svg>
  );
}

function StrongAcidDiagram({ lang }: { lang: Lang }) {
  const isAr = lang === 'ar';
  const [inspectMode, setInspectMode] = useState<'all' | 'h3o' | 'cl'>('all');

  const ionPairs: { hx: number; hy: number; cx: number; cy: number }[] = [
    { hx: 205, hy: 185, cx: 268, cy: 235 },
    { hx: 342, hy: 170, cx: 412, cy: 215 },
    { hx: 245, hy: 295, cx: 325, cy: 332 },
    { hx: 392, hy: 292, cx: 432, cy: 342 },
  ];

  return (
    <svg
      className="quiz-svg-stage"
      viewBox="0 0 640 480"
      role="img"
      aria-label={
        isAr
          ? 'نموذج جزيئي لكأس محلول مائي من حمض الهيدروكلوريك تظهر فيه الجسيمات متفككة إلى أيونات موجبة وسالبة'
          : 'Molecular beaker diagram of aqueous HCl showing dissociated H3O+ and Cl- ions'
      }
    >
      <defs>
        <linearGradient id="qz-bg-sa" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8fcff" />
          <stop offset="100%" stopColor="#e0f2fe" />
        </linearGradient>
        <linearGradient id="qz-liquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.34" />
        </linearGradient>
        <radialGradient id="qz-ion-pos" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="70%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#9f1239" />
        </radialGradient>
        <radialGradient id="qz-ion-neg" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="70%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#115e59" />
        </radialGradient>
      </defs>

      <rect width="640" height="480" fill="url(#qz-bg-sa)" />

      {/* 3D-styled glass beaker */}
      <path
        d="M 155 110 L 485 110 L 470 365 Q 468 386 446 386 L 194 386 Q 172 386 170 365 Z"
        fill="#ffffff"
        fillOpacity="0.72"
        stroke="#0284c7"
        strokeWidth="3.5"
      />
      <path
        d="M 164 152 L 476 152 L 465 362 Q 463 378 444 378 L 196 378 Q 177 378 175 362 Z"
        fill="url(#qz-liquid)"
      />
      <ellipse cx="320" cy="110" rx="165" ry="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
      <ellipse cx="320" cy="152" rx="156" ry="11" fill="#7dd3fc" fillOpacity="0.4" />

      {/* Dissociated ions */}
      {ionPairs.map((pair, idx) => (
        <g key={idx}>
          <g opacity={inspectMode === 'cl' ? 0.25 : 1}>
            <circle cx={pair.hx} cy={pair.hy} r="23" fill="url(#qz-ion-pos)" />
            <text x={pair.hx} y={pair.hy + 6} textAnchor="middle" fontSize="14" fontWeight="800" fill="#ffffff">
              H₃O⁺
            </text>
          </g>
          <g opacity={inspectMode === 'h3o' ? 0.25 : 1}>
            <circle cx={pair.cx} cy={pair.cy} r="23" fill="url(#qz-ion-neg)" />
            <text x={pair.cx} y={pair.cy + 6} textAnchor="middle" fontSize="14" fontWeight="800" fill="#ffffff">
              Cl⁻
            </text>
          </g>
        </g>
      ))}

      {/* Interactive legend */}
      <g style={{ cursor: 'pointer' }} onClick={() => setInspectMode(prev => (prev === 'h3o' ? 'all' : 'h3o'))}>
        <rect
          x="52"
          y="406"
          width="175"
          height="52"
          rx="12"
          fill={inspectMode === 'h3o' ? '#ffe4e6' : '#ffffff'}
          stroke="#e11d48"
          strokeWidth="2"
        />
        <circle cx="80" cy="432" r="13" fill="url(#qz-ion-pos)" />
        <text x="155" y="437" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#881337">
          {isAr ? 'أيونات H₃O⁺ (4)' : 'H₃O⁺ Ions (4)'}
        </text>
      </g>

      <g style={{ cursor: 'pointer' }} onClick={() => setInspectMode(prev => (prev === 'cl' ? 'all' : 'cl'))}>
        <rect
          x="240"
          y="406"
          width="165"
          height="52"
          rx="12"
          fill={inspectMode === 'cl' ? '#ccfbf1' : '#ffffff'}
          stroke="#0d9488"
          strokeWidth="2"
        />
        <circle cx="268" cy="432" r="13" fill="url(#qz-ion-neg)" />
        <text x="338" y="437" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#115e59">
          {isAr ? 'أيونات Cl⁻ (4)' : 'Cl⁻ Ions (4)'}
        </text>
      </g>

      <g style={{ cursor: 'pointer' }} onClick={() => setInspectMode('all')}>
        <rect x="418" y="406" width="170" height="52" rx="12" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
        <text x="503" y="429" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0f2942">
          {isAr ? 'جزيئات HCl غير متفككة' : 'Intact HCl molecules'}
        </text>
        <text x="503" y="447" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#0369a1">
          {isAr ? '0 جزيء متبقٍ' : '0 remaining'}
        </text>
      </g>
    </svg>
  );
}

function QuizSvgVisual({ type, lang }: { type?: 'bronsted' | 'strong-acid'; lang: Lang }) {
  if (type === 'bronsted') return <BronstedDiagram lang={lang} />;
  return <StrongAcidDiagram lang={lang} />;
}

interface QuizVisualStageProps {
  q: QuizQuestionSpec;
  lang: Lang;
  activeHotspot: QuizHotspot | null;
  onSelectHotspot: (spot: QuizHotspot) => void;
  onOpenZoom: () => void;
}

function QuizVisualStage({ q, lang, activeHotspot, onSelectHotspot, onOpenZoom }: QuizVisualStageProps) {
  const isAr = lang === 'ar';

  return (
    <figure className="quiz-media-box" style={{ margin: 0 }}>
      <div className="quiz-media-frame">
        {q.hasGeneratedWebp ? (
          <img
            src={getQuizImageUrl(q.imageFile)}
            alt={isAr ? q.altAr : q.altEn}
            referrerPolicy="no-referrer"
          />
        ) : (
          <QuizSvgVisual type={q.svgDiagram} lang={lang} />
        )}

        <button
          type="button"
          className="quiz-zoom-btn"
          onClick={onOpenZoom}
          aria-label={isAr ? 'تكبير الصورة' : 'Zoom image'}
        >
          <Expand size={15} aria-hidden="true" />
          <span>{isAr ? 'تكبير الصورة' : 'Zoom'}</span>
        </button>

        {q.hotspots?.map(spot => {
          const active = activeHotspot?.id === spot.id;
          return (
            <button
              key={spot.id}
              type="button"
              className={`quiz-hotspot-pin${active ? ' active' : ''}`}
              style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
              onClick={() => onSelectHotspot(spot)}
            >
              <span>{isAr ? spot.labelAr : spot.labelEn}</span>
            </button>
          );
        })}
      </div>

      <figcaption className="quiz-data-strip">
        {q.overlayBadges.map((badge, idx) => (
          <span key={idx}>
            <ChemText text={isAr ? badge.ar : badge.en} />
          </span>
        ))}
      </figcaption>

      {activeHotspot && (
        <div className="quiz-hotspot-note">
          {isAr ? activeHotspot.detailAr : activeHotspot.detailEn}
        </div>
      )}
    </figure>
  );
}

interface QuizViewProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  answers: Record<number, number>;
  onSelectAnswer: (qIndex: number, optionIndex: number) => void;
  onFinish: () => void;
  onReset: () => void;
  focusedLessonIndex?: number | null;
  onReturnToLesson?: () => void;
  onReviewLessonPage?: (lessonIndex: number, pageIndex: number) => void;
  onOpenTryLab?: (lessonIndex: number) => void;
  onSwitchToFullQuiz?: () => void;
  onCompleteFocusedQuiz?: (lessonIndex: number) => void;
}

export function QuizView({
  lang,
  onLangChange,
  answers,
  onSelectAnswer,
  onFinish,
  onReset,
  focusedLessonIndex = null,
  onReturnToLesson,
  onReviewLessonPage,
  onOpenTryLab,
  onSwitchToFullQuiz,
  onCompleteFocusedQuiz,
}: QuizViewProps) {
  const isAr = lang === 'ar';
  const isFocused = typeof focusedLessonIndex === 'number' && Boolean(LESSON_FOCUS_QUIZZES[focusedLessonIndex]);
  const focusedBook = isFocused ? getLocalizedLessonBook(focusedLessonIndex!, lang) : null;
  const questionList = isFocused ? LESSON_FOCUS_QUIZZES[focusedLessonIndex!] : QUIZ_QUESTIONS;

  const initialDraft =
    typeof focusedLessonIndex === 'number' && LESSON_FOCUS_QUIZZES[focusedLessonIndex]
      ? loadFocusedQuizDraft(focusedLessonIndex)
      : null;

  const [mode, setMode] = useState<QuizMode>('practice');
  const [focusedAnswers, setFocusedAnswers] = useState<Record<number, number>>(() => initialDraft?.answers ?? {});
  const [currentIdx, setCurrentIdx] = useState(() =>
    initialDraft ? Math.max(0, Math.min(questionList.length - 1, initialDraft.currentIdx)) : 0,
  );
  const [showReview, setShowReview] = useState(() => Boolean(initialDraft?.showReview));
  const [muted, setMuted] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [activeHotspots, setActiveHotspots] = useState<Record<number, QuizHotspot | null>>({});
  const playedEventRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (typeof focusedLessonIndex === 'number' && LESSON_FOCUS_QUIZZES[focusedLessonIndex]) {
      const savedDraft = loadFocusedQuizDraft(focusedLessonIndex);
      const maxLen = LESSON_FOCUS_QUIZZES[focusedLessonIndex].length;
      setCurrentIdx(savedDraft ? Math.max(0, Math.min(maxLen - 1, savedDraft.currentIdx)) : 0);
      setShowReview(Boolean(savedDraft?.showReview));
      setFocusedAnswers(savedDraft?.answers ?? {});
      if (isLabPathwayLesson(focusedLessonIndex)) {
        recordPathwayStage(focusedLessonIndex, 'check');
      }
    } else {
      setCurrentIdx(0);
      setShowReview(false);
      setFocusedAnswers({});
    }
    setActiveHotspots({});
    playedEventRef.current.clear();
  }, [focusedLessonIndex]);

  useEffect(() => {
    if (!isFocused || typeof focusedLessonIndex !== 'number') return;
    saveFocusedQuizDraft(focusedLessonIndex, {
      answers: focusedAnswers,
      currentIdx,
      showReview,
    });
  }, [isFocused, focusedLessonIndex, focusedAnswers, currentIdx, showReview]);

  const effectiveMode: QuizMode = isFocused ? 'practice' : mode;
  const activeAnswers = isFocused ? focusedAnswers : answers;
  const totalQuestions = questionList.length;
  const q = questionList[currentIdx] || questionList[0];
  const answeredCount = questionList.filter((_, i) => activeAnswers[i] !== undefined).length;
  const progressFraction = (currentIdx + 1) / totalQuestions;
  const permutation = OPTION_PERMUTATIONS[currentIdx % OPTION_PERMUTATIONS.length] ?? [0, 1, 2];

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen]);

  function triggerQuizAudio(clipId: 'encourage-correct' | 'encourage-complete' | 'hint-ph' | 'hint-titrate', dedupeKey: string) {
    if (muted) return;
    if (playedEventRef.current.has(dedupeKey)) return;
    playedEventRef.current.add(dedupeKey);
    playAudioClip(clipId, lang, 1, { id: `quiz-${dedupeKey}`, playbackRate: 1 });
  }

  function handleOptionSelect(originalOptIndex: number) {
    if (isFocused) {
      const nextFocused = { ...focusedAnswers, [currentIdx]: originalOptIndex };
      setFocusedAnswers(nextFocused);
      if (
        focusedLessonIndex !== null &&
        questionList.every((item, idx) => nextFocused[idx] === item.correctIndex)
      ) {
        onCompleteFocusedQuiz?.(focusedLessonIndex);
      }
    } else {
      onSelectAnswer(currentIdx, originalOptIndex);
    }

    if (effectiveMode !== 'practice') return;

    const isCorrect = originalOptIndex === q.correctIndex;
    if (isCorrect) {
      const clipId = currentIdx === totalQuestions - 1 ? 'encourage-complete' : 'encourage-correct';
      triggerQuizAudio(clipId, `ok-${q.id}`);
    } else {
      triggerQuizAudio(q.hintAudioClip, `hint-${q.id}-${originalOptIndex}`);
    }
  }

  function handleHotspotClick(spot: QuizHotspot) {
    setActiveHotspots(prev => ({ ...prev, [currentIdx]: spot }));
    if (spot.mapsToOptionIndex !== undefined) {
      handleOptionSelect(spot.mapsToOptionIndex);
    }
  }

  function toggleMute() {
    setMuted(prev => {
      const next = !prev;
      if (next) stopAllSpeech();
      return next;
    });
  }

  function switchQuestion(nextIdx: number) {
    setShowReview(false);
    setZoomOpen(false);
    setCurrentIdx(Math.max(0, Math.min(totalQuestions - 1, nextIdx)));
  }

  function handleResetAll() {
    stopAllSpeech();
    playedEventRef.current.clear();
    setActiveHotspots({});
    setShowReview(false);
    setCurrentIdx(0);
    if (isFocused && typeof focusedLessonIndex === 'number') {
      clearFocusedQuizDraft(focusedLessonIndex);
      setFocusedAnswers({});
    } else {
      onReset();
    }
  }

  const selectedOriginal = activeAnswers[currentIdx];
  const hasSelection = selectedOriginal !== undefined;
  const practiceIsCorrect = effectiveMode === 'practice' && hasSelection && selectedOriginal === q.correctIndex;
  const practiceIsWrong = effectiveMode === 'practice' && hasSelection && selectedOriginal !== q.correctIndex;
  const focusedCorrectCount = isFocused
    ? questionList.filter((item, idx) => activeAnswers[idx] === item.correctIndex).length
    : 0;

  return (
    <section className="quiz-shell" dir={isAr ? 'rtl' : 'ltr'} lang={lang}>
      {/* Top Toolbar */}
      <div className="quiz-header-card">
        <div>
          <h1>
            {isFocused && focusedBook
              ? isAr
                ? `اختبر فهمك: ${focusedBook.title}`
                : `Check Understanding: ${focusedBook.title}`
              : isAr
                ? 'الاختبار التفاعلي المصوّر'
                : 'Interactive Visual Quiz'}
          </h1>
          <p>
            {isFocused
              ? isAr
                ? 'أسئلة مركّزة مرتبطة بالدرس وتجربته العملية مع تغذية راجعة فورية، ويمكنك العودة للدرس في أي وقت.'
                : 'Lesson-focused practice questions with instant feedback; return to your lesson page anytime.'
              : isAr
                ? 'اقرأ المعطيات في كل شكل علمي بعناية واختر الإجابة المناسبة، ثم راجع إجاباتك قبل تسليم النتيجة.'
                : 'Read the data in each 3D science visual, choose your answer, and review before submitting.'}
          </p>
        </div>

        <div className="quiz-toolbar">
          {isFocused ? (
            <>
              {onReturnToLesson && (
                <button
                  type="button"
                  onClick={() => {
                    stopAllSpeech();
                    onReturnToLesson();
                  }}
                >
                  {isAr ? <ArrowRight size={16} aria-hidden="true" /> : <ArrowLeft size={16} aria-hidden="true" />}
                  <span>{isAr ? 'العودة إلى الدرس' : 'Return to Lesson'}</span>
                </button>
              )}
              {onSwitchToFullQuiz && (
                <button
                  type="button"
                  onClick={() => {
                    stopAllSpeech();
                    onSwitchToFullQuiz();
                  }}
                >
                  <span>{isAr ? 'الاختبار الشامل (8 أسئلة)' : 'Full Quiz (8 Questions)'}</span>
                </button>
              )}
            </>
          ) : (
            <div className="quiz-mode-switch" role="group" aria-label={isAr ? 'وضع الاختبار' : 'Quiz Mode'}>
              <button
                type="button"
                className={mode === 'practice' ? 'active' : ''}
                onClick={() => {
                  setMode('practice');
                  setShowReview(false);
                }}
              >
                {isAr ? 'وضع التدريب' : 'Practice Mode'}
              </button>
              <button
                type="button"
                className={mode === 'graded' ? 'active' : ''}
                onClick={() => setMode('graded')}
              >
                {isAr ? 'الاختبار المقوّم' : 'Graded Quiz'}
              </button>
            </div>
          )}

          <div className="quiz-mode-switch" role="group" aria-label={isAr ? 'لغة الاختبار' : 'Language'}>
            <button
              type="button"
              className={lang === 'ar' ? 'active' : ''}
              onClick={() => onLangChange('ar')}
            >
              العربية
            </button>
            <button
              type="button"
              className={lang === 'en' ? 'active' : ''}
              onClick={() => onLangChange('en')}
            >
              English
            </button>
          </div>

          <button type="button" onClick={toggleMute} aria-label={isAr ? 'تبديل الصوت' : 'Toggle audio'}>
            {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
            <span>{muted ? (isAr ? 'كتم الصوت' : 'Muted') : isAr ? 'الصوت مفعّل' : 'Audio On'}</span>
          </button>

          <button type="button" onClick={handleResetAll}>
            <RotateCcw size={16} aria-hidden="true" />
            <span>{isAr ? 'إعادة البدء' : 'Restart'}</span>
          </button>
        </div>
      </div>

      {/* 3-Stage Pathway Progress Bar for Guided Lab Quizzes */}
      {isFocused && focusedLessonIndex !== null && isLabPathwayLesson(focusedLessonIndex) && (
        <PathwayStageBar
          lessonTitle={focusedBook?.title}
          currentStage="check"
          completedStages={loadPathwayStore().lessons[focusedLessonIndex]?.completedStages}
          lang={lang}
          onSelectStage={stage => {
            stopAllSpeech();
            if (stage === 'learn') onReturnToLesson?.();
            if (stage === 'try') onOpenTryLab?.(focusedLessonIndex);
          }}
        />
      )}

      {/* Progress & Question Stepper */}
      <div className="quiz-progress-panel">
        <div className="quiz-progress-top">
          <span>
            {isAr
              ? `السؤال ${currentIdx + 1} من ${totalQuestions}`
              : `Question ${currentIdx + 1} of ${totalQuestions}`}
          </span>
          <span>
            {isAr
              ? `أُجيب عن ${answeredCount} من ${totalQuestions}`
              : `Answered ${answeredCount} of ${totalQuestions}`}
          </span>
        </div>

        <div className="quiz-bar-track" role="progressbar" aria-valuenow={currentIdx + 1} aria-valuemin={1} aria-valuemax={totalQuestions}>
          <div className="quiz-bar-fill" style={{ transform: `scaleX(${progressFraction})` }} />
        </div>

        <div className="quiz-stepper-dots">
          {questionList.map((item, idx) => {
            const isCurrent = !showReview && idx === currentIdx;
            const isAnswered = activeAnswers[idx] !== undefined;
            return (
              <button
                key={item.id}
                type="button"
                className={`quiz-step-dot${isCurrent ? ' current' : isAnswered ? ' answered' : ''}`}
                onClick={() => switchQuestion(idx)}
                aria-label={isAr ? `الانتقال إلى السؤال ${idx + 1}` : `Go to question ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
          <button
            type="button"
            className={`quiz-step-dot${showReview ? ' current' : ''}`}
            onClick={() => setShowReview(true)}
            style={{ paddingInline: '12px' }}
          >
            {isFocused ? (isAr ? 'النتيجة' : 'Summary') : isAr ? 'المراجعة' : 'Review'}
          </button>
        </div>
      </div>

      {/* Main Content: Review / Focused Summary OR Single Question Stage */}
      {showReview ? (
        isFocused ? (
          <div className="quiz-review-card">
            <h2 style={{ marginTop: 0 }}>
              {isAr
                ? `ملخّص «اختبر فهمك»: ${focusedCorrectCount} من ${totalQuestions} صحيحة`
                : `Focus Check Summary: ${focusedCorrectCount} / ${totalQuestions} correct`}
            </h2>
            <p style={{ margin: '0 0 14px', opacity: 0.88 }}>
              {focusedCorrectCount === totalQuestions
                ? isAr
                  ? 'أحسنت! أتقنت أسئلة هذا الدرس ويمكنك العودة إليه أو الانتقال للاختبار الشامل لاحقًا.'
                  : 'Well done! You mastered this lesson check and can return to your lesson or open the full quiz.'
                : isAr
                  ? 'يمكنك الضغط على أي بطاقة لتعديل إجابتك أو العودة إلى الدرس لمراجعة الشرح.'
                  : 'Click any card to review your answer, or return to the lesson anytime.'}
            </p>

            <div className="quiz-review-grid">
              {questionList.map((item, idx) => {
                const chosenIdx = activeAnswers[idx];
                const isRight = chosenIdx === item.correctIndex;
                const chosenLabel =
                  chosenIdx === undefined
                    ? isAr
                      ? 'لم يتم الاختيار بعد'
                      : 'Not answered yet'
                    : isAr
                      ? item.optionsAr[chosenIdx]
                      : item.optionsEn[chosenIdx];
                return (
                  <div key={item.id} className={`quiz-review-item-wrap${!isRight ? ' needs-review' : ''}`}>
                    <button
                      type="button"
                      className={`quiz-review-item${chosenIdx === undefined || !isRight ? ' missing' : ''}`}
                      onClick={() => switchQuestion(idx)}
                    >
                      <strong style={{ fontSize: '13.5px' }}>
                        {idx + 1}. {isAr ? item.topicAr : item.topicEn} {isRight ? '✓' : '✗'}
                      </strong>
                      <span style={{ fontSize: '14px', fontWeight: 700 }}>
                        <ChemText text={chosenLabel} />
                      </span>
                    </button>
                    {!isRight &&
                      focusedLessonIndex !== null &&
                      typeof item.reviewPageIndex === 'number' &&
                      onReviewLessonPage && (
                        <button
                          type="button"
                          className="quiz-remediation-btn"
                          onClick={() => {
                            stopAllSpeech();
                            onReviewLessonPage(focusedLessonIndex, item.reviewPageIndex!);
                          }}
                        >
                          <span>
                            {isAr
                              ? `مراجعة المفهوم: ${item.reviewConceptAr || 'شرح الدرس'} (صفحة ${item.reviewPageIndex + 1})`
                              : `Review: ${item.reviewConceptEn || 'Lesson concept'} (Page ${item.reviewPageIndex + 1})`}
                          </span>
                        </button>
                      )}
                  </div>
                );
              })}
            </div>

            <div className="quiz-nav-row">
              {onReturnToLesson && (
                <button
                  type="button"
                  className="primary"
                  onClick={() => {
                    stopAllSpeech();
                    if (focusedLessonIndex !== null) {
                      onCompleteFocusedQuiz?.(focusedLessonIndex);
                    }
                    onReturnToLesson();
                  }}
                >
                  {isAr ? <ArrowRight size={16} aria-hidden="true" /> : <ArrowLeft size={16} aria-hidden="true" />}
                  <span>{isAr ? 'العودة إلى الدرس' : 'Return to Lesson'}</span>
                </button>
              )}
              {onSwitchToFullQuiz && (
                <button
                  type="button"
                  onClick={() => {
                    stopAllSpeech();
                    onSwitchToFullQuiz();
                  }}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>{isAr ? 'الانتقال إلى الاختبار الشامل (8 أسئلة)' : 'Go to Full Exam (8 Questions)'}</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="quiz-review-card">
            <h2 style={{ marginTop: 0 }}>
              {isAr ? 'مراجعة الإجابات قبل التسليم' : 'Review Answers Before Submitting'}
            </h2>
            <p style={{ margin: '0 0 12px', opacity: 0.85 }}>
              {answeredCount < totalQuestions
                ? isAr
                  ? `تبقّى ${totalQuestions - answeredCount} سؤال لم تُجب عنه بعد. يمكنك النقر على أي بطاقة لتعديل إجابتك قبل التسليم.`
                  : `${totalQuestions - answeredCount} question(s) are still unanswered. Click any card below to revise before submitting.`
                : isAr
                  ? 'أجبت عن جميع الأسئلة. راجع اختياراتك ثم اضغط تسليم لعرض النتيجة.'
                  : 'All questions are answered. Review your choices and submit to grade.'}
            </p>

            <div className="quiz-review-grid">
              {questionList.map((item, idx) => {
                const chosenIdx = activeAnswers[idx];
                const isMissing = chosenIdx === undefined;
                const chosenLabel =
                  chosenIdx === undefined
                    ? isAr
                      ? 'لم يتم الاختيار بعد'
                      : 'Not answered yet'
                    : isAr
                      ? item.optionsAr[chosenIdx]
                      : item.optionsEn[chosenIdx];
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`quiz-review-item${isMissing ? ' missing' : ''}`}
                    onClick={() => switchQuestion(idx)}
                  >
                    <strong style={{ fontSize: '13.5px' }}>
                      {idx + 1}. {isAr ? item.topicAr : item.topicEn}
                    </strong>
                    <span style={{ fontSize: '14px', fontWeight: 700 }}>{chosenLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="quiz-nav-row">
              <button type="button" onClick={() => setShowReview(false)}>
                {isAr ? <ArrowRight size={16} aria-hidden="true" /> : <ArrowLeft size={16} aria-hidden="true" />}
                <span>{isAr ? 'العودة إلى الأسئلة' : 'Back to Questions'}</span>
              </button>

              <button type="button" className="primary" onClick={onFinish}>
                <CheckCircle2 size={17} aria-hidden="true" />
                <span>{isAr ? 'تسليم الاختبار وعرض النتيجة' : 'Submit & Grade Quiz'}</span>
              </button>
            </div>
          </div>
        )
      ) : (
        <article key={q.id} className="quiz-stage-card">
          <QuizVisualStage
            q={q}
            lang={lang}
            activeHotspot={activeHotspots[currentIdx] || null}
            onSelectHotspot={handleHotspotClick}
            onOpenZoom={() => setZoomOpen(true)}
          />

          <div className="quiz-question-col">
            <div className="quiz-topic-line">
              {isAr ? `المحور: ${q.topicAr}` : `Topic: ${q.topicEn}`}
            </div>

            <h2 className="quiz-question-title">
              {currentIdx + 1}. <ChemText text={isAr ? q.promptAr : q.promptEn} />
            </h2>

            <div className="quiz-options-list" role="radiogroup" aria-label={isAr ? q.promptAr : q.promptEn}>
              {permutation.map(origIdx => {
                const label = isAr ? q.optionsAr[origIdx] : q.optionsEn[origIdx];
                const isSelected = selectedOriginal === origIdx;
                let stateClass = '';
                if (isSelected) {
                  if (effectiveMode === 'practice') {
                    stateClass = origIdx === q.correctIndex ? ' practice-correct' : ' practice-wrong';
                  } else {
                    stateClass = ' selected';
                  }
                }
                return (
                  <button
                    key={origIdx}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`quiz-option-btn${stateClass}`}
                    onClick={() => handleOptionSelect(origIdx)}
                  >
                    <span>
                      <ChemText text={label} />
                    </span>
                    {effectiveMode === 'practice' && isSelected && origIdx === q.correctIndex && (
                      <CheckCircle2 size={18} aria-hidden="true" />
                    )}
                    {effectiveMode === 'practice' && isSelected && origIdx !== q.correctIndex && (
                      <CircleAlert size={18} aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Practice feedback only (never shown in Graded Mode until submission) */}
            {practiceIsCorrect && (
              <div className="quiz-feedback-box ok" role="status">
                <Sparkles size={16} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} aria-hidden="true" />
                <ChemText text={isAr ? `أحسنت! ${q.explainAr}` : `Great job! ${q.explainEn}`} />
              </div>
            )}

            {practiceIsWrong && (
              <div className="quiz-feedback-box retry" role="status">
                <div>
                  <ChemText text={isAr ? `تلميح علمي: ${q.hintAr}` : `Scientific Hint: ${q.hintEn}`} />
                </div>
                {isFocused &&
                  focusedLessonIndex !== null &&
                  typeof q.reviewPageIndex === 'number' &&
                  onReviewLessonPage && (
                    <div className="quiz-remediation-card">
                      <span>
                        {isAr
                          ? 'تحتاج مراجعة سريعة؟ ارجع مباشرة إلى صفحة المفهوم:'
                          : 'Need a quick refresher? Jump straight to the concept page:'}
                      </span>
                      <button
                        type="button"
                        className="quiz-remediation-btn"
                        onClick={() => {
                          stopAllSpeech();
                          onReviewLessonPage(focusedLessonIndex, q.reviewPageIndex!);
                        }}
                      >
                        <ChemText
                          text={
                            isAr
                              ? `مراجعة «${q.reviewConceptAr || 'المفهوم'}» (صفحة ${q.reviewPageIndex + 1})`
                              : `Review "${q.reviewConceptEn || 'Concept'}" (Page ${q.reviewPageIndex + 1})`
                          }
                        />
                      </button>
                    </div>
                  )}
              </div>
            )}

            <div className="quiz-nav-row">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => switchQuestion(currentIdx - 1)}
              >
                {isAr ? <ArrowRight size={16} aria-hidden="true" /> : <ArrowLeft size={16} aria-hidden="true" />}
                <span>{isAr ? 'السؤال السابق' : 'Previous'}</span>
              </button>

              {currentIdx < totalQuestions - 1 ? (
                <button
                  type="button"
                  className="primary"
                  onClick={() => switchQuestion(currentIdx + 1)}
                >
                  <span>{isAr ? 'السؤال التالي' : 'Next Question'}</span>
                  {isAr ? <ArrowLeft size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
                </button>
              ) : (
                <button
                  type="button"
                  className="primary"
                  onClick={() => setShowReview(true)}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>
                    {isFocused
                      ? isAr
                        ? 'عرض ملخّص فهمي'
                        : 'View Check Summary'
                      : isAr
                        ? 'مراجعة الإجابات وتسليم الاختبار'
                        : 'Review & Submit'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </article>
      )}

      {/* Accessible Zoom Modal */}
      {zoomOpen && (
        <div
          className="quiz-zoom-modal"
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? 'معاينة مكبّرة للشكل العلمي' : 'Zoomed Science Visual'}
          onClick={() => setZoomOpen(false)}
        >
          <div className="quiz-zoom-dialog" onClick={e => e.stopPropagation()}>
            <div className="quiz-zoom-head">
              <strong>
                {currentIdx + 1}. {isAr ? q.topicAr : q.topicEn}
              </strong>
              <button type="button" onClick={() => setZoomOpen(false)} aria-label={isAr ? 'إغلاق' : 'Close'}>
                <X size={16} aria-hidden="true" />
                <span>{isAr ? 'إغلاق' : 'Close'}</span>
              </button>
            </div>
            <div className="quiz-zoom-content">
              {q.hasGeneratedWebp ? (
                <img
                  src={getQuizImageUrl(q.imageFile)}
                  alt={isAr ? q.altAr : q.altEn}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <QuizSvgVisual type={q.svgDiagram} lang={lang} />
              )}
              <div className="quiz-data-strip">
                {q.overlayBadges.map((badge, idx) => (
                  <span key={idx}>{isAr ? badge.ar : badge.en}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

interface QuizResultsViewProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  answers: Record<number, number>;
  score: number;
  onRetake: () => void;
}

export function QuizResultsView({ lang, onLangChange, answers, score, onRetake }: QuizResultsViewProps) {
  const isAr = lang === 'ar';
  const celebrationPlayedRef = useRef(false);
  const computedCount = QUIZ_QUESTIONS.filter((q, idx) => answers[idx] === q.correctIndex).length;
  const displayScore = score || calculateQuizPercentage(answers);

  useEffect(() => {
    if (displayScore >= 60 && !celebrationPlayedRef.current) {
      celebrationPlayedRef.current = true;
      playAudioClip('encourage-complete', lang, 1, { id: 'quiz-results-complete', playbackRate: 1 });
    }
  }, [displayScore, lang]);

  return (
    <section className="quiz-shell" dir={isAr ? 'rtl' : 'ltr'} lang={lang}>
      <div className="quiz-header-card">
        <div>
          <h1>{isAr ? 'نتيجة الاختبار التفاعلي' : 'Interactive Quiz Results'}</h1>
          <p>
            {isAr
              ? `تم تسجيل نتيجتك (${displayScore}%) تلقائيًا في لوحة الطالب ولوحة المعلم.`
              : `Your score (${displayScore}%) has been saved to your dashboard and Teacher Report.`}
          </p>
        </div>

        <div className="quiz-toolbar">
          <div className="quiz-mode-switch" role="group" aria-label={isAr ? 'لغة النتيجة' : 'Results Language'}>
            <button type="button" className={lang === 'ar' ? 'active' : ''} onClick={() => onLangChange('ar')}>
              العربية
            </button>
            <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => onLangChange('en')}>
              English
            </button>
          </div>

          <button
            type="button"
            className="primary"
            onClick={() => {
              stopAllSpeech();
              onRetake();
            }}
          >
            <RotateCcw size={16} aria-hidden="true" />
            <span>{isAr ? 'إعادة الاختبار' : 'Retake Quiz'}</span>
          </button>
        </div>
      </div>

      <div className="quiz-results-summary">
        <div>
          <div className="quiz-results-score">{displayScore}%</div>
          <p style={{ margin: '4px 0 0', fontWeight: 700 }}>
            {isAr
              ? `أجبت إجابة صحيحة عن ${computedCount} من ${QUIZ_QUESTIONS.length} أسئلة.`
              : `You answered ${computedCount} out of ${QUIZ_QUESTIONS.length} questions correctly.`}
          </p>
        </div>
        <div style={{ fontWeight: 700 }}>
          {displayScore >= 60
            ? isAr
              ? '✓ ممتاز! اجتزت شرط شهادة نهاية التعلّم (60% فأعلى).'
              : '✓ Great work! You passed the Certificate threshold (60%+).'
            : isAr
              ? 'يمكنك مراجعة التفسيرات أدناه ثم إعادة الاختبار لرفع نتيجتك فوق 60%.'
              : 'Review the explanations below and retake the quiz to pass 60%.'}
        </div>
      </div>

      <div className="quiz-results-list">
        {QUIZ_QUESTIONS.map((q, idx) => {
          const userIdx = answers[idx];
          const isOk = userIdx === q.correctIndex;
          const userLabel =
            userIdx === undefined
              ? isAr
                ? 'لم يُجب'
                : 'Not answered'
              : isAr
                ? q.optionsAr[userIdx]
                : q.optionsEn[userIdx];
          const rightLabel = isAr ? q.optionsAr[q.correctIndex] : q.optionsEn[q.correctIndex];

          return (
            <article key={q.id} className={`quiz-result-item ${isOk ? 'ok' : 'bad'}`}>
              <div className="quiz-result-thumb">
                {q.hasGeneratedWebp ? (
                  <img src={getQuizImageUrl(q.imageFile)} alt={isAr ? q.altAr : q.altEn} referrerPolicy="no-referrer" />
                ) : (
                  <QuizSvgVisual type={q.svgDiagram} lang={lang} />
                )}
              </div>

              <div className="quiz-result-body">
                <h3>
                  {idx + 1}. <ChemText text={isAr ? q.promptAr : q.promptEn} />
                </h3>
                <p>
                  <strong>{isAr ? 'إجابتك:' : 'Your answer:'}</strong> <ChemText text={userLabel} /> {isOk ? '✓' : '✗'}
                  {!isOk && (
                    <>
                      {' · '}
                      <strong>{isAr ? 'الإجابة الصحيحة:' : 'Correct answer:'}</strong> <ChemText text={rightLabel} />
                    </>
                  )}
                </p>
                <p className="quiz-result-explain">
                  <ChemText text={isAr ? q.explainAr : q.explainEn} />
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
