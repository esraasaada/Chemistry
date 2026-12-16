import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import {
  getAllLocalizedLessonBooks,
  getLocalizedLessonBook,
  loadCompletedPathwaySteps,
  loadLastOpenedLesson,
  loadSavedLessonPages,
} from './lessonsData';
import { getWelcomeAudioText } from './audioManifest';
import { LessonCoverMedia } from './LessonsBook';
import { LabCharacter } from './LabCharacters';
import { loadPathwayStore } from './pathwayState';
import { readCompletedLabs } from './studentReport';
import {
  HOME_MAP_SHORT_TITLES,
  HOME_MAP_SHORT_TITLES_EN,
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
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  imagePath: string;
  imageAltAr: string;
  imageAltEn: string;
  tone: 'lab' | 'games' | 'quiz';
}[] = [
  {
    page: 'المختبر',
    titleAr: 'المختبر الافتراضي',
    titleEn: 'Virtual Lab',
    subtitleAr: 'قِس الرقم الهيدروجيني وجرّب التعادل والمعايرة بأمان',
    subtitleEn: 'Measure pH and experiment safely with neutralization & titration',
    imagePath: 'images/quizzes/q1-ph-meter.webp',
    imageAltAr: 'جهاز قياس الرقم الهيدروجيني الرقمي داخل كأس زجاجي في المختبر',
    imageAltEn: 'Digital pH meter inside a glass laboratory beaker',
    tone: 'lab',
  },
  {
    page: 'الألعاب',
    titleAr: 'الألعاب',
    titleEn: 'Games',
    subtitleAr: 'تحديات تفاعلية في التصنيف والكواشف ومعادلات التعادل',
    subtitleEn: 'Interactive challenges on sorting, indicators & neutralization equations',
    imagePath: 'images/games/ph-challenge.webp',
    imageAltAr: 'طالبة مختبر أمام مقياس الرقم الهيدروجيني الملون وأنابيب الاختبار',
    imageAltEn: 'Lab student in front of a colorful pH scale and test tubes',
    tone: 'games',
  },
  {
    page: 'الاختبارات',
    titleAr: 'الاختبارات',
    titleEn: 'Quizzes',
    subtitleAr: 'أسئلة مصوّرة تفاعلية وتقويم فوري للفهم العلمي',
    subtitleEn: 'Visual interactive questions with instant scientific feedback',
    imagePath: 'images/quizzes/q7-titration-burette.webp',
    imageAltAr: 'سحاحة معايرة فوق دورق مخروطي وردي اللون على منصة المختبر',
    imageAltEn: 'Titration burette suspended above a pink conical flask on a lab bench',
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
  const isAr = appLang === 'ar';

  const journey = useMemo(() => {
    const savedPages = loadSavedLessonPages();
    const lastOpenedLesson = loadLastOpenedLesson();
    const completedPathwaySteps = loadCompletedPathwaySteps();
    const pathwayStore = loadPathwayStore();
    const { labs: completedLabs } = readCompletedLabs();
    return computeHomeJourneyState({
      done,
      savedPages,
      lastOpenedLesson,
      completedPathwaySteps,
      completedLabs,
      quizScore,
      gamePoints,
      pathwayStore,
      lang: appLang,
    });
  }, [done, quizScore, gamePoints, refreshKey, appLang]);

  const books = useMemo(() => getAllLocalizedLessonBooks(appLang), [appLang]);
  const currentBook = getLocalizedLessonBook(journey.currentLessonIndex, appLang);
  const cleanName = studentName.trim();
  const shortTitles = isAr ? HOME_MAP_SHORT_TITLES : HOME_MAP_SHORT_TITLES_EN;
  const welcomeTranscript = getWelcomeAudioText(appLang);

  return (
    <div className="home-redesign" dir={isAr ? 'rtl' : 'ltr'} lang={appLang}>
      {/* 1. Welcome Hero Section */}
      <section className="home-hero" aria-labelledby="home-hero-title">
        <div className="home-hero-ambient" aria-hidden="true">
          <span className="home-ambient-chip chip-1">pH</span>
          <span className="home-ambient-chip chip-2">H₃O⁺</span>
          <span className="home-ambient-chip chip-3">OH⁻</span>
        </div>

        <div className="home-hero-grid">
          <div className="home-hero-copy">
            {cleanName && (
              <p className="home-greeting-line">
                {isAr ? (
                  <>
                    مرحبًا يا <strong>{cleanName}</strong>، مستعد لاكتشاف الكيمياء اليوم؟
                  </>
                ) : (
                  <>
                    Welcome <strong>{cleanName}</strong>, ready to explore chemistry today?
                  </>
                )}
              </p>
            )}

            <h1 id="home-hero-title">{isAr ? 'عالم الحموض والقواعد' : 'World of Acids & Bases'}</h1>
            <p className="home-hero-subtitle">
              {isAr ? 'تعلّم الكيمياء بالتجربة والاستكشاف' : 'Learn Chemistry Through Experiment & Discovery'}
            </p>

            <div className="home-hero-cta-row">
              <button
                type="button"
                className="primary home-primary-cta"
                onClick={() => onExecuteResume(journey.resumeTarget)}
              >
                <span>{journey.ctaLabel}</span>
                {isAr ? <ArrowLeft size={19} aria-hidden="true" /> : <ArrowRight size={19} aria-hidden="true" />}
              </button>

              {!isWelcomeAudioActive ? (
                <button
                  type="button"
                  className="home-welcome-audio-btn"
                  onClick={onPlayWelcomeAudio}
                >
                  <Volume2 size={18} aria-hidden="true" />
                  <span>{isAr ? 'استمع للترحيب' : 'Listen to Welcome'}</span>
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
                        <span>{isAr ? 'استئناف' : 'Resume'}</span>
                      </>
                    ) : (
                      <>
                        <Pause size={16} aria-hidden="true" />
                        <span>{isAr ? 'إيقاف مؤقت' : 'Pause'}</span>
                      </>
                    )}
                  </button>
                  <button type="button" className="home-audio-mini-btn" onClick={onStopWelcomeAudio}>
                    <Square size={14} aria-hidden="true" />
                    <span>{isAr ? 'إيقاف' : 'Stop'}</span>
                  </button>
                  <button type="button" className="home-audio-mini-btn" onClick={onPlayWelcomeAudio}>
                    <RotateCcw size={14} aria-hidden="true" />
                    <span>{isAr ? 'إعادة' : 'Replay'}</span>
                  </button>
                </div>
              )}
            </div>

            {welcomeVoiceTried && welcomeAudioSource !== 'mp3' && welcomeVoiceNotice && (
              <div className="voice-notice-inline" role="status">
                <div>{welcomeVoiceNotice}</div>
                {!isAr && <div style={{ marginTop: 6, fontWeight: 600 }}>{welcomeTranscript}</div>}
              </div>
            )}

            {journey.isReturning && (
              <button
                type="button"
                className="home-resume-card"
                onClick={() => onExecuteResume(journey.resumeTarget)}
                aria-label={`${journey.ctaLabel}: ${journey.nextTitle}`}
              >
                <div className="home-resume-thumb">
                  <LessonCoverMedia book={currentBook} lang={appLang} />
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

            <div className="home-meta-footer">
              <div className="home-name-field">
                <label htmlFor="home-student-name">
                  {isAr ? 'اسم الطالب (اختياري)' : 'Student Name (Optional)'}
                </label>
                <input
                  id="home-student-name"
                  autoComplete="given-name"
                  placeholder={isAr ? 'اكتب اسمك ليظهر في رحلتك وشهادتك' : 'Enter your name for your journey & certificate'}
                  value={studentName}
                  onChange={e => onChangeStudentName(e.target.value)}
                />
              </div>
              <p className="home-author-credit">
                {isAr ? 'إعداد المعلم: عمر فرج الله' : 'Prepared by Teacher: Omar Farajallah'}
              </p>
            </div>
          </div>

          <div className="home-hero-scene-wrap">
            {!sceneFailed ? (
              <img
                src={getHomeLabSceneUrl()}
                alt={
                  isAr
                    ? 'طالب وطالبة محجبة يرتديان المعاطف البيضاء والنظارات الواقية والقفازات داخل مختبر كيمياء مضيء مع أدوات مختبر ومحاليل ملونة'
                    : 'Students wearing white lab coats, safety goggles, and gloves inside a bright chemistry laboratory with glassware and colorful solutions'
                }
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

      {/* 2. 8-Lesson Learning Journey Map */}
      <section className="home-journey-section" aria-labelledby="home-journey-heading">
        <div className="home-section-heading">
          <span className="home-heading-rule" aria-hidden="true" />
          <h2 id="home-journey-heading">{isAr ? 'رحلتك في الكيمياء' : 'Your Chemistry Journey'}</h2>
          <span className="home-heading-rule" aria-hidden="true" />
        </div>

        <div className="home-journey-grid">
          {books.map((book, idx) => {
            const isCompleted = journey.completedLessons.includes(book.index);
            const isLastOpened = journey.lastOpenedLessonIndex === book.index;
            const isCurrent = isLastOpened || (!isCompleted && journey.currentLessonIndex === book.index);
            const shortTitle = shortTitles[book.index] || book.title;
            const showDesktopArrow = idx % 4 !== 3;
            const showMobileArrow = idx < books.length - 1;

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
                    <LessonCoverMedia book={book} lang={appLang} />
                  </div>

                  <div className="home-node-text">
                    <span className="home-node-title">{shortTitle}</span>
                    <span className="home-node-state">
                      {isCompleted && isLastOpened
                        ? isAr
                          ? '✓ مكتمل · آخر درس مفتوح'
                          : '✓ Done · Last opened'
                        : isCompleted
                          ? isAr
                            ? '✓ مكتمل'
                            : '✓ Completed'
                          : isLastOpened
                            ? isAr
                              ? 'آخر درس مفتوح'
                              : 'Last opened'
                            : isCurrent
                              ? isAr
                                ? 'المحطة الحالية'
                                : 'Current stop'
                              : isAr
                                ? `الدرس ${book.index + 1}`
                                : `Lesson ${book.index + 1}`}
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
                    {isAr ? (
                      <ArrowLeft size={15} className="conn-desktop" />
                    ) : (
                      <ArrowRight size={15} className="conn-desktop" />
                    )}
                    <ArrowDown size={15} className="conn-mobile" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Quick Access Strip */}
      <section className="home-quick-section" aria-label={isAr ? 'الوصول السريع للأقسام' : 'Quick Access Sections'}>
        <div className="home-quick-grid">
          {QUICK_ACCESS_CARDS.map(card => (
            <button
              key={card.page}
              type="button"
              className={`home-quick-card tone-${card.tone}`}
              onClick={() => onNavigateSection(card.page)}
            >
              <div className="home-quick-copy">
                <h3>{isAr ? card.titleAr : card.titleEn}</h3>
                <p>{isAr ? card.subtitleAr : card.subtitleEn}</p>
              </div>
              <div className="home-quick-media">
                <img
                  src={getHomeSectionAssetUrl(card.imagePath)}
                  alt={isAr ? card.imageAltAr : card.imageAltEn}
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="home-quick-go" aria-hidden="true">
                {isAr ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
