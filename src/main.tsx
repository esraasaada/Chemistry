import Tutor, { useTutorProfile } from "./Tutor";
import type { TutorLink } from "./Tutor";
import type { LabSnapshot } from "./tutorLab";
import AdvancedLab, { LabProgress, type LabMode } from "./AdvancedLab";
import { LAB_COVERS, getLabCoverUrl } from "./labCovers";
import { buildAppHash, parseAppHash, type LabPageView } from "./navigationHash";
import { LmsAuthModal, type AuthModalIntent } from "./LmsAuthModal";
import { StudentLmsDashboard } from "./StudentLmsDashboard";
import { TeacherLmsDashboard } from "./TeacherLmsDashboard";
import { AnimatedBackdrop } from "./AnimatedBackdrop";
import { HomeView } from "./HomeView";
import { GamesCatalog, ActiveGameView } from "./GamesHub";
import { QuizView, QuizResultsView } from "./QuizSection";
import { LessonsCatalog, LessonBookReader } from "./LessonsBook";
import { LessonMiniActivityView } from "./LessonMiniActivities";
import {
  LESSON_BOOKS,
  LESSON_PATHWAYS,
  clearLastOpenedLessonIfMatches,
  getLocalizedLessonBook,
  loadSavedLessonPages,
  markPathwayStepDone,
  saveLessonPage,
} from "./lessonsData";
import {
  isLabPathwayLesson,
  loadPathwayStore,
  markPathwayStageDone,
  recordPathwayStage,
} from "./pathwayState";
import {
  getActiveUser,
  readLmsStore,
  subscribeLmsSync,
  teacherNeedsPasscodeClaim,
} from "./lmsStore";
import type { LmsStoreState } from "./lmsTypes";
import { calculateQuizPercentage } from "./quizData";
import { buildCurrentStudentRecord, touchLastActivity } from "./studentReport";
import {
  getLessonAudioText,
  getLessonAudioUrl,
  getWelcomeAudioText,
  getWelcomeAudioUrl,
} from "./audioManifest";
import { useTutorVoice, stopAllSpeech } from "./tutorVoice";
import { Lock, ShieldCheck, Sparkles } from "lucide-react";
import React, { useState, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { solutions, phStrong, mixStrong, indicatorColor, equivalenceMl } from "./chemistry";
import "./style.css";
import "./lms.css";

function initialMotionPref(): boolean {
  const saved = localStorage.getItem("motion");
  if (saved !== null) return saved !== "false";
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  return true;
}

interface SavedLabEntry {
  title: string;
  date: string;
  ph: number;
  added: number;
  classification: string;
}

function readSavedLabResults(): Partial<Record<LabMode, SavedLabEntry>> {
  try {
    const raw = JSON.parse(localStorage.getItem("chemistry-laboratory-v1") || "null");
    if (raw?.version === 1 && raw.results && typeof raw.results === "object") {
      return raw.results as Partial<Record<LabMode, SavedLabEntry>>;
    }
  } catch {
    /* ignore */
  }
  return {};
}

function App() {
  const initialRoute = useMemo(
    () => (typeof window !== "undefined" ? parseAppHash(window.location.hash) : null),
    [],
  );
  const profile = useTutorProfile();
  const appLang = profile.preferences.language;
  const isAr = appLang === "ar";
  const setAppLang = (lang: "ar" | "en") => {
    stopAllSpeech();
    profile.setPreferences({ ...profile.preferences, language: lang });
  };

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = appLang;
    document.documentElement.dir = appLang === "ar" ? "rtl" : "ltr";
    document.title = appLang === "ar" ? "عالم الحموض والقواعد" : "World of Acids & Bases";
  }, [appLang]);

  const [tutorRequest, setTutorRequest] = useState<TutorLink | null>(null);
  const [labSnapshot, setLabSnapshot] = useState<LabSnapshot | null>(null);
  const lessonAudio = useTutorVoice(appLang, true, profile.preferences.rate);
  const [lessonVoiceTried, setLessonVoiceTried] = useState(false);
  const [welcomeVoiceTried, setWelcomeVoiceTried] = useState(false);
  const [reportTick, setReportTick] = useState(0);

  function openTutor(mode: TutorLink["mode"]) {
    setTutorRequest(previous => ({ mode, id: (previous?.id || 0) + 1 }));
  }

  const [page, P] = useState(initialRoute?.page ?? "الرئيسية");
  const [name, N] = useState(localStorage.getItem("student") || "");
  const [dark, D] = useState(localStorage.getItem("dark") === "true");
  const [motion, setMotion] = useState(initialMotionPref);
  const [done, S] = useState<number[]>(JSON.parse(localStorage.getItem("done") || "[]"));
  const [li, L] = useState(initialRoute?.li ?? 0);
  const [lab, B] = useState(initialRoute?.lab ?? 0);
  const [labView, setLabView] = useState<LabPageView>(initialRoute?.labView ?? "covers");
  const [solution, U] = useState(0);
  const [acid, A] = useState(0.1);
  const [base, C] = useState(0.1);
  const [av, V] = useState(25);
  const [bv, W] = useState(25);
  const [added, T] = useState(0);
  const [indicator, I] = useState<"universal" | "phenolphthalein" | "litmus">("universal");
  const [answers, F] = useState<Record<number, number>>({});
  const [score, H] = useState(Number(localStorage.getItem("score") || 0));
  const [game, G] = useState(initialRoute?.game ?? 0);
  const [points, J] = useState(Number(localStorage.getItem("points") || 0));
  const [lessonPageRequestKey, setLessonPageRequestKey] = useState(0);
  const [activePathway, setActivePathway] = useState<{ lessonIndex: number; stepIdx: number } | null>(
    initialRoute?.activePathway ?? null,
  );

  const [lmsStore, setLmsStore] = useState<LmsStoreState>(() => readLmsStore());
  const [authModalIntent, setAuthModalIntent] = useState<AuthModalIntent | null>(null);
  const activeUser = useMemo(() => getActiveUser(lmsStore), [lmsStore]);

  useEffect(() => {
    const unsubscribe = subscribeLmsSync(next => setLmsStore(next));
    const handleOnline = () => setLmsStore(readLmsStore());
    window.addEventListener("online", handleOnline);
    return () => {
      unsubscribe();
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  useEffect(() => {
    if (activeUser?.role === "student" && activeUser.fullName && activeUser.fullName !== name) {
      N(activeUser.fullName);
    }
  }, [activeUser?.id]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const nextHash = buildAppHash({ page, li, lab, labView, game, activePathway });
    if (window.location.hash !== nextHash) {
      try {
        window.history.replaceState(null, "", nextHash);
      } catch {
        /* ignore */
      }
    }
  }, [page, li, lab, labView, game, activePathway]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleHashChange = () => {
      const parsed = parseAppHash(window.location.hash);
      if (!parsed) return;
      stopAllSpeech();
      P(parsed.page);
      if (typeof parsed.li === "number") L(parsed.li);
      if (typeof parsed.lab === "number") B(parsed.lab);
      if (parsed.labView) setLabView(parsed.labView);
      if (typeof parsed.game === "number") G(parsed.game);
      if (parsed.activePathway !== undefined) setActivePathway(parsed.activePathway);
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    localStorage.setItem("student", name);
    localStorage.setItem("done", JSON.stringify(done));
    localStorage.setItem("score", String(score));
    localStorage.setItem("points", String(points));
    localStorage.setItem("dark", String(dark));
    localStorage.setItem("motion", String(motion));
  }, [name, done, score, points, dark, motion]);

  useEffect(() => {
    setLessonVoiceTried(false);
    setWelcomeVoiceTried(false);
    if (lessonAudio.activeId?.startsWith("lesson-")) stopAllSpeech();
    if (page !== "الرئيسية" && lessonAudio.activeId?.startsWith("welcome-")) stopAllSpeech();
    if (page !== "لعبة" && lessonAudio.activeId?.startsWith("game-")) stopAllSpeech();
    if (page !== "الاختبارات" && page !== "النتيجة" && lessonAudio.activeId?.startsWith("quiz-")) stopAllSpeech();
    if (page !== "نشاط-الدرس" && lessonAudio.activeId?.startsWith("mini-")) stopAllSpeech();
  }, [li, page, appLang]);

  const lessonSpeechId = `lesson-${li}-${appLang}`;
  const lessonAudioUrl = getLessonAudioUrl(li, appLang);
  const lessonAudioText = getLessonAudioText(li, appLang);

  function speakLesson() {
    setLessonVoiceTried(true);
    lessonAudio.playFile(
      lessonAudioUrl,
      lessonAudioText,
      lessonSpeechId,
      undefined,
      { strictMp3: appLang === "ar" },
    );
  }

  const welcomeAudioUrl = getWelcomeAudioUrl(appLang);
  const welcomeText = getWelcomeAudioText(appLang);
  const welcomeAudioId = `welcome-${appLang}`;
  const isWelcomeAudioActive =
    lessonAudio.activeId === welcomeAudioId &&
    (lessonAudio.status === "speaking" || lessonAudio.status === "paused" || lessonAudio.status === "loading");

  function playWelcomeAudio() {
    setWelcomeVoiceTried(true);
    lessonAudio.playFile(welcomeAudioUrl, welcomeText, welcomeAudioId);
  }

  const ph =
    lab === 2
      ? mixStrong(acid, av, base, bv)
      : lab === 3
        ? mixStrong(acid, av, base, added)
        : solutions[solution].ph ?? phStrong(solutions[solution].kind, solutions[solution].concentration);

  const curve = Array.from({ length: 51 }, (_, i) => ({
    v: (i * equivalenceMl(acid, av, base)) / 25,
    ph: Number(mixStrong(acid, av, base, (i * equivalenceMl(acid, av, base)) / 25).toFixed(2)),
  }));

  function finishQuiz() {
    const pct = calculateQuizPercentage(answers);
    H(pct);
    touchLastActivity(true);
    setReportTick(t => t + 1);
    P("النتيجة");
  }

  const currentRecord = useMemo(
    () =>
      buildCurrentStudentRecord({
        name,
        lessonsDone: done,
        quizScore: score,
        gamePoints: points,
        tutorProgress: profile.progress,
        lang: appLang,
      }),
    [name, done, score, points, profile.progress, reportTick, appLang],
  );

  const pathwaySpec = activePathway
    ? LESSON_PATHWAYS.find(p => p.lessonIndex === activePathway.lessonIndex) ?? null
    : null;
  const currentPathwayStep =
    activePathway && pathwaySpec ? pathwaySpec.steps[activePathway.stepIdx] ?? null : null;
  const nextPathwayStep =
    activePathway && pathwaySpec ? pathwaySpec.steps[activePathway.stepIdx + 1] ?? null : null;

  function openLessonAtPage(lessonIndex: number, pageIndex?: number) {
    stopAllSpeech();
    const targetPageIdx = pageIndex ?? (loadSavedLessonPages()[lessonIndex] ?? 0);
    saveLessonPage(lessonIndex, targetPageIdx);
    if (isLabPathwayLesson(lessonIndex)) {
      recordPathwayStage(lessonIndex, "learn", { learnPage: targetPageIdx });
    }
    setActivePathway(null);
    L(lessonIndex);
    setLessonPageRequestKey(k => k + 1);
    P("درس");
    setReportTick(t => t + 1);
  }

  function launchPathwayStep(lessonIndex: number, stepIdx: number) {
    const spec = LESSON_PATHWAYS.find(p => p.lessonIndex === lessonIndex);
    const step = spec?.steps[stepIdx];
    stopAllSpeech();
    if (!step) {
      openLessonAtPage(lessonIndex);
      return;
    }
    setActivePathway({ lessonIndex, stepIdx });
    if (step.kind === "lab") {
      if (isLabPathwayLesson(lessonIndex)) {
        recordPathwayStage(lessonIndex, "try", { markPrevDone: true });
      }
      B(step.labIndex ?? 0);
      T(0);
      setLabView("workspace");
      P("المختبر");
    } else if (step.kind === "game") {
      G(step.gameIndex ?? 0);
      P("لعبة");
    } else if (step.kind === "mini-activity") {
      P("نشاط-الدرس");
    } else if (step.kind === "quiz") {
      if (isLabPathwayLesson(lessonIndex)) {
        recordPathwayStage(lessonIndex, "check");
      }
      P("الاختبارات");
    }
    setReportTick(t => t + 1);
  }

  function returnToPathwayLesson() {
    stopAllSpeech();
    if (!activePathway) {
      P("الدروس");
      return;
    }
    const targetLessonIdx = activePathway.lessonIndex;
    openLessonAtPage(targetLessonIdx);
  }

  function navigateSection(targetPage: string) {
    setActivePathway(null);
    if (targetPage === "المختبر") setLabView("covers");
    P(targetPage);
  }

  const rootClass = ["app", dark ? "dark" : "", motion ? "" : "motion-off"].filter(Boolean).join(" ");

  return (
    <div className={rootClass}>
      <AnimatedBackdrop enabled={motion} />

      <header>
        <strong>⚗️ {isAr ? "عالم الحموض والقواعد" : "World of Acids & Bases"}</strong>
        <nav aria-label={isAr ? "التنقل الرئيسي" : "Main navigation"}>
          {[
            { id: "الرئيسية", ar: "الرئيسية", en: "Home" },
            { id: "الدروس", ar: "الدروس", en: "Lessons" },
            { id: "المختبر", ar: "المختبر", en: "Lab" },
            { id: "الألعاب", ar: "الألعاب", en: "Games" },
            { id: "الاختبارات", ar: "الاختبارات", en: "Quizzes" },
            { id: "لوحتي", ar: "لوحتي", en: "My Dashboard" },
            { id: "المعلم", ar: "المعلم", en: "Teacher" },
          ].map(item => (
            <button key={item.id} className={page === item.id ? "active" : ""} onClick={() => navigateSection(item.id)}>
              {isAr ? item.ar : item.en}
            </button>
          ))}
        </nav>
        <div className="header-tools">
          <div className="lang-segmented" role="group" aria-label={isAr ? "تبديل اللغة" : "Language switcher"}>
            <button
              type="button"
              className={appLang === "ar" ? "active" : ""}
              aria-pressed={appLang === "ar"}
              onClick={() => setAppLang("ar")}
            >
              العربية
            </button>
            <button
              type="button"
              className={appLang === "en" ? "active" : ""}
              aria-pressed={appLang === "en"}
              onClick={() => setAppLang("en")}
            >
              English
            </button>
          </div>
          <button
            type="button"
            className="motion-toggle-btn"
            aria-pressed={!motion}
            onClick={() => setMotion(m => !m)}
          >
            <Sparkles size={15} aria-hidden="true" />
            {motion ? (isAr ? "إيقاف الحركة" : "Pause Motion") : (isAr ? "تشغيل الحركة" : "Enable Motion")}
          </button>
          <button type="button" onClick={() => D(!dark)}>
            {dark ? (isAr ? "☀️ نهاري" : "☀️ Light") : (isAr ? "🌙 ليلي" : "🌙 Dark")}
          </button>
        </div>
      </header>

      <main>
        {page === "الرئيسية" && (
          <HomeView
            studentName={name}
            onChangeStudentName={N}
            done={done}
            quizScore={score}
            gamePoints={points}
            appLang={appLang}
            refreshKey={reportTick}
            isWelcomeAudioActive={isWelcomeAudioActive}
            welcomeAudioStatus={lessonAudio.status}
            welcomeVoiceTried={welcomeVoiceTried}
            welcomeAudioSource={lessonAudio.source}
            welcomeVoiceNotice={lessonAudio.voiceNotice}
            onPlayWelcomeAudio={playWelcomeAudio}
            onPauseWelcomeAudio={lessonAudio.pause}
            onStopWelcomeAudio={lessonAudio.stop}
            onExecuteResume={target => {
              if (target.type === "pathway") {
                launchPathwayStep(target.lessonIndex, target.stepIdx);
              } else if (target.type === "lesson") {
                openLessonAtPage(target.lessonIndex, target.pageIndex);
              } else {
                navigateSection(target.page);
              }
            }}
            onOpenLesson={idx => openLessonAtPage(idx)}
            onNavigateSection={targetPage => navigateSection(targetPage)}
          />
        )}

        {page === "الدروس" && (
          <LessonsCatalog
            done={done}
            lang={appLang}
            onOpenLesson={idx => openLessonAtPage(idx)}
          />
        )}

        {page === "درس" && (
          <LessonBookReader
            lessonIndex={li}
            done={done}
            appLang={appLang}
            onChangeLang={setAppLang}
            lessonAudio={lessonAudio}
            lessonSpeechId={lessonSpeechId}
            lessonSpeechScript={lessonAudioText}
            lessonVoiceTried={lessonVoiceTried}
            onSpeakLesson={speakLesson}
            onAskTutor={() => openTutor("lesson")}
            onLessonActivity={() => setReportTick(t => t + 1)}
            pageRequestKey={lessonPageRequestKey}
            onCompleteLesson={idx => {
              S([...new Set([...done, idx])]);
              clearLastOpenedLessonIfMatches(idx);
              touchLastActivity(false);
              setReportTick(t => t + 1);
              setActivePathway(null);
              P("الدروس");
            }}
            onStartPathway={idx => launchPathwayStep(idx, 0)}
            onStartQuizStage={idx => {
              const spec = LESSON_PATHWAYS.find(p => p.lessonIndex === idx);
              const qStepIdx = spec ? spec.steps.findIndex(s => s.kind === "quiz") : -1;
              launchPathwayStep(idx, qStepIdx >= 0 ? qStepIdx : 1);
            }}
            onNavigateAction={target => {
              setActivePathway(null);
              if (target.targetPage === "المختبر") {
                B(target.labIndex ?? 0);
                T(0);
                setLabView("workspace");
                P("المختبر");
              } else {
                G(target.gameIndex ?? 0);
                P("لعبة");
              }
            }}
            onBackToCatalog={() => {
              setActivePathway(null);
              P("الدروس");
            }}
          />
        )}

        {page === "نشاط-الدرس" &&
          activePathway &&
          currentPathwayStep?.kind === "mini-activity" &&
          currentPathwayStep.miniActivityId && (
            <LessonMiniActivityView
              activityId={currentPathwayStep.miniActivityId}
              lang={appLang}
              nextStepLabel={
                appLang === "ar"
                  ? nextPathwayStep?.buttonLabelAr || "اختبر فهمك"
                  : nextPathwayStep?.buttonLabelEn || "Check Understanding"
              }
              onComplete={() => {
                markPathwayStepDone(activePathway.lessonIndex, activePathway.stepIdx);
                touchLastActivity(false);
                setReportTick(t => t + 1);
              }}
              onNextStep={() => {
                markPathwayStepDone(activePathway.lessonIndex, activePathway.stepIdx);
                launchPathwayStep(activePathway.lessonIndex, activePathway.stepIdx + 1);
              }}
              onReturnToLesson={returnToPathwayLesson}
            />
          )}

        {page === "المختبر" && (
          <div className="lab-hub-shell">
            {labView === "covers" && [0, 2, 3].includes(lab) ? (
              <section className="lab-covers-hub" aria-label={isAr ? "تجارب المختبر الافتراضي" : "Virtual Lab Experiments"}>
                <div className="lab-covers-hero">
                  <div>
                    <span className="section-eyebrow">
                      {isAr ? "تعلّم بالاكتشاف • محاكاة تفاعلية" : "Learn by Discovery • Interactive Simulation"}
                    </span>
                    <h1>{isAr ? "المختبر الكيميائي الافتراضي" : "Virtual Chemistry Lab"}</h1>
                    <p>
                      {isAr
                        ? "اختر تجربة من التجارب الثلاث المطوّرة للبدء بطاولة العمل الرقمية، الخطوات الموجّهة، والقراءات الفورية."
                        : "Choose one of the three interactive experiments to open the digital workbench, guided steps, and live sensor readings."}
                    </p>
                  </div>
                  <button type="button" className="primary" onClick={() => openTutor("lab")}>
                    {isAr ? "ساعدني في التجربة" : "Guide My Experiment"}
                  </button>
                </div>

                <LabProgress lang={appLang} />

                <div className="lab-covers-grid">
                  {LAB_COVERS.map(cover => {
                    const isEn = appLang === "en";
                    return (
                      <article key={cover.mode} className="lab-cover-card">
                        <div className="lab-cover-media">
                          <img
                            src={getLabCoverUrl(cover.mode)}
                            alt={isEn ? cover.titleEn : cover.titleAr}
                            loading="lazy"
                            onError={e => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>
                        <div className="lab-cover-body">
                          <span className="lab-cover-tools">{isEn ? cover.toolsEn : cover.toolsAr}</span>
                          <h2>{isEn ? cover.titleEn : cover.titleAr}</h2>
                          <p>{isEn ? cover.subtitleEn : cover.subtitleAr}</p>
                          <div className="lab-cover-footer">
                            <span className="lab-cover-points">✦ {isEn ? cover.badgeEn : cover.badgeAr}</span>
                            <button
                              type="button"
                              className="primary lab-cover-open-btn"
                              onClick={() => {
                                B(cover.labIndex);
                                T(0);
                                setLabView("workspace");
                              }}
                            >
                              {isEn ? "Open Experiment" : "افتح التجربة"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <details className="lab-legacy-drawer">
                  <summary>
                    {isAr
                      ? "عروض توضيحية إضافية (الكواشف، التأين، الأمطار الحمضية)"
                      : "Additional Demonstrations (Indicators, Ionization, Acid Rain)"}
                  </summary>
                  <div className="tabs">
                    {[
                      { label: isAr ? "الكواشف" : "Indicators", idx: 1 },
                      { label: isAr ? "التأين" : "Ionization", idx: 4 },
                      { label: isAr ? "الأمطار الحمضية" : "Acid Rain", idx: 5 },
                    ].map(item => (
                      <button
                        key={item.idx}
                        type="button"
                        onClick={() => {
                          B(item.idx);
                          T(0);
                          setLabView("workspace");
                        }}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </details>
              </section>
            ) : [0, 2, 3].includes(lab) ? (
              <AdvancedLab
                key={lab}
                mode={lab === 0 ? "measure" : lab === 2 ? "neutral" : "titrate"}
                student={profile.preferences.useName ? name : ""}
                lang={appLang}
                onLangChange={setAppLang}
                onTutorState={setLabSnapshot}
                onSelectMode={(nextMode: LabMode) => {
                  const targetIdx = nextMode === "measure" ? 0 : nextMode === "neutral" ? 2 : 3;
                  B(targetIdx);
                  T(0);
                }}
                onBackToCovers={() => setLabView("covers")}
                onOpenDashboard={() => navigateSection("لوحتي")}
                pathwayNext={
                  activePathway &&
                  currentPathwayStep?.kind === "lab" &&
                  currentPathwayStep.labIndex === lab
                    ? {
                        lessonTitle: getLocalizedLessonBook(activePathway.lessonIndex, appLang)?.title || "",
                        nextStepLabel:
                          appLang === "ar"
                            ? nextPathwayStep?.buttonLabelAr || "العودة إلى الدرس"
                            : nextPathwayStep?.buttonLabelEn || "Return to Lesson",
                        nextStepIcon: nextPathwayStep?.kind === "game" ? "game" : "quiz",
                        completedStages: loadPathwayStore().lessons[activePathway.lessonIndex]?.completedStages,
                        onNextStep: () => {
                          if (isLabPathwayLesson(activePathway.lessonIndex)) {
                            markPathwayStageDone(activePathway.lessonIndex, "try");
                          }
                          markPathwayStepDone(activePathway.lessonIndex, activePathway.stepIdx);
                          launchPathwayStep(activePathway.lessonIndex, activePathway.stepIdx + 1);
                        },
                        onReturnToLesson: returnToPathwayLesson,
                        onExperimentSaved: () => {
                          if (isLabPathwayLesson(activePathway.lessonIndex)) {
                            markPathwayStageDone(activePathway.lessonIndex, "try");
                          }
                          markPathwayStepDone(activePathway.lessonIndex, activePathway.stepIdx);
                          setReportTick(t => t + 1);
                        },
                      }
                    : undefined
                }
                onActivity={() => {
                  touchLastActivity(false);
                  setReportTick(t => t + 1);
                }}
              />
            ) : (
              <>
                <div className="lab-legacy-topbar">
                  <button
                    type="button"
                    onClick={() => {
                      B(0);
                      setLabView("covers");
                    }}
                  >
                    {isAr ? "العودة إلى التجارب المطوّرة" : "Back to Interactive Experiments"}
                  </button>
                </div>
                <div className="legacy-lab-notice">
                  <strong>
                    {isAr ? "عرض أولي — لم يُطوّر إلى تجربة متكاملة بعد" : "Preview Demo — Not a full experiment yet"}
                  </strong>
                  {lab === 1
                    ? isAr
                      ? "ألوان الكواشف هنا تقريبية؛ لا تتضمن إضافة قطارات أو نموذج اتزان للكاشف."
                      : "Indicator colors shown here are illustrative and do not simulate equilibrium drops."
                    : lab === 4
                      ? isAr
                        ? "الجسيمات رموز توضيحية ثابتة، ولا تحسب نسب تأين الأحماض أو القواعد الضعيفة."
                        : "Particles are schematic illustrations and do not compute weak-electrolyte dissociation."
                      : isAr
                        ? "هذا العرض لا يحسب استجابة النباتات أو التربة أو المياه للأمطار الحمضية؛ لا توجد نتائج بيئية كمية."
                        : "This preview illustrates pH impact qualitatively without quantitative soil or ecological modeling."}{" "}
                  {isAr ? "لا تُمنح نقاط أو شارات على هذا العرض." : "No badges or XP are awarded for this preview."}
                </div>
                <div className="lab">
                  <section className="controls">
                    <h2>
                      {(isAr
                        ? ["قياس الرقم الهيدروجيني", "اختبار الكواشف", "تفاعل التعادل", "المعايرة الحمضية القاعدية", "قوة الحموض والقواعد", "الأمطار الحمضية"]
                        : ["Measuring pH", "Indicator Testing", "Neutralization", "Acid-Base Titration", "Acid & Base Strength", "Acid Rain"])[lab]}
                    </h2>
                    {[0, 1, 4, 5].includes(lab) ? (
                      <label>
                        {isAr ? "اختر المحلول" : "Select Solution"}
                        <select value={solution} onChange={e => U(+e.target.value)}>
                          {solutions.map((s, i) => (
                            <option key={s.name} value={i}>
                              {isAr ? s.name : s.nameEn}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : (
                      <>
                        <label>
                          {isAr ? "تركيز الحمض (مول/لتر)" : "Acid Concentration (mol/L)"}
                          <input type="number" min=".0001" max="1" step=".01" value={acid} onChange={e => A(Math.max(0.0001, +e.target.value))} />
                        </label>
                        <label>
                          {isAr ? "تركيز القاعدة (مول/لتر)" : "Base Concentration (mol/L)"}
                          <input type="number" min=".0001" max="1" step=".01" value={base} onChange={e => C(Math.max(0.0001, +e.target.value))} />
                        </label>
                        <label>
                          {isAr ? "حجم الحمض (مل)" : "Acid Volume (mL)"}
                          <input type="number" min="1" value={av} onChange={e => V(Math.max(1, +e.target.value))} />
                        </label>
                        {lab === 2 ? (
                          <label>
                            {isAr ? "حجم القاعدة (مل)" : "Base Volume (mL)"}
                            <input type="number" min="0" value={bv} onChange={e => W(Math.max(0, +e.target.value))} />
                          </label>
                        ) : (
                          <>
                            <button onClick={() => T(added + 0.5)}>{isAr ? "أضف قطرة (0.5 مل)" : "Add Drop (0.5 mL)"}</button>
                            <button onClick={() => T(added + 5)}>{isAr ? "أضف 5 مل" : "Add 5 mL"}</button>
                            <button onClick={() => T(0)}>{isAr ? "أعد التجربة" : "Reset"}</button>
                          </>
                        )}
                      </>
                    )}
                    {lab === 1 && (
                      <label>
                        {isAr ? "الكاشف" : "Indicator"}
                        <select value={indicator} onChange={e => I(e.target.value as "universal" | "phenolphthalein" | "litmus")}>
                          <option value="universal">{isAr ? "الكاشف العام" : "Universal Indicator"}</option>
                          <option value="phenolphthalein">{isAr ? "الفينولفثالين" : "Phenolphthalein"}</option>
                          <option value="litmus">{isAr ? "تباع الشمس" : "Litmus"}</option>
                        </select>
                      </label>
                    )}
                    <p>{isAr ? "الهدف: تعرّف أثر المحلول والمتغيرات على الرقم الهيدروجيني." : "Goal: Observe how solutions and variables affect pH."}</p>
                    <p>{isAr ? "الفرضية: توقّع النتيجة ثم قارنها بالقياس." : "Hypothesis: Predict the pH before checking the meter."}</p>
                    <p>{isAr ? "السلامة: محاكاة رقمية؛ لا تتذوق المواد الكيميائية." : "Safety: Virtual simulation; never taste laboratory chemicals."}</p>
                  </section>

                  <section className="experiment">
                    <div className="meter">
                      {isAr ? "جهاز القياس" : "pH Meter"} <b>{Number.isFinite(ph) ? ph.toFixed(2) : "—"}</b>
                      <small>
                        {ph < 7
                          ? isAr ? "محلول حمضي" : "Acidic Solution"
                          : ph > 7
                            ? isAr ? "محلول قاعدي" : "Basic Solution"
                            : isAr ? "محلول متعادل" : "Neutral Solution"}
                      </small>
                    </div>
                    <div className="bench">
                      <div className="flask">
                        <div className="liquid" style={{ background: indicatorColor(ph, lab === 1 ? indicator : "universal") }}></div>
                      </div>
                      <div className="dropper">💧</div>
                    </div>
                    <p>{isAr ? "اللون الناتج يمثل الكاشف المستخدم بصورة تعليمية." : "The color illustrates the selected indicator response."}</p>
                    {lab === 3 && (
                      <>
                        <p>
                          {isAr
                            ? `حجم التكافؤ النظري: ${equivalenceMl(acid, av, base).toFixed(2)} مل — الحجم المضاف: ${added.toFixed(1)} مل`
                            : `Equivalence volume: ${equivalenceMl(acid, av, base).toFixed(2)} mL — Added volume: ${added.toFixed(1)} mL`}
                        </p>
                        <div className="chart">
                          <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={curve}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="v" />
                              <YAxis domain={[0, 14]} />
                              <Tooltip />
                              <Line type="monotone" dataKey="ph" stroke="#14b8a6" dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </>
                    )}
                    {lab === 4 && (
                      <div className="particles">
                        {Array.from({ length: 20 }, (_, i) => (
                          <span key={i}>{solutions[solution].kind === "neutral" ? "💧" : i % 3 === 0 ? "◯" : "●"}</span>
                        ))}
                      </div>
                    )}
                    {lab === 5 && (
                      <p>
                        {isAr
                          ? "انخفاض الرقم الهيدروجيني لمياه الأمطار قد يزيد من تآكل بعض المواد ويؤثر في الكائنات الحية."
                          : "Lower rainwater pH increases material corrosion and stresses aquatic ecosystems."}
                      </p>
                    )}
                  </section>
                </div>
              </>
            )}
          </div>
        )}

        {page === "الألعاب" && (
          <GamesCatalog
            totalPoints={points}
            lang={appLang}
            onOpenGame={idx => {
              setActivePathway(null);
              G(idx);
              P("لعبة");
            }}
          />
        )}

        {page === "لعبة" && (
          <ActiveGameView
            gameIndex={game}
            lang={appLang}
            variant={
              activePathway && currentPathwayStep?.kind === "game" && currentPathwayStep.gameIndex === game
                ? currentPathwayStep.gameVariant || "default"
                : "default"
            }
            totalPoints={points}
            motionEnabled={motion}
            pathwayNext={
              activePathway && currentPathwayStep?.kind === "game" && currentPathwayStep.gameIndex === game
                ? {
                    lessonTitle: getLocalizedLessonBook(activePathway.lessonIndex, appLang)?.title || "",
                    nextStepLabel:
                      appLang === "ar"
                        ? nextPathwayStep?.buttonLabelAr || "العودة إلى الدرس"
                        : nextPathwayStep?.buttonLabelEn || "Return to Lesson",
                    onNextStep: () => {
                      markPathwayStepDone(activePathway.lessonIndex, activePathway.stepIdx);
                      launchPathwayStep(activePathway.lessonIndex, activePathway.stepIdx + 1);
                    },
                    onReturnToLesson: returnToPathwayLesson,
                  }
                : undefined
            }
            onAddPoints={delta => {
              J(prev => prev + delta);
              touchLastActivity(false);
              setReportTick(t => t + 1);
            }}
            onCompleteGame={() => {
              if (activePathway && currentPathwayStep?.kind === "game" && currentPathwayStep.gameIndex === game) {
                markPathwayStepDone(activePathway.lessonIndex, activePathway.stepIdx);
              }
            }}
            onBack={() => {
              setActivePathway(null);
              P("الألعاب");
            }}
          />
        )}

        {page === "الاختبارات" && (
          <QuizView
            lang={appLang}
            onLangChange={setAppLang}
            answers={answers}
            onSelectAnswer={(qIndex, optionIndex) => F(prev => ({ ...prev, [qIndex]: optionIndex }))}
            onFinish={finishQuiz}
            onReset={() => F({})}
            focusedLessonIndex={
              activePathway && currentPathwayStep?.kind === "quiz"
                ? currentPathwayStep.quizLessonIndex ?? activePathway.lessonIndex
                : null
            }
            onReturnToLesson={
              activePathway && currentPathwayStep?.kind === "quiz" ? returnToPathwayLesson : undefined
            }
            onReviewLessonPage={(lessonIdx, pageIdx) => openLessonAtPage(lessonIdx, pageIdx)}
            onOpenTryLab={lessonIdx => launchPathwayStep(lessonIdx, 0)}
            onSwitchToFullQuiz={
              activePathway && currentPathwayStep?.kind === "quiz"
                ? () => setActivePathway(null)
                : undefined
            }
            onCompleteFocusedQuiz={lessonIdx => {
              if (activePathway) {
                markPathwayStepDone(lessonIdx, activePathway.stepIdx);
              }
              if (isLabPathwayLesson(lessonIdx)) {
                markPathwayStageDone(lessonIdx, "check");
              }
              setReportTick(t => t + 1);
            }}
          />
        )}

        {page === "النتيجة" && (
          <QuizResultsView
            lang={appLang}
            onLangChange={setAppLang}
            answers={answers}
            score={score}
            onRetake={() => {
              F({});
              navigateSection("الاختبارات");
            }}
          />
        )}

        {page === "لوحتي" && (
          <StudentLmsDashboard
            store={lmsStore}
            activeUser={activeUser}
            studentName={name}
            onUpdateStudentName={N}
            lang={appLang}
            onLangChange={setAppLang}
            currentRecord={currentRecord}
            done={done}
            quizScore={score}
            quizAnswers={answers}
            gamePoints={points}
            tutorProgress={profile.progress}
            savedLabs={readSavedLabResults()}
            onStoreChange={setLmsStore}
            onOpenAuthModal={intent => setAuthModalIntent(intent)}
            onOpenLesson={(lessonIdx, pageIdx) => {
              const targetPageIdx = pageIdx ?? (loadSavedLessonPages()[lessonIdx] ?? 0);
              saveLessonPage(lessonIdx, targetPageIdx);
              setActivePathway(null);
              L(lessonIdx);
              P("درس");
            }}
            onOpenLab={labIndex => {
              setActivePathway(null);
              B(labIndex);
              T(0);
              setLabView("workspace");
              P("المختبر");
            }}
            onOpenQuizSection={() => navigateSection("الاختبارات")}
            onOpenGames={() => navigateSection("الألعاب")}
            onAskTutor={() => openTutor("lesson")}
          />
        )}

        {page === "المعلم" && (
          activeUser?.role === "teacher" ? (
            <TeacherLmsDashboard
              store={lmsStore}
              teacher={activeUser}
              currentDeviceRecord={currentRecord}
              lang={appLang}
              onLangChange={setAppLang}
              onStoreChange={setLmsStore}
            />
          ) : (
            <section
              className="lms-empty-state"
              dir={isAr ? "rtl" : "ltr"}
              aria-label={isAr ? "بوابة المعلم المحمية" : "Protected Teacher Portal"}
            >
              <div className="lms-auth-icon">
                <Lock size={22} />
              </div>
              <h2>
                {activeUser?.role === "student"
                  ? isAr
                    ? "لوحة المعلم مخصصة لحساب المعلم عمر فرج الله فقط"
                    : "Teacher Dashboard is restricted to Teacher Omar Farajallah's account"
                  : teacherNeedsPasscodeClaim(lmsStore)
                    ? isAr
                      ? "تفعيل بوابة المعلم عمر فرج الله"
                      : "Activate Teacher Omar Farajallah Portal"
                    : isAr
                      ? "تسجيل دخول المعلم عمر فرج الله"
                      : "Teacher Omar Farajallah Sign In"}
              </h2>
              <p className="lms-muted-text">
                {activeUser?.role === "student"
                  ? isAr
                    ? "أنت مسجّل الدخول حالياً بحساب طالب، ولا يمكن لحساب الطالب استعراض سجلات الصف أو تعديل الدرجات."
                    : "You are currently signed in with a student account. Students cannot access class records or modify grades."
                  : isAr
                    ? "للوصول إلى إدارة الصفوف والواجبات والاختبارات وسجل الدرجات وتحليلات الذكاء الاصطناعي، يرجى المصادقة كمعلم."
                    : "To manage classes, assignments, quizzes, gradebooks, and analytics, please authenticate as Teacher."}
              </p>
              <button
                type="button"
                className="lms-btn-primary"
                onClick={() => setAuthModalIntent("teacher")}
              >
                <ShieldCheck size={16} />
                {teacherNeedsPasscodeClaim(lmsStore)
                  ? isAr
                    ? "تفعيل حساب المعلم لأول مرة"
                    : "Activate Teacher Account (First Time)"
                  : isAr
                    ? "دخول المعلم"
                    : "Teacher Sign In"}
              </button>
            </section>
          )
        )}
      </main>

      <footer>
        {isAr
          ? "عالم الحموض والقواعد • إعداد المعلم: عمر فرج الله • منصة تعليمية تفاعلية"
          : "World of Acids & Bases • Prepared by Teacher: Omar Farajallah • Interactive Learning Platform"}
      </footer>

      <LmsAuthModal
        open={authModalIntent !== null}
        intent={authModalIntent || "student"}
        lang={appLang}
        store={lmsStore}
        activeUser={activeUser}
        onClose={() => setAuthModalIntent(null)}
        onSuccess={(nextStore, user) => {
          setLmsStore(nextStore);
          if (user.role === "student") {
            N(user.fullName);
          }
          setAuthModalIntent(null);
        }}
      />

      <Tutor
        name={name}
        setName={N}
        lesson={li}
        page={page}
        lab={page === "المختبر" && [0, 2, 3].includes(lab) ? labSnapshot : null}
        request={tutorRequest}
        navigate={navigateSection}
        onActivity={() => {
          touchLastActivity(false);
          setReportTick(t => t + 1);
        }}
        {...profile}
      />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
