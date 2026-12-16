import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Droplets,
  KeyRound,
  Lock,
  LockOpen,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { indicatorColor } from './chemistry';
import { getAudioClipText } from './audioManifest';
import { playAudioClip, stopAllSpeech } from './tutorVoice';
import type { Lang } from './tutorScience';
import { ChemText } from './chemFormat';
import {
  EQUATION_ROUNDS,
  ESCAPE_LOCKS,
  GAMES_META,
  INDICATOR_ROUNDS,
  MATCH_PAIRS,
  MATCH_PAIRS_THEORIES,
  PH_ROUNDS,
  SORT_CARDS,
  getGameImageUrl,
  type GameMeta,
  type IndicatorKind,
  type MatchPair,
  type SolutionClass,
} from './gamesData';
import './games.css';

interface GameFeedback {
  ok: boolean;
  ar: string;
  en: string;
}

interface GameSummaryCopy {
  ar: string;
  en: string;
}

interface GameAudioController {
  playFeedback: (clipId: string, dedupKey?: string) => void;
  resetDedup: () => void;
}

function classLabel(cls: SolutionClass, lang: Lang): string {
  if (lang === 'ar') return cls;
  if (cls === 'حمضي') return 'Acidic';
  if (cls === 'قاعدي') return 'Basic';
  return 'Neutral';
}

function GameCoverCard({
  game,
  lang,
  onSelect,
}: {
  game: GameMeta;
  lang: Lang;
  onSelect: (index: number) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const isAr = lang === 'ar';
  const title = isAr ? game.title : game.titleEn;

  return (
    <article
      className="game-cover-card"
      onClick={() => onSelect(game.index)}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(game.index);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={isAr ? `ابدأ لعبة ${title}` : `Start ${title}`}
    >
      <div className="game-cover-media">
        {!imgFailed ? (
          <img
            src={getGameImageUrl(game.imageFile)}
            alt={isAr ? game.imageAlt : game.imageAltEn}
            width={800}
            height={600}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="game-cover-fallback" aria-hidden="true">
            🧪
          </div>
        )}
      </div>
      <div className="game-cover-body">
        <span className="game-meta-line">{isAr ? game.metaText : game.metaTextEn}</span>
        <h2>{title}</h2>
        <p>
          <ChemText text={isAr ? game.subtitle : game.subtitleEn} />
        </p>
        <button
          type="button"
          className="primary game-start-btn"
          onClick={e => {
            e.stopPropagation();
            onSelect(game.index);
          }}
        >
          {isAr ? 'ابدأ التحدي' : 'Start Challenge'}
        </button>
      </div>
    </article>
  );
}

export function GamesCatalog({
  totalPoints,
  lang = 'ar',
  onOpenGame,
}: {
  totalPoints: number;
  lang?: Lang;
  onOpenGame: (index: number) => void;
}) {
  const isAr = lang === 'ar';
  return (
    <section
      dir={isAr ? 'rtl' : 'ltr'}
      lang={lang}
      aria-label={isAr ? 'الألعاب والتحديات التعليمية' : 'Educational Chemistry Games & Challenges'}
    >
      <div className="games-hub-head">
        <div>
          <span className="section-eyebrow">
            {isAr ? 'تعلّم باللعب والتفاعل' : 'Learn Through Play & Interaction'}
          </span>
          <h1>{isAr ? 'تحديات عالم الكيمياء' : 'Chemistry World Challenges'}</h1>
          <p>
            {isAr
              ? 'اختر تحديًا من البطاقات التالية لتطبيق مفاهيم الرقم الهيدروجيني، وتصنيف المحاليل، والكواشف، ومعادلات التعادل بأسلوب عملي تفاعلي.'
              : 'Pick any challenge below to practice pH estimation, solution sorting, indicators, and neutralization equations interactively.'}
          </p>
        </div>
        <div className="games-points-summary">
          {isAr ? `مجموع نقاطك الحالي: ${totalPoints} نقطة` : `Current Total Score: ${totalPoints} pts`}
        </div>
      </div>

      <div className="games-catalog-grid">
        {GAMES_META.map(game => (
          <GameCoverCard key={game.id} game={game} lang={lang} onSelect={onOpenGame} />
        ))}
      </div>
    </section>
  );
}

export interface GamePathwayProps {
  lessonTitle: string;
  nextStepLabel: string;
  onNextStep: () => void;
  onReturnToLesson: () => void;
}

function GameEndSummary({
  title,
  lang,
  sessionPoints,
  totalPoints,
  summaryText,
  pathwayNext,
  onReplay,
  onBack,
}: {
  title: string;
  lang: Lang;
  sessionPoints: number;
  totalPoints: number;
  summaryText: string;
  pathwayNext?: GamePathwayProps;
  onReplay: () => void;
  onBack: () => void;
}) {
  const isAr = lang === 'ar';
  return (
    <div className="game-summary-card" role="status" aria-live="polite">
      <Trophy size={42} color="#0d9488" aria-hidden="true" />
      <h2>{isAr ? `أحسنت! أنهيت «${title}»` : `Well Done! You Completed "${title}"`}</h2>
      <p>
        <ChemText text={summaryText} />
      </p>
      <p className="games-points-summary">
        {isAr
          ? `نقاط هذه الجولة: +${sessionPoints} نقطة · إجمالي نقاطك في المنصة: ${totalPoints} نقطة`
          : `Round Score: +${sessionPoints} pts · Platform Total: ${totalPoints} pts`}
      </p>
      <div className="game-summary-actions">
        {pathwayNext && (
          <button type="button" className="primary" onClick={pathwayNext.onNextStep}>
            <CheckCircle2 size={16} aria-hidden="true" /> {pathwayNext.nextStepLabel}
          </button>
        )}
        {pathwayNext && (
          <button type="button" onClick={pathwayNext.onReturnToLesson}>
            {isAr ? <ArrowRight size={16} aria-hidden="true" /> : <ArrowLeft size={16} aria-hidden="true" />}{' '}
            {isAr ? 'العودة إلى الدرس' : 'Return to Lesson'}
          </button>
        )}
        <button type="button" className={pathwayNext ? '' : 'primary'} onClick={onReplay}>
          <RotateCcw size={16} aria-hidden="true" /> {isAr ? 'أعد اللعب' : 'Play Again'}
        </button>
        <button type="button" onClick={onBack}>
          {isAr ? 'العودة للألعاب' : 'Back to Games'}
        </button>
      </div>
    </div>
  );
}

/* 1. pH Scale Challenge */
function PhChallengeGame({
  lang,
  onScore,
  onProgress,
  onComplete,
  audio,
}: {
  lang: Lang;
  onScore: (pts: number) => void;
  onProgress: (done: number) => void;
  onComplete: (summary: GameSummaryCopy) => void;
  audio: GameAudioController;
}) {
  const isAr = lang === 'ar';
  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedPh, setSelectedPh] = useState(7);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [missedAnim, setMissedAnim] = useState(false);
  const [feedback, setFeedback] = useState<GameFeedback | null>(null);

  const round = PH_ROUNDS[roundIdx];

  function checkPh() {
    if (solvedCurrent) return;
    const isMatch = Math.abs(selectedPh - round.targetPh) <= round.tolerance;
    if (isMatch) {
      setSolvedCurrent(true);
      setMissedAnim(false);
      onScore(10);
      onProgress(roundIdx + 1);
      setFeedback({
        ok: true,
        ar: `ممتاز! ${round.explain} (+10 نقاط)`,
        en: `Excellent! ${round.explainEn} (+10 pts)`,
      });
      if (roundIdx === PH_ROUNDS.length - 1) {
        audio.playFeedback('encourage-complete');
      } else {
        audio.playFeedback('encourage-correct');
      }
    } else {
      setMissedAnim(true);
      setFeedback({
        ok: false,
        ar: `تلميح: ${round.hint}`,
        en: `Hint: ${round.hintEn}`,
      });
      audio.playFeedback('hint-ph', `ph-hint-${round.id}`);
    }
  }

  function nextRound() {
    audio.resetDedup();
    if (roundIdx + 1 >= PH_ROUNDS.length) {
      onComplete({
        ar: 'تعرّفت بنجاح على قيم الرقم الهيدروجيني للحموض والقواعد والماء المتعادل.',
        en: 'You accurately estimated pH values for acids, bases, and neutral water.',
      });
      return;
    }
    setRoundIdx(r => r + 1);
    setSelectedPh(7);
    setSolvedCurrent(false);
    setMissedAnim(false);
    setFeedback(null);
  }

  return (
    <div className="game-stage-panel">
      <h2 className="game-stage-prompt">
        <ChemText
          text={
            isAr
              ? `الجولة ${roundIdx + 1}: قدّر قيمة الرقم الهيدروجيني لمحلول «${round.sample}» (${round.formula})`
              : `Round ${roundIdx + 1}: Estimate the pH of "${round.sampleEn}" (${round.formulaEn})`
          }
        />
      </h2>
      <p className="game-clue-line">
        <ChemText text={isAr ? round.clue : round.clueEn} />
      </p>

      <div className="ph-game-grid">
        <div className="ph-beaker-box">
          <div className="ph-beaker-glass" aria-hidden="true">
            <div
              className="ph-beaker-liquid"
              style={{ backgroundColor: indicatorColor(selectedPh, 'universal') }}
            />
          </div>
          <div className="ph-beaker-readout" dir="ltr">
            pH = {selectedPh}
          </div>
          <small>
            {selectedPh < 7
              ? isAr ? 'وسط حمضي' : 'Acidic Medium'
              : selectedPh > 7
                ? isAr ? 'وسط قاعدي' : 'Basic Medium'
                : isAr ? 'وسط متعادل' : 'Neutral Medium'}
          </small>
        </div>

        <div className="ph-scale-interactive">
          <div className="ph-rainbow-track" aria-hidden="true">
            <div
              className={`ph-probe-marker ${solvedCurrent ? 'hit' : missedAnim ? 'miss' : ''}`}
              style={{ left: `${(selectedPh / 14) * 100}%` }}
            />
          </div>

          <input
            type="range"
            dir="ltr"
            min={0}
            max={14}
            step={1}
            value={selectedPh}
            aria-label={isAr ? 'اختيار قيمة الرقم الهيدروجيني من 0 إلى 14' : 'Select pH value from 0 to 14'}
            onChange={e => {
              setSelectedPh(Number(e.target.value));
              setMissedAnim(false);
            }}
          />

          <div
            className="ph-number-buttons"
            role="group"
            aria-label={isAr ? 'أزرار مقياس الرقم الهيدروجيني' : 'pH scale buttons'}
          >
            {Array.from({ length: 15 }, (_, n) => (
              <button
                key={n}
                type="button"
                className={
                  solvedCurrent && Math.abs(n - round.targetPh) <= round.tolerance
                    ? 'correct-highlight'
                    : selectedPh === n
                      ? 'selected'
                      : ''
                }
                onClick={() => {
                  if (!solvedCurrent) {
                    setSelectedPh(n);
                    setMissedAnim(false);
                  }
                }}
              >
                {n}
              </button>
            ))}
          </div>

          <div className="step-audio-actions">
            {!solvedCurrent ? (
              <button type="button" className="primary" onClick={checkPh}>
                {isAr ? 'تثبيت القراءة' : 'Lock Reading'}
              </button>
            ) : (
              <button type="button" className="primary" onClick={nextRound}>
                {roundIdx + 1 === PH_ROUNDS.length
                  ? isAr ? 'عرض النتيجة النهائية' : 'View Final Summary'
                  : isAr ? 'الجولة التالية' : 'Next Round'}
              </button>
            )}
          </div>
        </div>
      </div>

      {feedback && (
        <div className={`game-feedback-banner ${feedback.ok ? 'ok' : 'retry'}`} role="status">
          <span>
            <ChemText text={isAr ? feedback.ar : feedback.en} />
          </span>
        </div>
      )}
    </div>
  );
}

/* 2. Solution Sorting Game (Drag & Drop + Click/Tap) */
function SolutionSortingGame({
  lang,
  motionEnabled,
  onScore,
  onProgress,
  onComplete,
  audio,
}: {
  lang: Lang;
  motionEnabled: boolean;
  onScore: (pts: number) => void;
  onProgress: (done: number) => void;
  onComplete: (summary: GameSummaryCopy) => void;
  audio: GameAudioController;
}) {
  const isAr = lang === 'ar';
  const [cardIndex, setCardIndex] = useState(0);
  const [baskets, setBaskets] = useState<Record<SolutionClass, string[]>>({
    حمضي: [],
    متعادل: [],
    قاعدي: [],
  });
  const [flyTarget, setFlyTarget] = useState<SolutionClass | null>(null);
  const [shakeCard, setShakeCard] = useState(false);
  const [dragOverBasket, setDragOverBasket] = useState<SolutionClass | null>(null);
  const [pulseBasket, setPulseBasket] = useState<SolutionClass | null>(null);
  const [feedback, setFeedback] = useState<GameFeedback | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const currentCard = SORT_CARDS[cardIndex];
  const busy = flyTarget !== null;

  function chooseBasket(target: SolutionClass) {
    if (!currentCard || busy) return;
    setDragOverBasket(null);
    if (target === currentCard.category) {
      setShakeCard(false);
      setFlyTarget(target);
      setPulseBasket(target);
      onScore(10);
      const nextDone = cardIndex + 1;
      onProgress(nextDone);
      setFeedback({
        ok: true,
        ar: `أحسنت! ${currentCard.name}: ${currentCard.reason} (+10 نقاط)`,
        en: `Great job! ${currentCard.nameEn}: ${currentCard.reasonEn} (+10 pts)`,
      });

      if (nextDone >= SORT_CARDS.length) {
        audio.playFeedback('encourage-complete');
      } else {
        audio.playFeedback('encourage-correct');
      }

      const delay = motionEnabled ? 230 : 0;
      timerRef.current = window.setTimeout(() => {
        setBaskets(prev => ({
          ...prev,
          [target]: [...prev[target], currentCard.id],
        }));
        setFlyTarget(null);
        setPulseBasket(null);
        audio.resetDedup();
        if (nextDone >= SORT_CARDS.length) {
          onComplete({
            ar: 'صنّفت جميع المحاليل اليومية والمخبرية بدقة إلى حمضية ومتعادلة وقاعدية.',
            en: 'You sorted all household and laboratory substances accurately into acidic, neutral, and basic.',
          });
        } else {
          setCardIndex(nextDone);
        }
      }, delay);
    } else {
      setShakeCard(true);
      window.setTimeout(() => setShakeCard(false), 260);
      setFeedback({
        ok: false,
        ar: `تلميح: ${currentCard.hint}`,
        en: `Hint: ${currentCard.hintEn}`,
      });
      audio.playFeedback('hint-ph', `sort-hint-${currentCard.id}`);
    }
  }

  const flyClass =
    flyTarget === 'حمضي'
      ? 'fly-acid'
      : flyTarget === 'متعادل'
        ? 'fly-neutral'
        : flyTarget === 'قاعدي'
          ? 'fly-base'
          : '';

  const basketConfig: { kind: SolutionClass; label: string; desc: string }[] = [
    {
      kind: 'حمضي',
      label: isAr ? 'سلة المحاليل الحمضية' : 'Acidic Solutions Basket',
      desc: isAr ? 'pH أقل من 7' : 'pH below 7',
    },
    {
      kind: 'متعادل',
      label: isAr ? 'سلة المحاليل المتعادلة' : 'Neutral Solutions Basket',
      desc: isAr ? 'pH يساوي 7' : 'pH equals 7',
    },
    {
      kind: 'قاعدي',
      label: isAr ? 'سلة المحاليل القاعدية' : 'Basic Solutions Basket',
      desc: isAr ? 'pH أكبر من 7' : 'pH above 7',
    },
  ];

  return (
    <div className="game-stage-panel">
      <h2 className="game-stage-prompt">
        {isAr ? 'اسحب بطاقة المادة أو انقر السلة المناسبة لها:' : 'Drag the substance card or tap the matching basket:'}
      </h2>
      <p className="game-clue-line">
        {isAr
          ? `البطاقة ${Math.min(cardIndex + 1, SORT_CARDS.length)} من ${SORT_CARDS.length}`
          : `Card ${Math.min(cardIndex + 1, SORT_CARDS.length)} of ${SORT_CARDS.length}`}
      </p>

      <div className="sort-stage">
        {currentCard && (
          <div className="sort-active-slot">
            <div
              className={`sort-card ${flyClass} ${shakeCard ? 'shake' : ''}`}
              draggable={!busy}
              onDragStart={e => {
                e.dataTransfer.setData('text/plain', currentCard.id);
                e.dataTransfer.effectAllowed = 'move';
              }}
              aria-label={isAr ? `بطاقة ${currentCard.name}` : `${currentCard.nameEn} card`}
            >
              <span className="sort-card-emoji" aria-hidden="true">
                {currentCard.visualEmoji}
              </span>
              <strong>{isAr ? currentCard.name : currentCard.nameEn}</strong>
              <small>
                <ChemText text={isAr ? currentCard.formula : currentCard.formulaEn} />
              </small>
            </div>
          </div>
        )}

        <div className="sort-baskets-grid">
          {basketConfig.map(b => (
            <button
              key={b.kind}
              type="button"
              className={`sort-basket ${dragOverBasket === b.kind ? 'drag-over' : ''} ${pulseBasket === b.kind ? 'pulse-ok' : ''}`}
              onClick={() => chooseBasket(b.kind)}
              onDragOver={e => {
                e.preventDefault();
                setDragOverBasket(b.kind);
              }}
              onDragLeave={() => setDragOverBasket(null)}
              onDrop={e => {
                e.preventDefault();
                chooseBasket(b.kind);
              }}
            >
              <strong>{b.label}</strong>
              <small>{b.desc}</small>
              <div className="sort-basket-items">
                {baskets[b.kind].map(cardId => {
                  const found = SORT_CARDS.find(c => c.id === cardId);
                  const displayName = found ? (isAr ? found.name : found.nameEn) : cardId;
                  return (
                    <span key={cardId} className="sort-settled-chip">
                      ✓ {displayName}
                    </span>
                  );
                })}
              </div>
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className={`game-feedback-banner ${feedback.ok ? 'ok' : 'retry'}`} role="status">
          <span>
            <ChemText text={isAr ? feedback.ar : feedback.en} />
          </span>
        </div>
      )}
    </div>
  );
}

/* 3. Concept Matching Game */
function ConceptMatchingGame({
  lang,
  pairs = MATCH_PAIRS,
  motionEnabled,
  onScore,
  onProgress,
  onComplete,
  audio,
}: {
  lang: Lang;
  pairs?: MatchPair[];
  motionEnabled: boolean;
  onScore: (pts: number) => void;
  onProgress: (done: number) => void;
  onComplete: (summary: GameSummaryCopy) => void;
  audio: GameAudioController;
}) {
  const isAr = lang === 'ar';
  const shuffledDefs = useMemo(() => {
    const order = [2, 0, 4, 1, 3];
    return order.filter(i => i < pairs.length).map(i => pairs[i]);
  }, [pairs]);

  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [selectedDefId, setSelectedDefId] = useState<string | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [dockState, setDockState] = useState<'idle' | 'matched' | 'mismatch'>('idle');
  const [feedback, setFeedback] = useState<GameFeedback | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function evaluatePair(termId: string, defId: string) {
    if (termId === defId) {
      setDockState('matched');
      const nextSolved = [...solvedIds, termId];
      setSolvedIds(nextSolved);
      onScore(10);
      onProgress(nextSolved.length);
      const pair = pairs.find(p => p.id === termId)!;
      setFeedback({
        ok: true,
        ar: `تطابق صحيح: ${pair.term} ↔ ${pair.definition} (+10 نقاط)`,
        en: `Matched: ${pair.termEn} ↔ ${pair.definitionEn} (+10 pts)`,
      });

      if (nextSolved.length >= pairs.length) {
        audio.playFeedback('encourage-complete');
      } else {
        audio.playFeedback('encourage-correct');
      }

      const delay = motionEnabled ? 300 : 40;
      timerRef.current = window.setTimeout(() => {
        setSelectedTermId(null);
        setSelectedDefId(null);
        setDockState('idle');
        audio.resetDedup();
        if (nextSolved.length >= pairs.length) {
          onComplete({
            ar: 'طابقت جميع المفاهيم الكيميائية وتفسيراتها العلمية بدقة.',
            en: 'You matched every chemistry concept with its scientific definition accurately.',
          });
        }
      }, delay);
    } else {
      setDockState('mismatch');
      const termPair = pairs.find(p => p.id === termId);
      setFeedback({
        ok: false,
        ar: `غير متطابق. تلميح: ${termPair?.hint || 'راجع تعريف المفهوم المختار.'}`,
        en: `Not a match. Hint: ${termPair?.hintEn || 'Review the definition of the selected term.'}`,
      });
      audio.playFeedback('hint-ph', `match-hint-${termId}-${defId}`);
      const delay = motionEnabled ? 380 : 60;
      timerRef.current = window.setTimeout(() => {
        setSelectedTermId(null);
        setSelectedDefId(null);
        setDockState('idle');
      }, delay);
    }
  }

  function pickTerm(id: string) {
    if (solvedIds.includes(id) || dockState !== 'idle') return;
    const nextTerm = selectedTermId === id ? null : id;
    setSelectedTermId(nextTerm);
    if (nextTerm && selectedDefId) {
      evaluatePair(nextTerm, selectedDefId);
    }
  }

  function pickDef(id: string) {
    if (solvedIds.includes(id) || dockState !== 'idle') return;
    const nextDef = selectedDefId === id ? null : id;
    setSelectedDefId(nextDef);
    if (selectedTermId && nextDef) {
      evaluatePair(selectedTermId, nextDef);
    }
  }

  const activeTerm = pairs.find(p => p.id === selectedTermId);
  const activeDef = pairs.find(p => p.id === selectedDefId);

  return (
    <div className="game-stage-panel">
      <h2 className="game-stage-prompt">
        {isAr ? 'اختر بطاقة من المفاهيم وما يطابقها من التفسيرات:' : 'Select a concept card and its matching explanation:'}
      </h2>

      <div className="match-dock" aria-live="polite">
        <div
          className={`match-dock-slot ${activeTerm ? 'filled' : ''} ${dockState === 'matched' ? 'matched' : dockState === 'mismatch' ? 'mismatch' : ''}`}
        >
          {activeTerm ? (
            <ChemText text={isAr ? activeTerm.term : activeTerm.termEn} />
          ) : isAr ? (
            'اختر المفهوم أولًا'
          ) : (
            'Pick a concept first'
          )}
        </div>
        <span aria-hidden="true">↔</span>
        <div
          className={`match-dock-slot ${activeDef ? 'filled' : ''} ${dockState === 'matched' ? 'matched' : dockState === 'mismatch' ? 'mismatch' : ''}`}
        >
          {activeDef ? (
            <ChemText text={isAr ? activeDef.definition : activeDef.definitionEn} />
          ) : isAr ? (
            'اختر التفسير المطابق'
          ) : (
            'Pick matching explanation'
          )}
        </div>
      </div>

      <div className="match-columns">
        <div className="match-col">
          <h3>{isAr ? 'المفاهيم والصيغ' : 'Concepts & Formulas'}</h3>
          {pairs.map(item => {
            const solved = solvedIds.includes(item.id);
            const selected = selectedTermId === item.id;
            const label = isAr ? item.term : item.termEn;
            return (
              <button
                key={item.id}
                type="button"
                disabled={solved}
                className={`match-card-btn ${selected ? 'selected' : ''} ${solved ? 'solved' : ''}`}
                onClick={() => pickTerm(item.id)}
              >
                <ChemText text={solved ? `✓ ${label}` : label} />
              </button>
            );
          })}
        </div>

        <div className="match-col">
          <h3>{isAr ? 'التفسيرات العلمية' : 'Scientific Explanations'}</h3>
          {shuffledDefs.map(item => {
            const solved = solvedIds.includes(item.id);
            const selected = selectedDefId === item.id;
            const label = isAr ? item.definition : item.definitionEn;
            return (
              <button
                key={item.id}
                type="button"
                disabled={solved}
                className={`match-card-btn ${selected ? 'selected' : ''} ${solved ? 'solved' : ''}`}
                onClick={() => pickDef(item.id)}
              >
                <ChemText text={solved ? `✓ ${label}` : label} />
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div className={`game-feedback-banner ${feedback.ok ? 'ok' : 'retry'}`} role="status">
          <span>
            <ChemText text={isAr ? feedback.ar : feedback.en} />
          </span>
        </div>
      )}
    </div>
  );
}

/* 4. Neutralization Equations Builder */
function NeutralizationEquationsGame({
  lang,
  onScore,
  onProgress,
  onComplete,
  audio,
}: {
  lang: Lang;
  onScore: (pts: number) => void;
  onProgress: (done: number) => void;
  onComplete: (summary: GameSummaryCopy) => void;
  audio: GameAudioController;
}) {
  const isAr = lang === 'ar';
  const [roundIdx, setRoundIdx] = useState(0);
  const [slots, setSlots] = useState<(string | null)[]>([null, null, null, null]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [wrongSlot, setWrongSlot] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<GameFeedback | null>(null);

  const round = EQUATION_ROUNDS[roundIdx];
  const slotLabels = isAr ? ['الحمض', 'القاعدة', 'الملح', 'الماء'] : ['Acid', 'Base', 'Salt', 'Water'];

  function placeTile(tile: string) {
    if (solved) return;
    const next = [...slots];
    next[activeSlot] = tile;
    setSlots(next);
    setWrongSlot(false);
    const nextEmpty = next.findIndex(v => v === null);
    if (nextEmpty !== -1) setActiveSlot(nextEmpty);
  }

  function clearSlot(idx: number) {
    if (solved) return;
    const next = [...slots];
    next[idx] = null;
    setSlots(next);
    setActiveSlot(idx);
    setWrongSlot(false);
  }

  function checkEquation() {
    if (solved) return;
    if (slots.some(s => s === null)) {
      setFeedback({
        ok: false,
        ar: 'أكمل جميع خانات المعادلة الأربع أولًا قبل الاختبار.',
        en: 'Fill all four equation slots before testing the reaction.',
      });
      return;
    }
    const isExact = slots.every((val, i) => val === round.target[i]);
    if (isExact) {
      setSolved(true);
      setWrongSlot(false);
      onScore(10);
      onProgress(roundIdx + 1);
      setFeedback({
        ok: true,
        ar: `تفاعل مكتمل! ${round.summary} (+10 نقاط)`,
        en: `Reaction complete! ${round.summaryEn} (+10 pts)`,
      });
      if (roundIdx === EQUATION_ROUNDS.length - 1) {
        audio.playFeedback('encourage-complete');
      } else {
        audio.playFeedback('encourage-neutral-mix');
      }
    } else {
      setWrongSlot(true);
      setFeedback({
        ok: false,
        ar: `تلميح: ${round.hint}`,
        en: `Hint: ${round.hintEn}`,
      });
      audio.playFeedback('hint-ph', `eq-hint-${round.id}`);
    }
  }

  function nextRound() {
    audio.resetDedup();
    if (roundIdx + 1 >= EQUATION_ROUNDS.length) {
      onComplete({
        ar: 'أتممت بناء جميع معادلات التعادل بين الحموض والقواعد القوية بدقة.',
        en: 'You built every strong acid–strong base neutralization equation accurately.',
      });
      return;
    }
    setRoundIdx(r => r + 1);
    setSlots([null, null, null, null]);
    setActiveSlot(0);
    setWrongSlot(false);
    setSolved(false);
    setFeedback(null);
  }

  return (
    <div className="game-stage-panel">
      <h2 className="game-stage-prompt">{isAr ? round.prompt : round.promptEn}</h2>
      <p className="game-clue-line">
        {isAr
          ? 'انقر الخانة ثم اختر الصيغة الكيميائية المناسبة من الأسفل (أو اسحب القطعة وأفلتها):'
          : 'Select a slot then tap a formula tile below (or drag and drop the tile):'}
      </p>

      <div className={`eq-visual-flask ${solved ? 'reacted' : ''}`}>
        <span>
          {solved
            ? isAr ? '💧 تكوّن الماء وبلورات الملح بنجاح!' : '💧 Water and salt crystals formed!'
            : isAr ? '⚗️ الدورق ينتظر اكتمال المتفاعلات والنواتج' : '⚗️ Flask waiting for reactants and products'}
        </span>
      </div>

      {/* Chemical equations always read Left-to-Right in both Arabic and English */}
      <div className="eq-slots-row" dir="ltr">
        {slots.map((val, idx) => (
          <React.Fragment key={slotLabels[idx]}>
            {idx === 1 && <span aria-hidden="true">+</span>}
            {idx === 2 && <span aria-hidden="true">→</span>}
            {idx === 3 && <span aria-hidden="true">+</span>}
            <button
              type="button"
              className={`eq-slot-btn ${activeSlot === idx && !solved ? 'active-slot' : ''} ${val ? 'filled' : ''} ${wrongSlot && val !== round.target[idx] ? 'wrong-slot' : ''}`}
              onClick={() => (val ? clearSlot(idx) : setActiveSlot(idx))}
              onDragOver={e => e.preventDefault()}
              onDrop={e => {
                e.preventDefault();
                if (solved) return;
                const dropped = e.dataTransfer.getData('text/plain');
                if (dropped) {
                  const next = [...slots];
                  next[idx] = dropped;
                  setSlots(next);
                  setWrongSlot(false);
                }
              }}
              aria-label={isAr ? `خانة ${slotLabels[idx]}: ${val || 'فارغة'}` : `${slotLabels[idx]} slot: ${val || 'empty'}`}
            >
              {val || slotLabels[idx]}
            </button>
          </React.Fragment>
        ))}
      </div>

      <div className="eq-tiles-bank" dir="ltr" role="group" aria-label={isAr ? 'القطع الكيميائية المتاحة' : 'Available formula tiles'}>
        {round.tiles.map(tile => (
          <button
            key={tile}
            type="button"
            className="eq-tile-btn"
            draggable={!solved}
            onDragStart={e => e.dataTransfer.setData('text/plain', tile)}
            onClick={() => placeTile(tile)}
          >
            {tile}
          </button>
        ))}
      </div>

      <div className="step-audio-actions">
        {!solved ? (
          <button type="button" className="primary" onClick={checkEquation}>
            {isAr ? 'اختبر التفاعل' : 'Test Reaction'}
          </button>
        ) : (
          <button type="button" className="primary" onClick={nextRound}>
            {roundIdx + 1 === EQUATION_ROUNDS.length
              ? isAr ? 'عرض النتيجة النهائية' : 'View Final Summary'
              : isAr ? 'المعادلة التالية' : 'Next Equation'}
          </button>
        )}
      </div>

      {feedback && (
        <div className={`game-feedback-banner ${feedback.ok ? 'ok' : 'retry'}`} role="status">
          <span>
            <ChemText text={isAr ? feedback.ar : feedback.en} />
          </span>
        </div>
      )}
    </div>
  );
}

/* 5. Chemistry Escape Room */
function EscapeRoomGame({
  lang,
  onScore,
  onProgress,
  onComplete,
  audio,
}: {
  lang: Lang;
  onScore: (pts: number) => void;
  onProgress: (done: number) => void;
  onComplete: (summary: GameSummaryCopy) => void;
  audio: GameAudioController;
}) {
  const isAr = lang === 'ar';
  const [lockIdx, setLockIdx] = useState(0);
  const [unlockedCount, setUnlockedCount] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [feedback, setFeedback] = useState<GameFeedback | null>(null);

  const lock = ESCAPE_LOCKS[lockIdx];
  const lockOptions = isAr ? lock.options : lock.optionsEn;

  function chooseOption(idx: number) {
    if (solvedCurrent) return;
    setPickedIdx(idx);
    if (idx === lock.correctIndex) {
      const nextUnlocked = lockIdx + 1;
      setSolvedCurrent(true);
      setUnlockedCount(nextUnlocked);
      onScore(10);
      onProgress(nextUnlocked);
      setFeedback({
        ok: true,
        ar: `${lock.unlockedNote} (+10 نقاط)`,
        en: `${lock.unlockedNoteEn} (+10 pts)`,
      });
      if (nextUnlocked >= ESCAPE_LOCKS.length) {
        audio.playFeedback('encourage-complete');
      } else {
        audio.playFeedback('encourage-correct');
      }
    } else {
      setFeedback({
        ok: false,
        ar: `تلميح سري: ${lock.hint}`,
        en: `Secret Hint: ${lock.hintEn}`,
      });
      audio.playFeedback(lock.hintClip, `escape-${lock.id}`);
    }
  }

  function advanceLock() {
    audio.resetDedup();
    if (lockIdx + 1 >= ESCAPE_LOCKS.length) {
      onComplete({
        ar: 'فككت جميع الأقفال الأربعة وفتحت باب المختبر بالمنطق الكيميائي!',
        en: 'You cracked all four locks and opened the laboratory door using chemical reasoning!',
      });
      return;
    }
    setLockIdx(i => i + 1);
    setPickedIdx(null);
    setSolvedCurrent(false);
    setFeedback(null);
  }

  return (
    <div className="game-stage-panel">
      <div className="escape-door-row" aria-label={isAr ? 'حالة أقفال باب المختبر' : 'Laboratory door locks status'}>
        {ESCAPE_LOCKS.map((item, i) => {
          const isOpen = i < unlockedCount;
          const isCurr = i === lockIdx && !isOpen;
          return (
            <div key={item.id} className={`escape-lock-box ${isOpen ? 'unlocked' : ''} ${isCurr ? 'current' : ''}`}>
              {isOpen ? <LockOpen size={22} aria-hidden="true" /> : <Lock size={22} aria-hidden="true" />}
              <span>{isAr ? `قفل ${i + 1}` : `Lock ${i + 1}`}</span>
            </div>
          );
        })}
      </div>

      <h2 className="game-stage-prompt">
        <KeyRound size={20} aria-hidden="true" style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
        {isAr ? lock.lockTitle : lock.lockTitleEn}
      </h2>
      <p className="game-clue-line">
        <ChemText text={isAr ? lock.clue : lock.clueEn} />
      </p>

      <div className="escape-options-list">
        {lockOptions.map((opt, idx) => (
          <button
            key={idx}
            type="button"
            className={`escape-option-btn ${
              solvedCurrent && idx === lock.correctIndex
                ? 'correct'
                : pickedIdx === idx && idx !== lock.correctIndex
                  ? 'wrong'
                  : ''
            }`}
            onClick={() => chooseOption(idx)}
          >
            <ChemText text={opt} />
          </button>
        ))}
      </div>

      {solvedCurrent && (
        <div className="step-audio-actions" style={{ marginTop: 16 }}>
          <button type="button" className="primary" onClick={advanceLock}>
            {lockIdx + 1 === ESCAPE_LOCKS.length
              ? isAr ? 'افتح باب المختبر وأنهِ التحدي' : 'Open Lab Door & Finish'
              : isAr ? 'انتقل للقفل التالي' : 'Next Lock'}
          </button>
        </div>
      )}

      {feedback && (
        <div className={`game-feedback-banner ${feedback.ok ? 'ok' : 'retry'}`} role="status">
          <span>
            <ChemText text={isAr ? feedback.ar : feedback.en} />
          </span>
        </div>
      )}
    </div>
  );
}

/* 6. Lab Indicators & Dropper Challenge */
function LabIndicatorsGame({
  lang,
  motionEnabled,
  onScore,
  onProgress,
  onComplete,
  audio,
}: {
  lang: Lang;
  motionEnabled: boolean;
  onScore: (pts: number) => void;
  onProgress: (done: number) => void;
  onComplete: (summary: GameSummaryCopy) => void;
  audio: GameAudioController;
}) {
  const isAr = lang === 'ar';
  const [roundIdx, setRoundIdx] = useState(0);
  const [indicator, setIndicator] = useState<IndicatorKind>('litmus');
  const [dropped, setDropped] = useState(false);
  const [dropAnimating, setDropAnimating] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<GameFeedback | null>(null);
  const dropTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (dropTimerRef.current !== null) window.clearTimeout(dropTimerRef.current);
    };
  }, []);

  const round = INDICATOR_ROUNDS[roundIdx];
  const liquidColor = dropped ? indicatorColor(round.ph, indicator) : '#e0f2fe';

  function addDrop() {
    if (dropTimerRef.current !== null) window.clearTimeout(dropTimerRef.current);
    setDropAnimating(true);
    setDropped(true);
    dropTimerRef.current = window.setTimeout(() => setDropAnimating(false), motionEnabled ? 420 : 0);
    audio.playFeedback('encourage-color-change', `ind-drop-${round.id}-${indicator}`);
  }

  function classify(choice: SolutionClass) {
    if (solved) return;
    if (!dropped) {
      setFeedback({
        ok: false,
        ar: 'أضف قطرة الكاشف إلى الكأس أولًا لملاحظة تغيّر اللون.',
        en: 'Add an indicator drop to the beaker first to observe the color change.',
      });
      return;
    }
    if (choice === round.expectedClass) {
      setSolved(true);
      onScore(10);
      onProgress(roundIdx + 1);
      setFeedback({
        ok: true,
        ar: `إجابة صحيحة! ${round.explain} (+10 نقاط)`,
        en: `Correct! ${round.explainEn} (+10 pts)`,
      });
      if (roundIdx === INDICATOR_ROUNDS.length - 1) {
        audio.playFeedback('encourage-complete');
      } else {
        audio.playFeedback('encourage-correct');
      }
    } else {
      setFeedback({
        ok: false,
        ar: `تلميح: ${round.hint}`,
        en: `Hint: ${round.hintEn}`,
      });
      audio.playFeedback('hint-ph', `ind-hint-${round.id}`);
    }
  }

  function nextRound() {
    audio.resetDedup();
    if (roundIdx + 1 >= INDICATOR_ROUNDS.length) {
      onComplete({
        ar: 'اختبرت جميع العينات المجهولة بالكواشف وحددت طبيعتها بدقة عالية.',
        en: 'You tested every unknown sample with indicators and classified all of them accurately.',
      });
      return;
    }
    setRoundIdx(r => r + 1);
    setDropped(false);
    setDropAnimating(false);
    setSolved(false);
    setFeedback(null);
  }

  const indicatorLabels: { id: IndicatorKind; name: string }[] = [
    { id: 'litmus', name: isAr ? 'تباع الشمس' : 'Litmus' },
    { id: 'phenolphthalein', name: isAr ? 'الفينولفثالين' : 'Phenolphthalein' },
    { id: 'universal', name: isAr ? 'الكاشف العام' : 'Universal Indicator' },
  ];

  const activeIndicatorName = indicatorLabels.find(x => x.id === indicator)?.name || '';

  return (
    <div className="game-stage-panel">
      <h2 className="game-stage-prompt">
        {isAr
          ? `اختبار ${round.sampleLabel}: اختر الكاشف، أضف قطرة، ثم حدّد نوع المحلول`
          : `Testing ${round.sampleLabelEn}: pick an indicator, add a drop, then classify the solution`}
      </h2>

      <div className="ind-bench-grid">
        <div className="ind-beaker-stage">
          <button type="button" className="primary ind-dropper-btn" onClick={addDrop}>
            <Droplets size={16} aria-hidden="true" /> {isAr ? 'أضف قطرة كاشف' : 'Add Indicator Drop'}
          </button>
          {dropAnimating && (
            <span
              className="ind-falling-drop"
              style={{ backgroundColor: indicatorColor(round.ph, indicator) }}
              aria-hidden="true"
            />
          )}
          <div
            className="ind-glass-beaker"
            aria-label={isAr ? 'كأس العينة المجهولة' : 'Unknown sample beaker'}
          >
            <div className="ind-solution-fill" style={{ backgroundColor: liquidColor }} />
          </div>
        </div>

        <div className="ind-controls-col">
          <div>
            <strong>{isAr ? '1. اختر الكاشف:' : '1. Choose Indicator:'}</strong>
            <div className="ind-selector-row" style={{ marginTop: 8 }}>
              {indicatorLabels.map(ind => (
                <button
                  key={ind.id}
                  type="button"
                  className={indicator === ind.id ? 'active' : ''}
                  onClick={() => {
                    setIndicator(ind.id);
                    if (dropped) {
                      audio.playFeedback('encourage-color-change', `ind-drop-${round.id}-${ind.id}`);
                    }
                  }}
                >
                  {ind.name}
                </button>
              ))}
            </div>
          </div>

          <p className="game-clue-line" style={{ margin: 0 }}>
            {dropped
              ? isAr
                ? `تمت إضافة قطرة من كاشف ${activeIndicatorName}. لاحظ لون المحلول الآن.`
                : `A drop of ${activeIndicatorName} was added. Observe the solution color now.`
              : isAr
                ? 'المحلول شفاف حاليًا — اضغط على «أضف قطرة كاشف» لرؤية التفاعل اللوني.'
                : 'The sample is clear — click "Add Indicator Drop" to observe the color shift.'}
          </p>

          <div>
            <strong>{isAr ? '2. حدّد نوع المحلول المجهول:' : '2. Classify the Unknown Solution:'}</strong>
            <div className="ind-answer-row" style={{ marginTop: 8 }}>
              {(['حمضي', 'متعادل', 'قاعدي'] as SolutionClass[]).map(cls => {
                const displayCls = classLabel(cls, lang);
                return (
                  <button
                    key={cls}
                    type="button"
                    className={solved && cls === round.expectedClass ? 'primary' : ''}
                    disabled={solved}
                    onClick={() => classify(cls)}
                  >
                    {solved && cls === round.expectedClass ? `✓ ${displayCls}` : displayCls}
                  </button>
                );
              })}
            </div>
          </div>

          {solved && (
            <div>
              <button type="button" className="primary" onClick={nextRound}>
                {roundIdx + 1 === INDICATOR_ROUNDS.length
                  ? isAr ? 'عرض النتيجة النهائية' : 'View Final Summary'
                  : isAr ? 'العينة التالية' : 'Next Sample'}
              </button>
            </div>
          )}
        </div>
      </div>

      {feedback && (
        <div className={`game-feedback-banner ${feedback.ok ? 'ok' : 'retry'}`} role="status">
          <span>
            <ChemText text={isAr ? feedback.ar : feedback.en} />
          </span>
        </div>
      )}
    </div>
  );
}

export function ActiveGameView({
  gameIndex,
  lang = 'ar',
  variant = 'default',
  totalPoints,
  motionEnabled,
  pathwayNext,
  onAddPoints,
  onCompleteGame,
  onBack,
}: {
  gameIndex: number;
  lang?: Lang;
  variant?: 'default' | 'theories';
  totalPoints: number;
  motionEnabled: boolean;
  pathwayNext?: GamePathwayProps;
  onAddPoints: (delta: number) => void;
  onCompleteGame?: () => void;
  onBack: () => void;
}) {
  const isAr = lang === 'ar';
  const meta = GAMES_META[gameIndex] || GAMES_META[0];
  const activeTitle =
    gameIndex === 2 && variant === 'theories'
      ? isAr
        ? 'مطابقة المفاهيم: نظريات الحموض والقواعد'
        : 'Concept Matching: Acid–Base Theories'
      : isAr
        ? meta.title
        : meta.titleEn;

  const [sessionId, setSessionId] = useState(0);
  const [doneSteps, setDoneSteps] = useState(0);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [finishedSummary, setFinishedSummary] = useState<GameSummaryCopy | null>(null);
  const [muted, setMuted] = useState(false);
  const playedKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    stopAllSpeech();
    return () => {
      stopAllSpeech();
    };
  }, [gameIndex, variant, sessionId, lang]);

  const audioController: GameAudioController = useMemo(
    () => ({
      playFeedback: (clipId: string, dedupKey?: string) => {
        if (muted) return;
        if (dedupKey) {
          if (playedKeysRef.current.has(dedupKey)) return;
          playedKeysRef.current.add(dedupKey);
        }
        playAudioClip(clipId, lang, 1, {
          id: `game-${meta.id}-${clipId}-${lang}`,
          playbackRate: 1,
          fallbackText: getAudioClipText(clipId, lang),
        });
      },
      resetDedup: () => {
        playedKeysRef.current.clear();
      },
    }),
    [muted, meta.id, lang],
  );

  function handleScore(pts: number) {
    setSessionPoints(prev => prev + pts);
    onAddPoints(pts);
  }

  function handleGameFinish(summary: GameSummaryCopy) {
    setFinishedSummary(summary);
    onCompleteGame?.();
  }

  function handleReplay() {
    stopAllSpeech();
    playedKeysRef.current.clear();
    setDoneSteps(0);
    setSessionPoints(0);
    setFinishedSummary(null);
    setSessionId(s => s + 1);
  }

  const pct = Math.min(100, Math.round((doneSteps / meta.stepsCount) * 100));

  return (
    <section className="active-game-shell" dir={isAr ? 'rtl' : 'ltr'} lang={lang} aria-label={activeTitle}>
      <div className="game-topbar">
        <div className="game-topbar-title">
          <img
            src={getGameImageUrl(meta.imageFile)}
            alt={isAr ? meta.imageAlt : meta.imageAltEn}
            className="game-topbar-thumb"
            referrerPolicy="no-referrer"
          />
          <div>
            <h1>{activeTitle}</h1>
            <div className="game-topbar-sub">
              {pathwayNext ? `${pathwayNext.lessonTitle} · ` : ''}
              {isAr
                ? `نقاط هذه الجولة: ${sessionPoints} · مجموع نقاطك: ${totalPoints}`
                : `Round Score: ${sessionPoints} · Total Points: ${totalPoints}`}
            </div>
          </div>
        </div>

        <div className="game-topbar-actions">
          <button
            type="button"
            aria-pressed={muted}
            onClick={() => {
              const next = !muted;
              setMuted(next);
              if (next) stopAllSpeech();
            }}
          >
            {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
            {muted ? (isAr ? 'تشغيل الصوت' : 'Unmute') : (isAr ? 'كتم الصوت' : 'Mute')}
          </button>
          <button type="button" onClick={handleReplay}>
            <RotateCcw size={15} aria-hidden="true" /> {isAr ? 'أعد اللعب' : 'Replay'}
          </button>
          {pathwayNext && (
            <button
              type="button"
              onClick={() => {
                stopAllSpeech();
                pathwayNext.onReturnToLesson();
              }}
            >
              {isAr ? <ArrowRight size={15} aria-hidden="true" /> : <ArrowLeft size={15} aria-hidden="true" />}{' '}
              {isAr ? 'العودة إلى الدرس' : 'Return to Lesson'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              stopAllSpeech();
              onBack();
            }}
          >
            {isAr ? 'العودة للألعاب' : 'Back to Games'}
          </button>
        </div>
      </div>

      <div className="game-progress-wrap">
        <div className="game-progress-meta">
          <span>
            <CheckCircle2 size={15} aria-hidden="true" style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
            {isAr ? `تقدّمك: ${doneSteps} من ${meta.stepsCount}` : `Progress: ${doneSteps} of ${meta.stepsCount}`}
          </span>
          <span>
            <Sparkles size={15} aria-hidden="true" style={{ verticalAlign: 'middle', marginInlineEnd: 5 }} />
            {pct}%
          </span>
        </div>
        <div className="game-progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="game-progress-fill" style={{ transform: `scaleX(${pct / 100})` }} />
        </div>
      </div>

      {finishedSummary ? (
        <GameEndSummary
          title={activeTitle}
          lang={lang}
          sessionPoints={sessionPoints}
          totalPoints={totalPoints}
          summaryText={isAr ? finishedSummary.ar : finishedSummary.en}
          pathwayNext={
            pathwayNext
              ? {
                  ...pathwayNext,
                  onNextStep: () => {
                    stopAllSpeech();
                    pathwayNext.onNextStep();
                  },
                  onReturnToLesson: () => {
                    stopAllSpeech();
                    pathwayNext.onReturnToLesson();
                  },
                }
              : undefined
          }
          onReplay={handleReplay}
          onBack={() => {
            stopAllSpeech();
            onBack();
          }}
        />
      ) : (
        <React.Fragment key={`${meta.id}-${variant}-${sessionId}`}>
          {meta.index === 0 && (
            <PhChallengeGame
              lang={lang}
              onScore={handleScore}
              onProgress={setDoneSteps}
              onComplete={handleGameFinish}
              audio={audioController}
            />
          )}
          {meta.index === 1 && (
            <SolutionSortingGame
              lang={lang}
              motionEnabled={motionEnabled}
              onScore={handleScore}
              onProgress={setDoneSteps}
              onComplete={handleGameFinish}
              audio={audioController}
            />
          )}
          {meta.index === 2 && (
            <ConceptMatchingGame
              lang={lang}
              pairs={variant === 'theories' ? MATCH_PAIRS_THEORIES : MATCH_PAIRS}
              motionEnabled={motionEnabled}
              onScore={handleScore}
              onProgress={setDoneSteps}
              onComplete={handleGameFinish}
              audio={audioController}
            />
          )}
          {meta.index === 3 && (
            <NeutralizationEquationsGame
              lang={lang}
              onScore={handleScore}
              onProgress={setDoneSteps}
              onComplete={handleGameFinish}
              audio={audioController}
            />
          )}
          {meta.index === 4 && (
            <EscapeRoomGame
              lang={lang}
              onScore={handleScore}
              onProgress={setDoneSteps}
              onComplete={handleGameFinish}
              audio={audioController}
            />
          )}
          {meta.index === 5 && (
            <LabIndicatorsGame
              lang={lang}
              motionEnabled={motionEnabled}
              onScore={handleScore}
              onProgress={setDoneSteps}
              onComplete={handleGameFinish}
              audio={audioController}
            />
          )}
        </React.Fragment>
      )}
    </section>
  );
}
