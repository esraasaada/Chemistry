import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Droplets } from 'lucide-react';
import type { Lang } from './tutorScience';
import { playAudioClip, stopAllSpeech } from './tutorVoice';
import { ChemText } from './chemFormat';
import './lessons.css';

interface IonizationActivityProps {
  lang: Lang;
  nextStepLabel: string;
  onComplete: () => void;
  onNextStep: () => void;
  onReturnToLesson: () => void;
}

function IonizationCompareActivity({
  lang,
  nextStepLabel,
  onComplete,
  onNextStep,
  onReturnToLesson,
}: IonizationActivityProps) {
  const isAr = lang === 'ar';
  const [concMode, setConcMode] = useState<'equal' | 'dilute-vs-conc'>('equal');
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [completed, setCompleted] = useState(false);

  const strongConc = concMode === 'equal' ? 0.1 : 0.01;
  const weakConc = concMode === 'equal' ? 0.1 : 1.0;

  // Strong HCl pH = -log10(C); Weak Acetic Ka = 1.8e-5 => [H+] = sqrt(Ka * C)
  const strongPh = -Math.log10(strongConc);
  const weakPh = -Math.log10(Math.sqrt(1.8e-5 * weakConc));

  function handleAnswer(idx: number) {
    setQuizChoice(idx);
    if (idx === 0) {
      setCompleted(true);
      onComplete();
      playAudioClip('encourage-correct', lang, 1, { id: 'mini-l4-ok', playbackRate: 1 });
    } else {
      playAudioClip('hint-ph', lang, 1, { id: 'mini-l4-hint', playbackRate: 1 });
    }
  }

  return (
    <section className="lessons-shelf-shell" dir={isAr ? 'rtl' : 'ltr'} lang={lang}>
      <div className="book-topbar">
        <div className="book-topbar-left">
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
          <div>
            <span className="book-page-tag">
              {isAr ? 'الدرس 04 · نشاط تفاعلي' : 'Lesson 04 · Interactive Activity'}
            </span>
            <h1 className="book-topbar-title">
              {isAr ? 'مقارنة مدى التأيّن والتركيز' : 'Comparing Ionization & Concentration'}
            </h1>
          </div>
        </div>

        <div className="quiz-mode-switch" role="group" aria-label={isAr ? 'تبديل التركيز' : 'Toggle Concentration'}>
          <button
            type="button"
            className={concMode === 'equal' ? 'active' : ''}
            onClick={() => setConcMode('equal')}
          >
            {isAr ? 'التركيز نفسه (0.1 M)' : 'Equal Conc. (0.1 M)'}
          </button>
          <button
            type="button"
            className={concMode === 'dilute-vs-conc' ? 'active' : ''}
            onClick={() => setConcMode('dilute-vs-conc')}
          >
            {isAr ? 'قوي مخفف (0.01 M) مقابل ضعيف مركز (1.0 M)' : 'Dilute Strong (0.01 M) vs Conc. Weak (1.0 M)'}
          </button>
        </div>
      </div>

      <div className="book-stage">
        <div className="book-spread-grid">
          <div className="book-page-pane">
            <span className="book-page-tag">
              {isAr ? 'كأس (أ) · حمض قوي HCl' : 'Beaker A · Strong Acid HCl'}
            </span>
            <h2>HCl ({strongConc} mol/L)</h2>
            <p className="book-prose">
              <ChemText
                text={
                  isAr
                    ? 'يتأين كليًا إلى أيونات H₃O⁺ وCl⁻ (100% تقريبًا)، ما يمنحه توصيلًا كهربائيًا عاليًا.'
                    : 'Ionizes virtually 100% into H₃O⁺ and Cl⁻ ions, giving strong electrical conductivity.'
                }
              />
            </p>
            <div className="book-diagram-frame">
              <svg
                viewBox="0 0 360 220"
                role="img"
                aria-label={isAr ? 'كأس حمض قوي HCl متأين بالكامل' : 'Beaker of strong acid HCl completely ionized'}
              >
                <rect width="360" height="220" rx="14" fill="#f0f9ff" />
                <rect x="60" y="24" width="240" height="162" rx="18" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
                <rect x="68" y="64" width="224" height="114" rx="12" fill="#bae6fd" fillOpacity="0.45" />
                {[
                  [105, 96, true],
                  [160, 108, false],
                  [220, 95, true],
                  [118, 148, false],
                  [182, 152, true],
                  [246, 146, false],
                ].map(([cx, cy, isPos], i) => (
                  <g key={i}>
                    <circle cx={Number(cx)} cy={Number(cy)} r="15" fill={isPos ? '#e11d48' : '#0d9488'} />
                    <text x={Number(cx)} y={Number(cy) + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">
                      {isPos ? 'H₃O⁺' : 'Cl⁻'}
                    </text>
                  </g>
                ))}
                <text x="180" y="208" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#0c4a6e">
                  pH = {strongPh.toFixed(2)} · {isAr ? 'تأيّن شبه كامل' : 'Complete ionization'}
                </text>
              </svg>
            </div>
          </div>

          <div className="book-page-pane companion">
            <span className="book-page-tag">
              {isAr ? 'كأس (ب) · حمض ضعيف CH₃COOH' : 'Beaker B · Weak Acid CH₃COOH'}
            </span>
            <h2>CH₃COOH ({weakConc} mol/L)</h2>
            <p className="book-prose">
              {isAr
                ? 'يتأين جزئيًا فقط (نسبة ضئيلة جدًا تتفكك)، وتبقى أغلب الجزيئات متماسكة كـ HA.'
                : 'Ionizes only partially; most molecules remain intact as neutral HA.'}
            </p>
            <div className="book-diagram-frame">
              <svg
                viewBox="0 0 360 220"
                role="img"
                aria-label={isAr ? 'كأس حمض ضعيف CH3COOH متأين جزئيًا' : 'Beaker of weak acid CH3COOH partially ionized'}
              >
                <rect width="360" height="220" rx="14" fill="#fffbeb" />
                <rect x="60" y="24" width="240" height="162" rx="18" fill="#ffffff" stroke="#d97706" strokeWidth="2.5" />
                <rect x="68" y="64" width="224" height="114" rx="12" fill="#fef3c7" fillOpacity="0.6" />
                {(concMode === 'equal'
                  ? [[110, 96], [185, 102], [248, 100], [122, 148], [188, 150]]
                  : [[100, 90], [160, 92], [220, 92], [262, 118], [105, 145], [165, 148], [218, 148]]
                ).map(([x, y], i) => (
                  <g key={i}>
                    <rect x={Number(x) - 18} y={Number(y) - 11} width="36" height="22" rx="11" fill="#f59e0b" />
                    <text x={Number(x)} y={Number(y) + 4} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#451a03">
                      HA
                    </text>
                  </g>
                ))}
                <circle cx="255" cy="154" r="13" fill="#e11d48" />
                <text x="255" y="158" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#fff">H₃O⁺</text>
                <text x="180" y="208" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#92400e">
                  pH ≈ {weakPh.toFixed(2)} · {isAr ? 'تأيّن جزئي' : 'Partial ionization'}
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Verification Prompt to Unlock Next Step */}
      <div className="book-topbar" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <h3 style={{ margin: '0 0 8px' }}>
          {isAr
            ? 'سؤال تطبيقي قبل الانتقال للاختبار: أي العبارتين تصف العلاقة بين القوة والتركيز بدقة؟'
            : 'Quick Check: Which statement accurately distinguishes strength from concentration?'}
        </h3>
        <div className="book-check-options">
          {[
            isAr
              ? 'الحمض القوي المخفف (HCl 0.01 M) يظل أعلى تأيّنًا من الحمض الضعيف المركز (CH₃COOH 1.0 M)'
              : 'Dilute strong HCl (0.01 M) still ionizes much more extensively than concentrated weak CH₃COOH (1.0 M)',
            isAr
              ? 'زيادة تركيز حمض الأسيتيك إلى 1.0 M تحوّله إلى حمض قوي يتأين كليًا'
              : 'Concentrating acetic acid to 1.0 M turns it into a strong acid',
          ].map((opt, idx) => (
            <button
              key={idx}
              type="button"
              className={`book-check-btn${quizChoice === idx ? (idx === 0 ? ' ok' : ' wrong') : ''}`}
              onClick={() => handleAnswer(idx)}
            >
              <span>
                <ChemText text={opt} />
              </span>
              {quizChoice === idx && <CheckCircle2 size={16} aria-hidden="true" />}
            </button>
          ))}
        </div>

        {quizChoice !== null && (
          <div className={`book-check-feedback ${quizChoice === 0 ? 'ok' : 'wrong'}`} style={{ marginTop: 10 }}>
            <ChemText
              text={
                quizChoice === 0
                  ? isAr
                    ? '✓ صحيح! القوة تعني نسبة التأيّن، والتركيز يعني كمية المذاب — يمكنك الآن فتح أسئلة «اختبر فهمك».'
                    : '✓ Correct! Strength is ionization extent, while concentration is dissolved solute amount.'
                  : isAr
                    ? 'قارن الكأسين عند التبديل إلى «قوي مخفف مقابل ضعيف مركز»: هل تحوّلت جزيئات HA إلى أيونات؟'
                    : 'Compare the two beakers in Dilute Strong vs Conc. Weak mode: did HA molecules dissociate completely?'
              }
            />
          </div>
        )}

        <div className="book-action-links" style={{ marginTop: 12 }}>
          <button
            type="button"
            className="primary"
            onClick={() => {
              stopAllSpeech();
              if (!completed) onComplete();
              onNextStep();
            }}
          >
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{nextStepLabel}</span>
          </button>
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
        </div>
      </div>
    </section>
  );
}

interface UaeSample {
  id: string;
  nameAr: string;
  nameEn: string;
  ph: number;
  correctIndex: number;
  optionsAr: string[];
  optionsEn: string[];
  explainAr: string;
  explainEn: string;
}

const UAE_SAMPLES: UaeSample[] = [
  {
    id: 'desalinated-water',
    nameAr: 'مياه شرب محلاة (أبوظبي / دبي)',
    nameEn: 'Desalinated Drinking Water (Abu Dhabi / Dubai)',
    ph: 7.4,
    correctIndex: 0,
    optionsAr: [
      'ضمن المدى الآمن لمياه الشرب (6.5–8.5) لمنع تآكل الشبكات',
      'وسط شديد الحموضة غير صالح للشرب',
    ],
    optionsEn: [
      'Within the safe drinking water range (6.5–8.5) to protect distribution pipes',
      'Strongly acidic medium unsafe for drinking',
    ],
    explainAr: 'ضبط الرقم الهيدروجيني قرب 7.4 يحمي الأنابيب ويضمن ملاءمته لمعايير مياه الشرب.',
    explainEn: 'Keeping drinking water pH near 7.4 protects supply pipes and meets potability standards.',
  },
  {
    id: 'gulf-seawater',
    nameAr: 'مياه الخليج العربي الساحلية',
    nameEn: 'Arabian Gulf Coastal Seawater',
    ph: 8.1,
    correctIndex: 0,
    optionsAr: [
      'قلوي معتدل يدعم الحياة البحرية والشعب المرجانية',
      'مطر حمضي يذيب الأصداف',
    ],
    optionsEn: [
      'Mildly alkaline medium that supports marine life and coral reefs',
      'Acid rain that dissolves shells',
    ],
    explainAr: 'تميل مياه البحار الطبيعية إلى القلوية الطفيفة (نحو 8.0–8.3) للحفاظ على الكائنات البحرية.',
    explainEn: 'Natural seawater is mildly basic (around 8.0–8.3), helping sustain marine organisms and reefs.',
  },
  {
    id: 'alain-soil',
    nameAr: 'عينة تربة مزرعة نخيل (العين)',
    nameEn: 'Al Ain Date Farm Soil Sample',
    ph: 7.9,
    correctIndex: 0,
    optionsAr: [
      'تربة قلوية خفيفة تحتاج ضبط التوازن لتسهيل امتصاص المعادن',
      'تربة شديدة الحموضة (pH < 4)',
    ],
    optionsEn: [
      'Mildly alkaline soil requiring nutrient balance for optimal mineral uptake',
      'Strongly acidic soil (pH < 4)',
    ],
    explainAr: 'تربة المناطق الجافة غالبًا ما تكون فوق 7.5، وقياسها يساعد المزارع على إضافة محسنات آمنة.',
    explainEn: 'Arid-region soil is typically above pH 7.5; testing guides farmers in applying safe soil amendments.',
  },
  {
    id: 'acid-rain-sample',
    nameAr: 'عينة مطر في منطقة انبعاثات صناعية',
    nameEn: 'Rain Sample Near Industrial Emissions',
    ph: 4.4,
    correctIndex: 0,
    optionsAr: [
      'مطر حمضي قد يضر النباتات والتربة والواجهات الحجرية',
      'ماء مقطّر متعادل تمامًا',
    ],
    optionsEn: [
      'Acid rain that can harm plants, soil, and stone structures',
      'Completely neutral distilled water',
    ],
    explainAr: 'أي هطول بمستوى pH أقل من 5.0 يُصنَّف مطرًا حمضيًا ويتطلب رصد الانبعاثات.',
    explainEn: 'Precipitation with pH below 5.0 is classified as acid rain and calls for emission monitoring.',
  },
];

function UaeEnvironmentActivity({
  lang,
  nextStepLabel,
  onComplete,
  onNextStep,
  onReturnToLesson,
}: IonizationActivityProps) {
  const isAr = lang === 'ar';
  const [selectedId, setSelectedId] = useState(UAE_SAMPLES[0].id);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [feedbackState, setFeedbackState] = useState<'none' | 'ok' | 'wrong'>('none');

  const sample = UAE_SAMPLES.find(s => s.id === selectedId) || UAE_SAMPLES[0];
  const allSolved = solvedIds.length >= UAE_SAMPLES.length;

  function chooseInterpretation(idx: number) {
    if (idx === sample.correctIndex) {
      const next = solvedIds.includes(sample.id) ? solvedIds : [...solvedIds, sample.id];
      setSolvedIds(next);
      setFeedbackState('ok');
      if (next.length >= 2) {
        onComplete();
      }
      playAudioClip(next.length >= UAE_SAMPLES.length ? 'encourage-complete' : 'encourage-correct', lang, 1, {
        id: `uae-ok-${sample.id}`,
        playbackRate: 1,
      });
    } else {
      setFeedbackState('wrong');
      playAudioClip('hint-ph', lang, 1, { id: `uae-hint-${sample.id}`, playbackRate: 1 });
    }
  }

  return (
    <section className="lessons-shelf-shell" dir={isAr ? 'rtl' : 'ltr'} lang={lang}>
      <div className="book-topbar">
        <div className="book-topbar-left">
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
          <div>
            <span className="book-page-tag">
              {isAr ? 'الدرس 08 · الرصد البيئي في الإمارات' : 'Lesson 08 · UAE Environmental pH Lab'}
            </span>
            <h1 className="book-topbar-title">
              {isAr ? 'تفسير قياسات pH للمياه والتربة في الإمارات' : 'Interpreting Water & Soil pH in UAE Context'}
            </h1>
          </div>
        </div>
        <div className="lessons-shelf-meta">
          {isAr ? `العينات المفسّرة: ${solvedIds.length} / ${UAE_SAMPLES.length}` : `Interpreted: ${solvedIds.length} / ${UAE_SAMPLES.length}`}
        </div>
      </div>

      <div className="book-stage">
        <div className="book-spread-grid">
          <div className="book-page-pane">
            <span className="book-page-tag">1. {isAr ? 'اختر العينة لغمس المسبار' : 'Select Sample to Dip Probe'}</span>
            <div className="book-check-options">
              {UAE_SAMPLES.map(item => (
                <button
                  key={item.id}
                  type="button"
                  className={`book-check-btn${selectedId === item.id ? ' ok' : ''}`}
                  onClick={() => {
                    setSelectedId(item.id);
                    setFeedbackState('none');
                  }}
                >
                  <span>
                    <Droplets size={15} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} aria-hidden="true" />
                    {isAr ? item.nameAr : item.nameEn}
                  </span>
                  <strong>{solvedIds.includes(item.id) ? `✓ pH ${item.ph}` : `pH ${item.ph}`}</strong>
                </button>
              ))}
            </div>
          </div>

          <div className="book-page-pane companion">
            <span className="book-page-tag">2. {isAr ? 'قراءة المسبار وتفسير النتيجة' : 'Probe Reading & Interpretation'}</span>
            <div className="book-callout">
              <strong>
                {isAr ? sample.nameAr : sample.nameEn} · <bdi dir="ltr">pH = {sample.ph}</bdi>
              </strong>
              <p>{isAr ? 'اختر التفسير العلمي والبيئي المناسب لهذه القراءة:' : 'Choose the matching scientific and environmental interpretation:'}</p>
            </div>

            <div className="book-check-options">
              {(isAr ? sample.optionsAr : sample.optionsEn).map((opt, idx) => (
                <button key={idx} type="button" className="book-check-btn" onClick={() => chooseInterpretation(idx)}>
                  <span>
                    <ChemText text={opt} />
                  </span>
                </button>
              ))}
            </div>

            {feedbackState !== 'none' && (
              <div className={`book-check-feedback ${feedbackState === 'ok' ? 'ok' : 'wrong'}`} role="status">
                {feedbackState === 'ok' ? (
                  <ChemText text={`✓ ${isAr ? sample.explainAr : sample.explainEn}`} />
                ) : isAr ? (
                  `قارن القراءة (${sample.ph}) بالعدد 7: هل هي أقل من 7 (حمضية) أم أعلى من 7 (قلوية)؟`
                ) : (
                  `Compare the reading (${sample.ph}) with 7: is it below 7 (acidic) or above 7 (basic)?`
                )}
              </div>
            )}

            <div className="book-action-links" style={{ marginTop: 10 }}>
              <button
                type="button"
                className="primary"
                onClick={() => {
                  stopAllSpeech();
                  onComplete();
                  onNextStep();
                }}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{allSolved ? nextStepLabel : `${nextStepLabel}`}</span>
              </button>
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
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LessonMiniActivityView({
  activityId,
  lang,
  nextStepLabel,
  onComplete,
  onNextStep,
  onReturnToLesson,
}: {
  activityId: 'ionization-compare' | 'uae-env-monitor';
  lang: Lang;
  nextStepLabel: string;
  onComplete: () => void;
  onNextStep: () => void;
  onReturnToLesson: () => void;
}) {
  if (activityId === 'ionization-compare') {
    return (
      <IonizationCompareActivity
        lang={lang}
        nextStepLabel={nextStepLabel}
        onComplete={onComplete}
        onNextStep={onNextStep}
        onReturnToLesson={onReturnToLesson}
      />
    );
  }
  return (
    <UaeEnvironmentActivity
      lang={lang}
      nextStepLabel={nextStepLabel}
      onComplete={onComplete}
      onNextStep={onNextStep}
      onReturnToLesson={onReturnToLesson}
    />
  );
}
