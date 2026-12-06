import Tutor, { TutorProgress, useTutorProfile } from "./Tutor";
import type { TutorLink } from "./Tutor";
import type { LabSnapshot } from "./tutorLab";
import AdvancedLab, { LabProgress } from "./AdvancedLab";
import { Certificate } from "./Certificate";
import { TeacherDashboard } from "./TeacherDashboard";
import { AnimatedBackdrop } from "./AnimatedBackdrop";
import { LabCharacter } from "./LabCharacters";
import { buildCurrentStudentRecord, downloadStudentReportJson, touchLastActivity } from "./studentReport";
import { getLessonAudioText, getLessonAudioUrl } from "./audioManifest";
import { useTutorVoice, stopAllSpeech } from "./tutorVoice";
import { Download, Pause, Play, RotateCcw, Sparkles, Square, Volume2 } from "lucide-react";
import React, { useState, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { solutions, phStrong, mixStrong, indicatorColor, equivalenceMl } from "./chemistry";
import "./style.css";
import heroImage from "./assets/chemistry-lab.webp";

const lessons = [
  ["مقدمة في الحموض والقواعد", "الحمض يمنح أيونات الهيدروجين في الماء، والقاعدة تزيد أيونات الهيدروكسيد وفق نموذج أرهينيوس. لا تتذوق مواد المختبر مطلقاً.", "كيف يختلف عصير الليمون عن الصابون؟", "صنّف الليمون والصابون والماء", "ابحث عن مواد منزلية وناقش سلامة التعامل معها"],
  ["نظريات الحموض والقواعد", "أرهينيوس يفسر المحاليل المائية؛ برونستد–لوري: الحمض مانح بروتون والقاعدة مستقبله؛ لويس: الحمض مستقبل زوج إلكتروني والقاعدة مانحه.", "هل تعمل كل القواعد بوجود OH⁻؟", "حدد مانح البروتون في HCl + H₂O", "فسّر عمل الأمونيا كقاعدة"],
  ["الرقم الهيدروجيني", "الرقم الهيدروجيني هو سالب لوغاريتم نشاط أيونات الهيدرونيوم، ويُستخدم التركيز تقريباً في المحاليل المخففة. في الماء عند 25°م يكون مجموع pH وpOH نحو 14.", "لماذا يغيّر تخفيف الحمض قيمة الرقم؟", "جرّب جهاز القياس الافتراضي", "احسب الرقم لمحلول حمضي قوي تركيزه 0.01 مول/لتر"],
  ["القوية والضعيفة", "القوة تعني مدى التأين، أما التركيز فهو مقدار المذاب في حجم المحلول. الحمض الضعيف يتأين جزئياً.", "هل الحمض المخفف بالضرورة ضعيف؟", "قارن نسبة الأيونات في محاكاة الجسيمات", "فسّر اختلاف القوة عن التركيز"],
  ["الكواشف الكيميائية", "تباع الشمس يحمر في الوسط الحمضي ويزرق في القاعدي. الفينولفثالين عديم اللون في الوسط الحمضي ويصبح وردياً في القاعدي.", "كيف نكتشف طبيعة محلول مجهول؟", "اختر كاشفاً داخل المختبر", "اقترح كاشفاً لتحديد نهاية المعايرة"],
  ["تفاعلات التعادل", "في تفاعل حمض قوي مع قاعدة قوية: HCl + NaOH → NaCl + H₂O. تتحدد النتيجة بالمولات المتبقية.", "هل خلط أي حجمين يعطي تعادلاً؟", "غيّر التركيز والحجم في المختبر", "فسّر تأثير زيادة الحمض"],
  ["المعايرة الحمضية القاعدية", "تحدد المعايرة تركيز محلول مجهول باستخدام محلول قياسي. نقطة التكافؤ تعني تساوي المولات المتفاعلة وفق المعادلة.", "كيف نحدد تركيز حمض مجهول؟", "استخدم السحاحة الافتراضية", "فسّر منحنى المعايرة"],
  ["التطبيقات الحياتية", "تستخدم مفاهيم الحموضة في معالجة المياه والتربة والغذاء. يمكن دراسة جودة المياه والبيئة في دولة الإمارات باستخدام قياسات الرقم الهيدروجيني.", "لماذا نراقب حموضة المياه؟", "استكشف محاكاة المطر الحمضي", "اقترح خطة لمراقبة جودة المياه"],
];

const qs = [
  ["المحلول الذي رقمه الهيدروجيني 3 هو", "حمضي", "قاعدي", "متعادل"],
  ["في التعادل يتكون عادة", "ملح وماء", "أكسجين فقط", "فلز فقط"],
  ["الفينولفثالين في القاعدة يصبح", "وردياً", "أسود", "أصفر"],
  ["الحمض وفق برونستد–لوري", "مانح بروتون", "مستقبل بروتون", "مانح إلكترون"],
  ["عند 25°م قيمة الرقم الهيدروجيني للماء النقي", "7", "1", "13"],
  ["الحمض القوي", "يتأين بدرجة كبيرة", "لا يتأين", "هو دائماً مركز"],
  ["تستخدم السحاحة في", "المعايرة", "الترشيح", "التبخير"],
  ["الرقم الهيدروجيني 11 يدل على", "قاعدة", "حمض", "ماء نقي"],
];

function initialMotionPref(): boolean {
  const saved = localStorage.getItem("motion");
  if (saved !== null) return saved !== "false";
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  return true;
}

function App() {
  const profile = useTutorProfile();
  const appLang = profile.preferences.language;
  const setAppLang = (lang: "ar" | "en") => {
    stopAllSpeech();
    profile.setPreferences({ ...profile.preferences, language: lang });
  };

  const [tutorRequest, setTutorRequest] = useState<TutorLink | null>(null);
  const [labSnapshot, setLabSnapshot] = useState<LabSnapshot | null>(null);
  const lessonAudio = useTutorVoice(appLang, true, profile.preferences.rate);
  const [lessonStageReading, setLessonStageReading] = useState(-1);
  const [lessonVoiceTried, setLessonVoiceTried] = useState(false);
  const [welcomeVoiceTried, setWelcomeVoiceTried] = useState(false);
  const [reportTick, setReportTick] = useState(0);

  function openTutor(mode: TutorLink["mode"]) {
    setTutorRequest(previous => ({ mode, id: (previous?.id || 0) + 1 }));
  }

  const [page, P] = useState("الرئيسية");
  const [name, N] = useState(localStorage.getItem("student") || "");
  const [dark, D] = useState(localStorage.getItem("dark") === "true");
  const [motion, setMotion] = useState(initialMotionPref);
  const [done, S] = useState<number[]>(JSON.parse(localStorage.getItem("done") || "[]"));
  const [li, L] = useState(0);
  const [lab, B] = useState(0);
  const [solution, U] = useState(0);
  const [acid, A] = useState(0.1);
  const [base, C] = useState(0.1);
  const [av, V] = useState(25);
  const [bv, W] = useState(25);
  const [added, T] = useState(0);
  const [indicator, I] = useState<"universal" | "phenolphthalein" | "litmus">("universal");
  const [answers, F] = useState<Record<number, number>>({});
  const [score, H] = useState(Number(localStorage.getItem("score") || 0));
  const [game, G] = useState(0);
  const [points, J] = useState(Number(localStorage.getItem("points") || 0));
  const [gameMsg, setGameMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    localStorage.setItem("student", name);
    localStorage.setItem("done", JSON.stringify(done));
    localStorage.setItem("score", String(score));
    localStorage.setItem("points", String(points));
    localStorage.setItem("dark", String(dark));
    localStorage.setItem("motion", String(motion));
  }, [name, done, score, points, dark, motion]);

  useEffect(() => {
    setLessonStageReading(-1);
    setLessonVoiceTried(false);
    if (lessonAudio.activeId?.startsWith("lesson-")) stopAllSpeech();
    if (page !== "الرئيسية" && lessonAudio.activeId === "welcome-ar") stopAllSpeech();
  }, [li, page, appLang]);

  const stageNames = ["التهيئة والإثارة", "الاستكشاف", "التفسير", "التوسع", "التقويم"];
  const stageTexts = [
    lessons[li][2],
    lessons[li][3],
    lessons[li][1],
    lessons[li][4],
    "اشرح المفهوم بكلماتك ثم أكمل الدرس.",
  ];
  const lessonSpeechId = `lesson-${li}-${appLang}`;
  const lessonAudioUrl = getLessonAudioUrl(li, appLang);
  const lessonAudioText = getLessonAudioText(li, appLang);
  const isLessonAudioActive =
    lessonAudio.activeId === lessonSpeechId &&
    (lessonAudio.status === "speaking" || lessonAudio.status === "paused" || lessonAudio.status === "loading");

  function speakLesson() {
    setLessonVoiceTried(true);
    lessonAudio.playFile(
      lessonAudioUrl,
      lessonAudioText,
      lessonSpeechId,
      () => setLessonStageReading(-1),
      { strictMp3: true },
    );
  }

  const welcomeBase = (import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");
  const welcomeAudioUrl = `${welcomeBase}welcome-ar.mp3`;
  const welcomeText =
    "أهلًا بكم يا أبطال الكيمياء! في «عالم الحموض والقواعد»، ستجرّبون بأنفسكم وتكتشفون كيف تساعدنا الكيمياء على فهم ما يحدث حولنا.";
  const isWelcomeAudioActive =
    lessonAudio.activeId === "welcome-ar" &&
    (lessonAudio.status === "speaking" || lessonAudio.status === "paused" || lessonAudio.status === "loading");

  function playWelcomeAudio() {
    setWelcomeVoiceTried(true);
    lessonAudio.playFile(welcomeAudioUrl, welcomeText, "welcome-ar");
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
    let s = 0;
    qs.forEach((_, i) => {
      if (answers[i] === 0) s++;
    });
    const pct = Math.round((s / qs.length) * 100);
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
      }),
    [name, done, score, points, profile.progress, reportTick],
  );

  const rootClass = ["app", dark ? "dark" : "", motion ? "" : "motion-off"].filter(Boolean).join(" ");

  return (
    <div className={rootClass}>
      <AnimatedBackdrop enabled={motion} />

      <header>
        <strong>⚗️ عالم الحموض والقواعد</strong>
        <nav>
          {["الرئيسية", "الدروس", "المختبر", "الألعاب", "الاختبارات", "لوحتي", "المعلم"].map(x => (
            <button key={x} className={page === x ? "active" : ""} onClick={() => P(x)}>
              {x}
            </button>
          ))}
        </nav>
        <div className="header-tools">
          <button
            type="button"
            className="motion-toggle-btn"
            aria-pressed={!motion}
            onClick={() => setMotion(m => !m)}
          >
            <Sparkles size={15} aria-hidden="true" />
            {motion ? "إيقاف الحركة" : "تشغيل الحركة"}
          </button>
          <button type="button" onClick={() => D(!dark)}>
            {dark ? "☀️ نهاري" : "🌙 ليلي"}
          </button>
        </div>
      </header>

      <main>
        {page === "الرئيسية" && (
          <>
            <section className="hero" aria-labelledby="hero-title">
              <img
                className="hero-image"
                src={heroImage}
                alt="مختبر كيميائي بأوعية زجاجية ومحاليل ملونة وجهاز قياس الرقم الهيدروجيني"
                {...({ fetchpriority: "high" } as React.ImgHTMLAttributes<HTMLImageElement>)}
              />
              <div className="hero-shade" />
              <div className="hero-molecules" aria-hidden="true">
                <span>H₃O⁺</span>
                <span>OH⁻</span>
                <span>H₂O</span>
              </div>

              <div className="hero-grid">
                <div className="hero-content">
                  <span className="hero-eyebrow">
                    <span /> اكتشف • جرّب • تعلّم
                  </span>
                  <h1 id="hero-title">
                    عالم الحموض <br />
                    <span>والقواعد</span>
                  </h1>
                  <p className="hero-welcome-banner">
                    أهلًا بكم يا أبطال الكيمياء! في «عالم الحموض والقواعد»، ستجرّبون بأنفسكم وتكتشفون كيف تساعدنا الكيمياء على فهم ما يحدث حولنا.
                  </p>
                  <div className="hero-welcome-audio">
                    {!isWelcomeAudioActive ? (
                      <button type="button" className="audio-btn hero-listen-btn" onClick={playWelcomeAudio}>
                        <Volume2 size={18} aria-hidden="true" />
                        استمع للترحيب
                      </button>
                    ) : (
                      <>
                        <button type="button" className="audio-btn hero-listen-btn active" onClick={lessonAudio.pause}>
                          {lessonAudio.status === "paused" ? (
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
                        <button type="button" className="audio-btn" onClick={playWelcomeAudio}>
                          <RotateCcw size={15} aria-hidden="true" /> إعادة
                        </button>
                      </>
                    )}
                    {welcomeVoiceTried && lessonAudio.source !== "mp3" && lessonAudio.voiceNotice && (
                      <span className="voice-notice-inline" role="status">
                        {lessonAudio.voiceNotice}
                      </span>
                    )}
                  </div>
                  <p className="hero-subtitle">رحلة تفاعلية في الكيمياء</p>
                  <p className="hero-description">
                    من أول سؤال إلى لحظة الاكتشاف،
                    <br />
                    عِش الكيمياء بالتجربة والاستكشاف.
                  </p>
                  <p className="hero-author">
                    <strong>إعداد المعلم: عمر فرج الله</strong>
                  </p>
                  <div className="hero-actions">
                    <label className="student-label" htmlFor="student-name">
                      لنجعل الرحلة باسمك <span>(اختياري)</span>
                    </label>
                    <input
                      id="student-name"
                      autoComplete="given-name"
                      placeholder="اكتب اسم الطالب"
                      value={name}
                      onChange={e => N(e.target.value)}
                    />
                    <button className="primary hero-start" onClick={() => P("الدروس")}>
                      ابدأ رحلتك العلمية <span aria-hidden="true">←</span>
                    </button>
                  </div>
                  <div className="hero-meta">
                    <span>٨ دروس تفاعلية</span>
                    <i />
                    <span>مختبر افتراضي ثنائي اللغة</span>
                    <i />
                    <span>تعلّم بالاستكشاف</span>
                  </div>
                </div>

                <div className="hero-character-card">
                  <LabCharacter variant="welcome" lang={appLang} className="hero-character" />
                  <p className="hero-character-caption">أهلاً بك في المختبر الافتراضي الآمن!</p>
                </div>
              </div>

              <div className="hero-caption" aria-hidden="true">
                <span /> مساحة للاكتشاف العلمي <b>pH · 0 — 14</b>
              </div>
            </section>

            <div className="home-intro">
              <div>
                <span className="section-eyebrow">رحلتك تبدأ هنا</span>
                <h2>كل اكتشاف يبدأ بسؤال</h2>
              </div>
              <p>اختر وجهتك، وانطلق لاستكشاف عالم الكيمياء.</p>
            </div>

            <div className="cards">
              {[
                ["📚", "٨ دروس تفاعلية", "الدروس"],
                ["🧪", "مختبر افتراضي", "المختبر"],
                ["🎮", "تحديات تعليمية", "الألعاب"],
                ["📝", "اختبارات وتقويم", "الاختبارات"],
              ].map(x => (
                <article key={x[2]} onClick={() => P(x[2])}>
                  <span>{x[0]}</span>
                  <h3>{x[1]}</h3>
                  <p>اضغط للاستكشاف</p>
                </article>
              ))}
            </div>
          </>
        )}

        {page === "الدروس" && (
          <>
            <h1>دروس الوحدة</h1>
            <div className="cards">
              {lessons.map((x, i) => (
                <article
                  key={x[0]}
                  onClick={() => {
                    L(i);
                    P("درس");
                  }}
                >
                  <span>📖 {i + 1}</span>
                  <h3>{x[0]}</h3>
                  <p>{done.includes(i) ? "✓ مكتمل" : "ابدأ الدرس"}</p>
                </article>
              ))}
            </div>
          </>
        )}

        {page === "درس" && (
          <>
            <button onClick={() => P("الدروس")}>← جميع الدروس</button>
            <h1>{lessons[li][0]}</h1>
            <div className="lesson-audio-bar">
              {!isLessonAudioActive ? (
                <button type="button" className="primary audio-btn" onClick={speakLesson}>
                  <Volume2 size={18} aria-hidden="true" /> استمع للشرح
                </button>
              ) : (
                <>
                  <button type="button" className="primary audio-btn" onClick={lessonAudio.pause}>
                    {lessonAudio.status === "paused" ? (
                      <>
                        <Play size={16} aria-hidden="true" /> استئناف
                      </>
                    ) : (
                      <>
                        <Pause size={16} aria-hidden="true" /> إيقاف مؤقت
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="audio-btn"
                    onClick={() => {
                      lessonAudio.stop();
                      setLessonStageReading(-1);
                    }}
                  >
                    <Square size={15} aria-hidden="true" /> إيقاف
                  </button>
                </>
              )}
              <button type="button" className="audio-btn" onClick={speakLesson}>
                <RotateCcw size={15} aria-hidden="true" /> إعادة
              </button>
              <div className="lang-segmented" role="group" aria-label="لغة صوت الدرس">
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
              <button type="button" onClick={() => openTutor("lesson")}>
                اسأل مساعد الكيمياء
              </button>
              {appLang === "en" ? (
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

            <div className="stages">
              {stageNames.map((x, i) => (
                <article key={x} className={isLessonAudioActive && lessonStageReading === i ? "stage-reading" : ""}>
                  <h2>
                    {i + 1}. {x}
                  </h2>
                  <p>{stageTexts[i]}</p>
                </article>
              ))}
            </div>

            <button
              className="primary"
              onClick={() => {
                S([...new Set([...done, li])]);
                touchLastActivity(false);
                setReportTick(t => t + 1);
                P("الدروس");
              }}
            >
              أنهيت هذا الدرس ✓
            </button>
          </>
        )}

        {page === "المختبر" && (
          <>
            <h1>🧪 المختبر الكيميائي الافتراضي</h1>
            <p>
              ثلاث تجارب مطوّرة: القياس والتعادل والمعايرة. محاليل قوية مثالية عند 25°م. التجارب الأخرى عروض أولية موضّحة الحدود.
            </p>
            <button className="primary" onClick={() => openTutor("lab")}>
              ساعدني في التجربة
            </button>

            <div className="tabs">
              {["قياس الحموضة", "الكواشف", "التعادل", "المعايرة", "التأين", "الأمطار الحمضية"].map((x, i) => (
                <button
                  key={x}
                  className={lab === i ? "active" : ""}
                  onClick={() => {
                    B(i);
                    T(0);
                  }}
                >
                  {x}
                  <span className="lab-tab-status">{[0, 2, 3].includes(i) ? "تجربة مكتملة" : "عرض أولي"}</span>
                </button>
              ))}
            </div>

            {[0, 2, 3].includes(lab) ? (
              <AdvancedLab
                key={lab}
                mode={lab === 0 ? "measure" : lab === 2 ? "neutral" : "titrate"}
                student={profile.preferences.useName ? name : ""}
                lang={appLang}
                onLangChange={setAppLang}
                onTutorState={setLabSnapshot}
                onActivity={() => {
                  touchLastActivity(false);
                  setReportTick(t => t + 1);
                }}
              />
            ) : (
              <>
                <div className="legacy-lab-notice">
                  <strong>عرض أولي — لم يُطوّر إلى تجربة متكاملة بعد</strong>
                  {lab === 1
                    ? "ألوان الكواشف هنا تقريبية؛ لا تتضمن إضافة قطارات أو نموذج اتزان للكاشف."
                    : lab === 4
                      ? "الجسيمات رموز توضيحية ثابتة، ولا تحسب نسب تأين الأحماض أو القواعد الضعيفة."
                      : "هذا العرض لا يحسب استجابة النباتات أو التربة أو المياه للأمطار الحمضية؛ لا توجد نتائج بيئية كمية."}{" "}
                  لا تُمنح نقاط أو شارات على هذا العرض.
                </div>
                <div className="lab">
                  <section className="controls">
                    <h2>
                      {["قياس الرقم الهيدروجيني", "اختبار الكواشف", "تفاعل التعادل", "المعايرة الحمضية القاعدية", "قوة الحموض والقواعد", "الأمطار الحمضية"][lab]}
                    </h2>
                    {[0, 1, 4, 5].includes(lab) ? (
                      <label>
                        اختر المحلول
                        <select value={solution} onChange={e => U(+e.target.value)}>
                          {solutions.map((s, i) => (
                            <option key={s.name} value={i}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : (
                      <>
                        <label>
                          تركيز الحمض (مول/لتر)
                          <input type="number" min=".0001" max="1" step=".01" value={acid} onChange={e => A(Math.max(0.0001, +e.target.value))} />
                        </label>
                        <label>
                          تركيز القاعدة (مول/لتر)
                          <input type="number" min=".0001" max="1" step=".01" value={base} onChange={e => C(Math.max(0.0001, +e.target.value))} />
                        </label>
                        <label>
                          حجم الحمض (مل)
                          <input type="number" min="1" value={av} onChange={e => V(Math.max(1, +e.target.value))} />
                        </label>
                        {lab === 2 ? (
                          <label>
                            حجم القاعدة (مل)
                            <input type="number" min="0" value={bv} onChange={e => W(Math.max(0, +e.target.value))} />
                          </label>
                        ) : (
                          <>
                            <button onClick={() => T(added + 0.5)}>أضف قطرة (0.5 مل)</button>
                            <button onClick={() => T(added + 5)}>أضف 5 مل</button>
                            <button onClick={() => T(0)}>أعد التجربة</button>
                          </>
                        )}
                      </>
                    )}
                    {lab === 1 && (
                      <label>
                        الكاشف
                        <select value={indicator} onChange={e => I(e.target.value as "universal" | "phenolphthalein" | "litmus")}>
                          <option value="universal">الكاشف العام</option>
                          <option value="phenolphthalein">الفينولفثالين</option>
                          <option value="litmus">تباع الشمس</option>
                        </select>
                      </label>
                    )}
                    <p>الهدف: تعرّف أثر المحلول والمتغيرات على الرقم الهيدروجيني.</p>
                    <p>الفرضية: توقّع النتيجة ثم قارنها بالقياس.</p>
                    <p>السلامة: محاكاة رقمية؛ لا تتذوق المواد الكيميائية.</p>
                  </section>

                  <section className="experiment">
                    <div className="meter">
                      جهاز القياس <b>{Number.isFinite(ph) ? ph.toFixed(2) : "—"}</b>
                      <small>{ph < 7 ? "محلول حمضي" : ph > 7 ? "محلول قاعدي" : "محلول متعادل"}</small>
                    </div>
                    <div className="bench">
                      <div className="flask">
                        <div className="liquid" style={{ background: indicatorColor(ph, lab === 1 ? indicator : "universal") }}></div>
                      </div>
                      <div className="dropper">💧</div>
                    </div>
                    <p>اللون الناتج يمثل الكاشف المستخدم بصورة تعليمية.</p>
                    {lab === 3 && (
                      <>
                        <p>
                          حجم التكافؤ النظري: {equivalenceMl(acid, av, base).toFixed(2)} مل — الحجم المضاف: {added.toFixed(1)} مل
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
                    {lab === 5 && <p>انخفاض الرقم الهيدروجيني لمياه الأمطار قد يزيد من تآكل بعض المواد ويؤثر في الكائنات الحية.</p>}
                  </section>
                </div>
              </>
            )}
          </>
        )}

        {page === "الألعاب" && (
          <>
            <h1>🎮 تحديات عالم الكيمياء</h1>
            <div className="cards">
              {["تحدي الرقم الهيدروجيني", "تصنيف المحاليل", "مطابقة المفاهيم", "معادلات التعادل", "غرفة الهروب", "تحدي المختبر"].map((x, i) => (
                <article
                  key={x}
                  onClick={() => {
                    G(i);
                    setGameMsg(null);
                    P("لعبة");
                  }}
                >
                  <span>🏆</span>
                  <h3>{x}</h3>
                  <p>ابدأ التحدي</p>
                </article>
              ))}
            </div>
          </>
        )}

        {page === "لعبة" && (
          <>
            <h1>{["تحدي الرقم الهيدروجيني", "تصنيف المحاليل", "مطابقة المفاهيم", "معادلات التعادل", "غرفة الهروب", "تحدي المختبر"][game]}</h1>
            <p>اختر الإجابة الصحيحة لتحصل على 10 نقاط.</p>
            <h2>{qs[game % qs.length][0]}</h2>
            {qs[game % qs.length].slice(1).map((x, i) => (
              <button
                key={x}
                className="choice"
                onClick={() => {
                  if (i === 0) {
                    J(points + 10);
                    touchLastActivity(false);
                    setReportTick(t => t + 1);
                    setGameMsg({ ok: true, text: "أحسنت! إجابة صحيحة (+10 نقاط)." });
                  } else {
                    setGameMsg({ ok: false, text: "فكّر مرة أخرى في خصائص الحموض والقواعد وجرّب خياراً آخر." });
                  }
                }}
              >
                {x}
              </button>
            ))}
            {gameMsg && (
              <p role="status" className={gameMsg.ok ? "game-msg ok" : "game-msg retry"}>
                {gameMsg.text}
              </p>
            )}
            <p>مجموع نقاطك: {points}</p>
            <button onClick={() => P("الألعاب")}>العودة للألعاب</button>
          </>
        )}

        {page === "الاختبارات" && (
          <>
            <h1>اختبار تفاعلي</h1>
            <p>اختر إجابة لكل سؤال ثم اعرض نتيجتك مع التصحيح.</p>
            {qs.map((q, i) => (
              <article key={q[0]} className="question">
                <h3>
                  {i + 1}. {q[0]}
                </h3>
                {q.slice(1).map((a, j) => (
                  <label key={a}>
                    <input type="radio" name={"q" + i} checked={answers[i] === j} onChange={() => F({ ...answers, [i]: j })} />
                    {a}
                  </label>
                ))}
              </article>
            ))}
            <button className="primary" onClick={finishQuiz}>
              تصحيح الاختبار
            </button>
          </>
        )}

        {page === "النتيجة" && (
          <>
            <h1>نتيجتك: {score}%</h1>
            {qs.map((q, i) => (
              <p key={q[0]}>
                {i + 1}. {q[0]} — الإجابة الصحيحة: {q[1]} {answers[i] === 0 ? "✓" : "✗"}
              </p>
            ))}
            <button
              onClick={() => {
                F({});
                P("الاختبارات");
              }}
            >
              إعادة الاختبار
            </button>
          </>
        )}

        {page === "لوحتي" && (
          <>
            <div className="dashboard-head">
              <h1>لوحة الطالب: {(profile.preferences.useName && name) || "زائر"}</h1>
              <button
                type="button"
                className="export-json-btn"
                onClick={() => downloadStudentReportJson(currentRecord)}
              >
                <Download size={16} aria-hidden="true" />
                تصدير تقرير التقدم (JSON) للمعلمة
              </button>
            </div>
            <TutorProgress progress={profile.progress} />
            <LabProgress lang={appLang} />
            <div className="cards">
              <article>
                <h2>{Math.round((done.length / 8) * 100)}%</h2>إنجاز الدروس
              </article>
              <article>
                <h2>{score}%</h2>آخر اختبار
              </article>
              <article>
                <h2>{points}</h2>نقاط الألعاب
              </article>
            </div>

            <Certificate
              studentName={name}
              onUpdateName={N}
              lang={appLang}
              onLangChange={setAppLang}
              record={currentRecord}
              lessonTitles={lessons.map(l => l[0])}
            />
          </>
        )}

        {page === "المعلم" && (
          <>
            <h1>ركن المعلم</h1>
            <div className="teacher-pedagogy-cards">
              <article>
                <h3>استراتيجيات الدروس</h3>
                <p>التهيئة، الاستكشاف، التفسير، التوسع، التقويم.</p>
              </article>
              <article>
                <h3>التمايز</h3>
                <p>المستوى الأول تصنيف بصري؛ المستوى الثاني تفسير النتائج؛ المستوى الثالث تصميم تجربة وتبرير الاستنتاج.</p>
              </article>
              <article>
                <h3>معايير المختبر</h3>
                <p>سلامة الإجراءات، ضبط المتغيرات، دقة الحساب، تفسير النتائج.</p>
              </article>
            </div>

            <TeacherDashboard currentRecord={currentRecord} lang={appLang} onLangChange={setAppLang} />
          </>
        )}
      </main>

      <footer>عالم الحموض والقواعد • إعداد المعلم: عمر فرج الله • منصة تعليمية تفاعلية</footer>

      <Tutor
        name={name}
        setName={N}
        lesson={li}
        page={page}
        lab={page === "المختبر" && [0, 2, 3].includes(lab) ? labSnapshot : null}
        request={tutorRequest}
        navigate={P}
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
