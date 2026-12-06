import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  Check,
  ChevronLeft,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import {
  LESSON_BOOKS,
  loadCompletedPathwaySteps,
  loadLastOpenedLesson,
  loadSavedLessonPages,
} from './lessonsData';
import { LessonCoverMedia } from './LessonsBook';
import { LabCharacter } from './LabCharacters';
import { readCompletedLabs } from './studentReport';
import {
  HOME_MAP_SHORT_TITLES,
  computeHomeJourneyState,
  getHomeLabSceneUrl,
  getHomeSectionAssetUrl,
  type HomeResumeTarget,
} from './homeJourney';
import type { Lang } from './tutorScience';
import type { AudioSource } from './tutorVoice';

interface HomeViewProps {
  studentName: string;
  onChangeStudentName: (value: string) => void;
  done: number[];
  quizScore: number;
  gamePoints: number;
  appLang: Lang;
  isWelcomeAudioActive: boolean;
  welcomeAudioStatus: 'idle' | 'loading' | 'listening' | 'speaking' | 'paused';
  welcomeVoiceTried: boolean;
  welcomeAudioSource: AudioSource;
  welcomeVoiceNotice: string;
  onPlayWelcomeAudio: () => void;
  onPauseWelcomeAudio: () => void;
  onStopWelcomeAudio: () => void;
  onExecuteResume: (target: HomeResumeTarget) => void;
  onOpenLesson: (lessonIndex: number) => void;
  onNavigateSection: (page: 'المختبر' | 'الألعاب' | 'الاختبارات') => void;
  refreshKey?: number;
}

const QUICK_ACCESS_CARDS: {
  page: 'المختبر' | 'الألعاب' | 'الاختبارات';
  title: string;
  subtitle: string;
  imagePath: string;
  imageAlt: string;
  tone: 'lab' | 'games' | 'quiz';
}[] = [
  {
    page: 'المختبر',
    title: 'المختبر الافتراضي',
    subtitle: 'قِس الرقم الهيدروجيني وجرّب التعادل والمعايرة بأمان',
    imagePath: 'images/quizzes/q1-ph-meter.webp',
    imageAlt: 'جهاز قياس الرقم الهيدروجيني الرقمي داخل كأس زجاجي في المختبر',
    tone: 'lab',
  },
  {
    page: 'الألعاب',
    title: 'الألعاب',
    subtitle: 'تحديات تفاعلية في التصنيف والكواشف ومعادلات التعادل',
    imagePath: 'images/games/ph-challenge.webp',
    imageAlt: 'طالبة مختبر أمام مقياس الرقم الهيدروجيني الملون وأنابيب الاختبار',
    tone: 'games',
  },
  {
    page: 'الاختبارات',
    title: 'الاختبارات',
    subtitle: 'أسئلة مصوّرة تفاعلية وتقويم فوري للفهم العلمي',
    imagePath: 'images/quizzes/q7-titration-burette.webp',
    imageAlt: 'سحاحة معايرة فوق دورق مخروطي وردي اللون على منصة المختبر',
    tone: 'quiz',
  },
];

export function HomeView({
  studentName,
  onChangeStudentName,
  done,
  quizScore,
  gamePoints,
  appLang,
  isWelcomeAudioActive,
  welcomeAudioStatus,
  welcomeVoiceTried,
  welcomeAudioSource,
  welcomeVoiceNotice,
  onPlayWelcomeAudio,
  onPauseWelcomeAudio,
  onStopWelcomeAudio,
  onExecuteResume,
  onOpenLesson,
  onNavigateSection,
  refreshKey = 0,
}: HomeViewProps) {
  const [sceneFailed, setSceneFailed] = useState(false);

  const journey = useMemo(() => {
    const savedPages = loadSavedLessonPages();
    const lastOpenedLesson = loadLastOpenedLesson();
    const completedPathwaySteps = loadCompletedPathwaySteps();
    const { labs: completedLabs } = readCompletedLabs();
    return computeHomeJourneyState({
      done,
      savedPages,
      lastOpenedLesson,
      completedPathwaySteps,
      completedLabs,
      quizScore,
      gamePoints,
    });
  }, [done, quizScore, gamePoints, refreshKey]);

  const currentBook = LESSON_BOOKS[journey.currentLessonIndex] || LESSON_BOOKS[0];
  const cleanName = studentName.trim();

  return (
    <div className="home-redesign" dir="rtl" lang="ar">
      {/* 1. Welcome Hero Section (Right: Title & Controls, Left: Standalone Cartoon Lab Scene) */}
      <section className="home-hero" aria-labelledby="home-hero-title">
        <div className="home-hero-ambient" aria-hidden="true">
          <span className="home-ambient-chip chip-1">pH</span>
          <span className="home-ambient-chip chip-2">H₃O⁺</span>
          <span className="home-ambient-chip chip-3">OH⁻</span>
        </div>

        <div className="home-hero-grid">
          {/* Right Column in RTL (First in DOM so mobile places Title + CTA above illustration) */}
          <div className="home-hero-copy">
            {cleanName && (
              <p className="home-greeting-line">
                مرحبًا يا <strong>{cleanName}</strong>، مستعد لاكتشاف الكيمياء اليوم؟
              </p>
            )}

            <h1 id="home-hero-title">عالم الحموض والقواعد</h1>
            <p className="home-hero-subtitle">تعلّم الكيمياء بالتجربة والاستكشاف</p>

            {/* Main Journey Button + Welcome Audio Trigger */}
            <div className="home-hero-cta-row">
              <button
                type="button"
                className="primary home-primary-cta"
                onClick={() => onExecuteResume(journey.resumeTarget)}
              >
                <span>{journey.ctaLabel}</span>
                <ArrowLeft size={19} aria-hidden="true" />
              </button>

              {!isWelcomeAudioActive ? (
                <button
                  type="button"
                  className="home-welcome-audio-btn"
                  onClick={onPlayWelcomeAudio}
                >
                  <Volume2 size={18} aria-hidden="true" />
                  <span>استمع للترحيب</span>
                </button>
              ) : (
                <div className="home-audio-controls">
                  <button
                    type="button"
                    className="home-welcome-audio-btn active"
                    onClick={onPauseWelcomeAudio}
                  >
                    {welcomeAudioStatus === 'paused' ? (
                      <>
                        <Play size={16} aria-hidden="true" />
                        <span>استئناف</span>
                      </>
                    ) : (
                      <>
                        <Pause size={16} aria-hidden="true" />
                        <span>إيقاف مؤقت</span>
                      </>
                    )}
                  </button>
                  <button type="button" className="home-audio-mini-btn" onClick={onStopWelcomeAudio}>
                    <Square size={14} aria-hidden="true" />
                    <span>إيقاف</span>
                  </button>
                  <button type="button" className="home-audio-mini-btn" onClick={onPlayWelcomeAudio}>
                    <RotateCcw size={14} aria-hidden="true" />
                    <span>إعادة</span>
                  </button>
                </div>
              )}
            </div>

            {welcomeVoiceTried && welcomeAudioSource !== 'mp3' && welcomeVoiceNotice && (
              <p className="voice-notice-inline" role="status">
                {welcomeVoiceNotice}
              </p>
            )}

            {/* Returning Student Card: Next Lesson / Activity + Actual Progress */}
            {journey.isReturning && (
              <button
                type="button"
                className="home-resume-card"
                onClick={() => onExecuteResume(journey.resumeTarget)}
                aria-label={`${journey.ctaLabel}: ${journey.nextTitle}`}
              >
                <div className="home-resume-thumb">
                  <LessonCoverMedia book={currentBook} />
                </div>
                <div className="home-resume-body">
                  <strong>{journey.nextTitle}</strong>
                  <span>{journey.nextSubtitle}</span>
                  <div className="home-resume-progress-row">
                    <div
                      className="home-resume-bar"
                      role="progressbar"
                      aria-valuenow={journey.progressPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div style={{ width: `${journey.progressPercent}%` }} />
                    </div>
                    <b className="home-resume-pct">{journey.progressPercent}%</b>
                  </div>
                </div>
              </button>
            )}

            {/* Single Optional Student Name Field + Teacher Credit */}
            <div className="home-meta-footer">
              <div className="home-name-field">
                <label htmlFor="home-student-name">اسم الطالب (اختياري)</label>
                <input
                  id="home-student-name"
                  autoComplete="given-name"
                  placeholder="اكتب اسمك ليظهر في رحلتك وشهادتك"
                  value={studentName}
                  onChange={e => onChangeStudentName(e.target.value)}
                />
              </div>
              <p className="home-author-credit">إعداد المعلم: عمر فرج الله</p>
            </div>
          </div>

          {/* Left Column in RTL: Independent 3D Cartoon Laboratory Scene */}
          <div className="home-hero-scene-wrap">
            {!sceneFailed ? (
              <img
                src={getHomeLabSceneUrl()}
                alt="طالب وطالبة محجبة يرتديان المعاطف البيضاء والنظارات الواقية والقفازات داخل مختبر كيمياء مضيء مع أدوات مختبر ومحاليل ملونة"
                className="home-hero-scene-img"
                width={1200}
                height={896}
                referrerPolicy="no-referrer"
                onError={() => setSceneFailed(true)}
              />
            ) : (
              <div className="home-hero-scene-fallback">
                <LabCharacter variant="welcome" lang={appLang} className="hero-character" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. 8-Lesson Learning Journey Map (RTL 2 Rows on Desktop, Vertical Path on Mobile) */}
      <section className="home-journey-section" aria-labelledby="home-journey-heading">
        <div className="home-section-heading">
          <span className="home-heading-rule" aria-hidden="true" />
          <h2 id="home-journey-heading">رحلتك في الكيمياء</h2>
          <span className="home-heading-rule" aria-hidden="true" />
        </div>

        <div className="home-journey-grid">
          {LESSON_BOOKS.map((book, idx) => {
            const isCompleted = journey.completedLessons.includes(book.index);
            const isLastOpened = journey.lastOpenedLessonIndex === book.index;
            const isCurrent = isLastOpened || (!isCompleted && journey.currentLessonIndex === book.index);
            const shortTitle = HOME_MAP_SHORT_TITLES[book.index] || book.title;
            const showDesktopArrow = idx % 4 !== 3;
            const showMobileArrow = idx < LESSON_BOOKS.length - 1;

            return (
              <div key={book.slug} className="home-journey-cell">
                <button
                  type="button"
                  className={[
                    'home-lesson-node',
                    isCompleted ? 'completed' : '',
                    isCurrent ? 'current' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => onOpenLesson(book.index)}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  <div className="home-node-thumb">
                    <LessonCoverMedia book={book} />
                  </div>

                  <div className="home-node-text">
                    <span className="home-node-title">{shortTitle}</span>
                    <span className="home-node-state">
                      {isCompleted && isLastOpened
                        ? '✓ مكتمل · آخر درس مفتوح'
                        : isCompleted
                          ? '✓ مكتمل'
                          : isLastOpened
                            ? 'آخر درس مفتوح'
                            : isCurrent
                              ? 'المحطة الحالية'
                              : `الدرس ${book.index + 1}`}
                    </span>
                  </div>

                  {isCompleted && (
                    <span className="home-node-check" aria-hidden="true">
                      <Check size={14} strokeWidth={3} />
                    </span>
                  )}
                </button>

                {showMobileArrow && (
                  <span
                    className={`home-node-connector${showDesktopArrow ? '' : ' mobile-only'}`}
                    aria-hidden="true"
                  >
                    <ArrowLeft size={15} className="conn-desktop" />
                    <ArrowDown size={15} className="conn-mobile" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Quick Access Strip (Virtual Lab, Games, Quizzes) */}
      <section className="home-quick-section" aria-label="الوصول السريع للأقسام">
        <div className="home-quick-grid">
          {QUICK_ACCESS_CARDS.map(card => (
            <button
              key={card.page}
              type="button"
              className={`home-quick-card tone-${card.tone}`}
              onClick={() => onNavigateSection(card.page)}
            >
              <div className="home-quick-copy">
                <h3>{card.title}</h3>
                <p>{card.subtitle}</p>
              </div>
              <div className="home-quick-media">
                <img
                  src={getHomeSectionAssetUrl(card.imagePath)}
                  alt={card.imageAlt}
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="home-quick-go" aria-hidden="true">
                <ChevronLeft size={18} />
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
