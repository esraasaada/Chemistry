import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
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
  text: string;
}

interface GameAudioController {
  playFeedback: (clipId: string, dedupKey?: string) => void;
  resetDedup: () => void;
}

function GameCoverCard({
  game,
  onSelect,
}: {
  game: GameMeta;
  onSelect: (index: number) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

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
      aria-label={`ابدأ لعبة ${game.title}`}
    >
      <div className="game-cover-media">
        {!imgFailed ? (
          <img
            src={getGameImageUrl(game.imageFile)}
            alt={game.imageAlt}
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
        <span className="game-meta-line">{game.metaText}</span>
        <h2>{game.title}</h2>
        <p>{game.subtitle}</p>
        <button
          type="button"
          className="primary game-start-btn"
          onClick={e => {
            e.stopPropagation();
            onSelect(game.index);
          }}
        >
          ابدأ التحدي
        </button>
      </div>
    </article>
  );
}

export function GamesCatalog({
  totalPoints,
  onOpenGame,
}: {
  totalPoints: number;
  onOpenGame: (index: number) => void;
}) {
  return (
    <section aria-label="الألعاب والتحديات التعليمية">
      <div className="games-hub-head">
        <div>
          <span className="section-eyebrow">تعلّم باللعب والتفاعل</span>
          <h1>تحديات عالم الكيمياء</h1>
          <p>
            اختر تحديًا من البطاقات التالية لتطبيق مفاهيم الرقم الهيدروجيني، وتصنيف المحاليل، والكواشف، ومعادلات
            التعادل بأسلوب عملي تفاعلي.
          </p>
        </div>
        <div className="games-points-summary">مجموع نقاطك الحالي: {totalPoints} نقطة</div>
      </div>

      <div className="games-catalog-grid">
        {GAMES_META.map(game => (
          <GameCoverCard key={game.id} game={game} onSelect={onOpenGame} />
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
  sessionPoints,
  totalPoints,
  summaryText,
  pathwayNext,
  onReplay,
  onBack,
}: {
  title: string;
  sessionPoints: number;
  totalPoints: number;
  summaryText: string;
  pathwayNext?: GamePathwayProps;
  onReplay: () => void;
  onBack: () => void;
}) {
  return (
    <div className="game-summary-card" role="status" aria-live="polite">
      <Trophy size={42} color="#0d9488" aria-hidden="true" />
      <h2>أحسنت! أنهيت «{title}»</h2>
      <p>{summaryText}</p>
      <p className="games-points-summary">
        نقاط هذه الجولة: +{sessionPoints} نقطة · إجمالي نقاطك في المنصة: {totalPoints} نقطة
      </p>
      <div className="game-summary-actions">
        {pathwayNext && (
          <button type="button" className="primary" onClick={pathwayNext.onNextStep}>
            <CheckCircle2 size={16} aria-hidden="true" /> {pathwayNext.nextStepLabel}
          </button>
        )}
        {pathwayNext && (
          <button type="button" onClick={pathwayNext.onReturnToLesson}>
            <ArrowRight size={16} aria-hidden="true" /> العودة إلى الدرس
          </button>
        )}
        <button type="button" className={pathwayNext ? '' : 'primary'} onClick={onReplay}>
          <RotateCcw size={16} aria-hidden="true" /> أعد اللعب
        </button>
        <button type="button" onClick={onBack}>
          العودة للألعاب
        </button>
      </div>
    </div>
  );
}

/* 1. pH Scale Challenge */
function PhChallengeGame({
  onScore,
  onProgress,
  onComplete,
  audio,
}: {
  onScore: (pts: number) => void;
  onProgress: (done: number) => void;
  onComplete: (summary: string) => void;
  audio: GameAudioController;
}) {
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
      setFeedback({ ok: true, text: `ممتاز! ${round.explain} (+10 نقاط)` });
      if (roundIdx === PH_ROUNDS.length - 1) {
        audio.playFeedback('encourage-complete');
      } else {
        audio.playFeedback('encourage-correct');
      }
    } else {
      setMissedAnim(true);
      setFeedback({ ok: false, text: `تلميح: ${round.hint}` });
      audio.playFeedback('hint-ph', `ph-hint-${round.id}`);
    }
  }

  function nextRound() {
    audio.resetDedup();
    if (roundIdx + 1 >= PH_ROUNDS.length) {
      onComplete('تعرّفت بنجاح على قيم الرقم الهيدروجيني للحموض والقواعد والماء المتعادل.');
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
        الجولة {roundIdx + 1}: قدّر قيمة الرقم الهيدروجيني لمحلول «{round.sample}» ({round.formula})
      </h2>
      <p className="game-clue-line">{round.clue}</p>

      <div className="ph-game-grid">
        <div className="ph-beaker-box">
          <div className="ph-beaker-glass" aria-hidden="true">
            <div
              className="ph-beaker-liquid"
              style={{ backgroundColor: indicatorColor(selectedPh, 'universal') }}
            />
          </div>
          <div className="ph-beaker-readout">pH = {selectedPh}</div>
          <small>
            {selectedPh < 7 ? 'وسط حمضي' : selectedPh > 7 ? 'وسط قاعدي' : 'وسط متعادل'}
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
            aria-label="اختيار قيمة الرقم الهيدروجيني من 0 إلى 14"
            onChange={e => {
              setSelectedPh(Number(e.target.value));
              setMissedAnim(false);
            }}
          />

          <div className="ph-number-buttons" role="group" aria-label="أزرار مقياس الرقم الهيدروجيني">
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
                تثبيت القراءة
              </button>
            ) : (
              <button type="button" className="primary" onClick={nextRound}>
                {roundIdx + 1 === PH_ROUNDS.length ? 'عرض النتيجة النهائية' : 'الجولة التالية'}
              </button>
            )}
          </div>
        </div>
      </div>

      {feedback && (
        <div className={`game-feedback-banner ${feedback.ok ? 'ok' : 'retry'}`} role="status">
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}

/* 2. Solution Sorting Game (Drag & Drop + Click/Tap) */
function SolutionSortingGame({
  motionEnabled,
  onScore,
  onProgress,
  onComplete,
  audio,
}: {
  motionEnabled: boolean;
  onScore: (pts: number) => void;
  onProgress: (done: number) => void;
  onComplete: (summary: string) => void;
  audio: GameAudioController;
}) {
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
      setFeedback({ ok: true, text: `أحسنت! ${currentCard.name}: ${currentCard.reason} (+10 نقاط)` });

      if (nextDone >= SORT_CARDS.length) {
        audio.playFeedback('encourage-complete');
      } else {
        audio.playFeedback('encourage-correct');
      }

      const delay = motionEnabled ? 230 : 0;
      timerRef.current = window.setTimeout(() => {
        setBaskets(prev => ({
          ...prev,
          [target]: [...prev[target], currentCard.name],
        }));
        setFlyTarget(null);
        setPulseBasket(null);
        audio.resetDedup();
        if (nextDone >= SORT_CARDS.length) {
          onComplete('صنّفت جميع المحاليل اليومية والمخبرية بدقة إلى حمضية ومتعادلة وقاعدية.');
        } else {
          setCardIndex(nextDone);
        }
      }, delay);
    } else {
      setShakeCard(true);
      window.setTimeout(() => setShakeCard(false), 260);
      setFeedback({ ok: false, text: `تلميح: ${currentCard.hint}` });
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
    { kind: 'حمضي', label: 'سلة المحاليل الحمضية', desc: 'pH أقل من 7' },
    { kind: 'متعادل', label: 'سلة المحاليل المتعادلة', desc: 'pH يساوي 7' },
    { kind: 'قاعدي', label: 'سلة المحاليل القاعدية', desc: 'pH أكبر من 7' },
  ];

  return (
    <div className="game-stage-panel">
      <h2 className="game-stage-prompt">اسحب بطاقة المادة أو انقر السلة المناسبة لها:</h2>
      <p className="game-clue-line">البطاقة {Math.min(cardIndex + 1, SORT_CARDS.length)} من {SORT_CARDS.length}</p>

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
              aria-label={`بطاقة ${currentCard.name}`}
            >
              <span className="sort-card-emoji" aria-hidden="true">
                {currentCard.visualEmoji}
              </span>
              <strong>{currentCard.name}</strong>
              <small>{currentCard.formula}</small>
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
                {baskets[b.kind].map(item => (
                  <span key={item} className="sort-settled-chip">
                    ✓ {item}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className={`game-feedback-banner ${feedback.ok ? 'ok' : 'retry'}`} role="status">
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}

/* 3. Concept Matching Game */
function ConceptMatchingGame({
  pairs = MATCH_PAIRS,
  motionEnabled,
  onScore,
  onProgress,
  onComplete,
  audio,
}: {
  pairs?: MatchPair[];
  motionEnabled: boolean;
  onScore: (pts: number) => void;
  onProgress: (done: number) => void;
  onComplete: (summary: string) => void;
  audio: GameAudioController;
}) {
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
      setFeedback({ ok: true, text: `تطابق صحيح: ${pair.term} ↔ ${pair.definition} (+10 نقاط)` });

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
          onComplete('طابقت جميع المفاهيم الكيميائية وتفسيراتها العلمية بدقة.');
        }
      }, delay);
    } else {
      setDockState('mismatch');
      const termPair = pairs.find(p => p.id === termId);
      setFeedback({ ok: false, text: `غير متطابق. تلميح: ${termPair?.hint || 'راجع تعريف المفهوم المختار.'}` });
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
      <h2 className="game-stage-prompt">اختر بطاقة من المفاهيم وما يطابقها من التفسيرات:</h2>

      <div className="match-dock" aria-live="polite">
        <div
          className={`match-dock-slot ${activeTerm ? 'filled' : ''} ${dockState === 'matched' ? 'matched' : dockState === 'mismatch' ? 'mismatch' : ''}`}
        >
          {activeTerm ? activeTerm.term : 'اختر المفهوم أولًا'}
        </div>
        <span aria-hidden="true">↔</span>
        <div
          className={`match-dock-slot ${activeDef ? 'filled' : ''} ${dockState === 'matched' ? 'matched' : dockState === 'mismatch' ? 'mismatch' : ''}`}
        >
          {activeDef ? activeDef.definition : 'اختر التفسير المطابق'}
        </div>
      </div>

      <div className="match-columns">
        <div className="match-col">
          <h3>المفاهيم والصيغ</h3>
          {pairs.map(item => {
            const solved = solvedIds.includes(item.id);
            const selected = selectedTermId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={solved}
                className={`match-card-btn ${selected ? 'selected' : ''} ${solved ? 'solved' : ''}`}
                onClick={() => pickTerm(item.id)}
              >
                {solved ? `✓ ${item.term}` : item.term}
              </button>
            );
          })}
        </div>

        <div className="match-col">
          <h3>التفسيرات العلمية</h3>
          {shuffledDefs.map(item => {
            const solved = solvedIds.includes(item.id);
            const selected = selectedDefId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={solved}
                className={`match-card-btn ${selected ? 'selected' : ''} ${solved ? 'solved' : ''}`}
                onClick={() => pickDef(item.id)}
              >
                {solved ? `✓ ${item.definition}` : item.definition}
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div className={`game-feedback-banner ${feedback.ok ? 'ok' : 'retry'}`} role="status">
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}

/* 4. Neutralization Equations Builder */
function NeutralizationEquationsGame({
  onScore,
  onProgress,
  onComplete,
  audio,
}: {
  onScore: (pts: number) => void;
  onProgress: (done: number) => void;
  onComplete: (summary: string) => void;
  audio: GameAudioController;
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [slots, setSlots] = useState<(string | null)[]>([null, null, null, null]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [wrongSlot, setWrongSlot] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<GameFeedback | null>(null);

  const round = EQUATION_ROUNDS[roundIdx];
  const slotLabels = ['الحمض', 'القاعدة', 'الملح', 'الماء'];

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
      setFeedback({ ok: false, text: 'أكمل جميع خانات المعادلة الأربع أولًا قبل الاختبار.' });
      return;
    }
    const isExact = slots.every((val, i) => val === round.target[i]);
    if (isExact) {
      setSolved(true);
      setWrongSlot(false);
      onScore(10);
      onProgress(roundIdx + 1);
      setFeedback({ ok: true, text: `تفاعل مكتمل! ${round.summary} (+10 نقاط)` });
      if (roundIdx === EQUATION_ROUNDS.length - 1) {
        audio.playFeedback('encourage-complete');
      } else {
        audio.playFeedback('encourage-neutral-mix');
      }
    } else {
      setWrongSlot(true);
      setFeedback({ ok: false, text: `تلميح: ${round.hint}` });
      audio.playFeedback('hint-ph', `eq-hint-${round.id}`);
    }
  }

  function nextRound() {
    audio.resetDedup();
    if (roundIdx + 1 >= EQUATION_ROUNDS.length) {
      onComplete('أتممت بناء جميع معادلات التعادل بين الحموض والقواعد القوية بدقة.');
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
      <h2 className="game-stage-prompt">{round.prompt}</h2>
      <p className="game-clue-line">انقر الخانة ثم اختر الصيغة الكيميائية المناسبة من الأسفل (أو اسحب القطعة وأفلتها):</p>

      <div className={`eq-visual-flask ${solved ? 'reacted' : ''}`}>
        <span>{solved ? '💧 تكوّن الماء وبلورات الملح بنجاح!' : '⚗️ الدورق ينتظر اكتمال المتفاعلات والنواتج'}</span>
      </div>

      <div className="eq-slots-row">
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
              aria-label={`خانة ${slotLabels[idx]}: ${val || 'فارغة'}`}
            >
              {val || slotLabels[idx]}
            </button>
          </React.Fragment>
        ))}
      </div>

      <div className="eq-tiles-bank" role="group" aria-label="القطع الكيميائية المتاحة">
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
            اختبر التفاعل
          </button>
        ) : (
          <button type="button" className="primary" onClick={nextRound}>
            {roundIdx + 1 === EQUATION_ROUNDS.length ? 'عرض النتيجة النهائية' : 'المعادلة التالية'}
          </button>
        )}
      </div>

      {feedback && (
        <div className={`game-feedback-banner ${feedback.ok ? 'ok' : 'retry'}`} role="status">
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}

/* 5. Chemistry Escape Room */
function EscapeRoomGame({
  onScore,
  onProgress,
  onComplete,
  audio,
}: {
  onScore: (pts: number) => void;
  onProgress: (done: number) => void;
  onComplete: (summary: string) => void;
  audio: GameAudioController;
}) {
  const [lockIdx, setLockIdx] = useState(0);
  const [unlockedCount, setUnlockedCount] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [feedback, setFeedback] = useState<GameFeedback | null>(null);

  const lock = ESCAPE_LOCKS[lockIdx];

  function chooseOption(idx: number) {
    if (solvedCurrent) return;
    setPickedIdx(idx);
    if (idx === lock.correctIndex) {
      const nextUnlocked = lockIdx + 1;
      setSolvedCurrent(true);
      setUnlockedCount(nextUnlocked);
      onScore(10);
      onProgress(nextUnlocked);
      setFeedback({ ok: true, text: `${lock.unlockedNote} (+10 نقاط)` });
      if (nextUnlocked >= ESCAPE_LOCKS.length) {
        audio.playFeedback('encourage-complete');
      } else {
        audio.playFeedback('encourage-correct');
      }
    } else {
      setFeedback({ ok: false, text: `تلميح سري: ${lock.hint}` });
      audio.playFeedback(lock.hintClip, `escape-${lock.id}`);
    }
  }

  function advanceLock() {
    audio.resetDedup();
    if (lockIdx + 1 >= ESCAPE_LOCKS.length) {
      onComplete('فككت جميع الأقفال الأربعة وفتحت باب المختبر بالمنطق الكيميائي!');
      return;
    }
    setLockIdx(i => i + 1);
    setPickedIdx(null);
    setSolvedCurrent(false);
    setFeedback(null);
  }

  return (
    <div className="game-stage-panel">
      <div className="escape-door-row" aria-label="حالة أقفال باب المختبر">
        {ESCAPE_LOCKS.map((item, i) => {
          const isOpen = i < unlockedCount;
          const isCurr = i === lockIdx && !isOpen;
          return (
            <div key={item.id} className={`escape-lock-box ${isOpen ? 'unlocked' : ''} ${isCurr ? 'current' : ''}`}>
              {isOpen ? <LockOpen size={22} aria-hidden="true" /> : <Lock size={22} aria-hidden="true" />}
              <span>قفل {i + 1}</span>
            </div>
          );
        })}
      </div>

      <h2 className="game-stage-prompt">
        <KeyRound size={20} aria-hidden="true" style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
        {lock.lockTitle}
      </h2>
      <p className="game-clue-line">{lock.clue}</p>

      <div className="escape-options-list">
        {lock.options.map((opt, idx) => (
          <button
            key={opt}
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
            {opt}
          </button>
        ))}
      </div>

      {solvedCurrent && (
        <div className="step-audio-actions" style={{ marginTop: 16 }}>
          <button type="button" className="primary" onClick={advanceLock}>
            {lockIdx + 1 === ESCAPE_LOCKS.length ? 'افتح باب المختبر وأنهِ التحدي' : 'انتقل للقفل التالي'}
          </button>
        </div>
      )}

      {feedback && (
        <div className={`game-feedback-banner ${feedback.ok ? 'ok' : 'retry'}`} role="status">
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}

/* 6. Lab Indicators & Dropper Challenge */
function LabIndicatorsGame({
  motionEnabled,
  onScore,
  onProgress,
  onComplete,
  audio,
}: {
  motionEnabled: boolean;
  onScore: (pts: number) => void;
  onProgress: (done: number) => void;
  onComplete: (summary: string) => void;
  audio: GameAudioController;
}) {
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
      setFeedback({ ok: false, text: 'أضف قطرة الكاشف إلى الكأس أولًا لملاحظة تغيّر اللون.' });
      return;
    }
    if (choice === round.expectedClass) {
      setSolved(true);
      onScore(10);
      onProgress(roundIdx + 1);
      setFeedback({ ok: true, text: `إجابة صحيحة! ${round.explain} (+10 نقاط)` });
      if (roundIdx === INDICATOR_ROUNDS.length - 1) {
        audio.playFeedback('encourage-complete');
      } else {
        audio.playFeedback('encourage-correct');
      }
    } else {
      setFeedback({ ok: false, text: `تلميح: ${round.hint}` });
      audio.playFeedback('hint-ph', `ind-hint-${round.id}`);
    }
  }

  function nextRound() {
    audio.resetDedup();
    if (roundIdx + 1 >= INDICATOR_ROUNDS.length) {
      onComplete('اختبرت جميع العينات المجهولة بالكواشف وحددت طبيعتها بدقة عالية.');
      return;
    }
    setRoundIdx(r => r + 1);
    setDropped(false);
    setDropAnimating(false);
    setSolved(false);
    setFeedback(null);
  }

  const indicatorLabels: { id: IndicatorKind; name: string }[] = [
    { id: 'litmus', name: 'تباع الشمس' },
    { id: 'phenolphthalein', name: 'الفينولفثالين' },
    { id: 'universal', name: 'الكاشف العام' },
  ];

  return (
    <div className="game-stage-panel">
      <h2 className="game-stage-prompt">
        اختبار {round.sampleLabel}: اختر الكاشف، أضف قطرة، ثم حدّد نوع المحلول
      </h2>

      <div className="ind-bench-grid">
        <div className="ind-beaker-stage">
          <button type="button" className="primary ind-dropper-btn" onClick={addDrop}>
            <Droplets size={16} aria-hidden="true" /> أضف قطرة كاشف
          </button>
          {dropAnimating && (
            <span
              className="ind-falling-drop"
              style={{ backgroundColor: indicatorColor(round.ph, indicator) }}
              aria-hidden="true"
            />
          )}
          <div className="ind-glass-beaker" aria-label="كأس العينة المجهولة">
            <div className="ind-solution-fill" style={{ backgroundColor: liquidColor }} />
          </div>
        </div>

        <div className="ind-controls-col">
          <div>
            <strong>1. اختر الكاشف:</strong>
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
              ? `تمت إضافة قطرة من كاشف ${indicatorLabels.find(x => x.id === indicator)?.name}. لاحظ لون المحلول الآن.`
              : 'المحلول شفاف حاليًا — اضغط على «أضف قطرة كاشف» لرؤية التفاعل اللوني.'}
          </p>

          <div>
            <strong>2. حدّد نوع المحلول المجهول:</strong>
            <div className="ind-answer-row" style={{ marginTop: 8 }}>
              {(['حمضي', 'متعادل', 'قاعدي'] as SolutionClass[]).map(cls => (
                <button
                  key={cls}
                  type="button"
                  className={solved && cls === round.expectedClass ? 'primary' : ''}
                  disabled={solved}
                  onClick={() => classify(cls)}
                >
                  {solved && cls === round.expectedClass ? `✓ ${cls}` : cls}
                </button>
              ))}
            </div>
          </div>

          {solved && (
            <div>
              <button type="button" className="primary" onClick={nextRound}>
                {roundIdx + 1 === INDICATOR_ROUNDS.length ? 'عرض النتيجة النهائية' : 'العينة التالية'}
              </button>
            </div>
          )}
        </div>
      </div>

      {feedback && (
        <div className={`game-feedback-banner ${feedback.ok ? 'ok' : 'retry'}`} role="status">
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}

export function ActiveGameView({
  gameIndex,
  variant = 'default',
  totalPoints,
  motionEnabled,
  pathwayNext,
  onAddPoints,
  onCompleteGame,
  onBack,
}: {
  gameIndex: number;
  variant?: 'default' | 'theories';
  totalPoints: number;
  motionEnabled: boolean;
  pathwayNext?: GamePathwayProps;
  onAddPoints: (delta: number) => void;
  onCompleteGame?: () => void;
  onBack: () => void;
}) {
  const meta = GAMES_META[gameIndex] || GAMES_META[0];
  const activeTitle =
    gameIndex === 2 && variant === 'theories' ? 'مطابقة المفاهيم: نظريات الحموض والقواعد' : meta.title;
  const [sessionId, setSessionId] = useState(0);
  const [doneSteps, setDoneSteps] = useState(0);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [finishedSummary, setFinishedSummary] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const playedKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    stopAllSpeech();
    return () => {
      stopAllSpeech();
    };
  }, [gameIndex, variant, sessionId]);

  const audioController: GameAudioController = useMemo(
    () => ({
      playFeedback: (clipId: string, dedupKey?: string) => {
        if (muted) return;
        if (dedupKey) {
          if (playedKeysRef.current.has(dedupKey)) return;
          playedKeysRef.current.add(dedupKey);
        }
        playAudioClip(clipId, 'ar', 1, {
          id: `game-${meta.id}-${clipId}`,
          playbackRate: 1,
          fallbackText: getAudioClipText(clipId, 'ar'),
        });
      },
      resetDedup: () => {
        playedKeysRef.current.clear();
      },
    }),
    [muted, meta.id],
  );

  function handleScore(pts: number) {
    setSessionPoints(prev => prev + pts);
    onAddPoints(pts);
  }

  function handleGameFinish(summary: string) {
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
    <section className="active-game-shell" aria-label={activeTitle}>
      <div className="game-topbar">
        <div className="game-topbar-title">
          <img
            src={getGameImageUrl(meta.imageFile)}
            alt={meta.imageAlt}
            className="game-topbar-thumb"
            referrerPolicy="no-referrer"
          />
          <div>
            <h1>{activeTitle}</h1>
            <div className="game-topbar-sub">
              {pathwayNext ? `${pathwayNext.lessonTitle} · ` : ''}
              نقاط هذه الجولة: {sessionPoints} · مجموع نقاطك: {totalPoints}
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
            {muted ? 'تشغيل الصوت' : 'كتم الصوت'}
          </button>
          <button type="button" onClick={handleReplay}>
            <RotateCcw size={15} aria-hidden="true" /> أعد اللعب
          </button>
          {pathwayNext && (
            <button
              type="button"
              onClick={() => {
                stopAllSpeech();
                pathwayNext.onReturnToLesson();
              }}
            >
              <ArrowRight size={15} aria-hidden="true" /> العودة إلى الدرس
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              stopAllSpeech();
              onBack();
            }}
          >
            العودة للألعاب
          </button>
        </div>
      </div>

      <div className="game-progress-wrap">
        <div className="game-progress-meta">
          <span>
            <CheckCircle2 size={15} aria-hidden="true" style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
            تقدّمك: {doneSteps} من {meta.stepsCount}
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
          sessionPoints={sessionPoints}
          totalPoints={totalPoints}
          summaryText={finishedSummary}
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
              onScore={handleScore}
              onProgress={setDoneSteps}
              onComplete={handleGameFinish}
              audio={audioController}
            />
          )}
          {meta.index === 1 && (
            <SolutionSortingGame
              motionEnabled={motionEnabled}
              onScore={handleScore}
              onProgress={setDoneSteps}
              onComplete={handleGameFinish}
              audio={audioController}
            />
          )}
          {meta.index === 2 && (
            <ConceptMatchingGame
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
              onScore={handleScore}
              onProgress={setDoneSteps}
              onComplete={handleGameFinish}
              audio={audioController}
            />
          )}
          {meta.index === 4 && (
            <EscapeRoomGame
              onScore={handleScore}
              onProgress={setDoneSteps}
              onComplete={handleGameFinish}
              audio={audioController}
            />
          )}
          {meta.index === 5 && (
            <LabIndicatorsGame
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
