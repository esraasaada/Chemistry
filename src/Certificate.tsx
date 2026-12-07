import React, { useEffect } from 'react';
import { Award, CheckCircle2, Circle, Printer } from 'lucide-react';
import { LabCharacter } from './LabCharacters';
import {
  LAB_LABELS,
  MIN_QUIZ_PASS,
  REQUIRED_LABS,
  TOTAL_LESSONS,
  type StudentProgressRecord,
} from './studentReport';
import type { Lang } from './tutorScience';

interface Props {
  studentName: string;
  onUpdateName: (name: string) => void;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  record: StudentProgressRecord;
  lessonTitles: string[];
  certificateCode?: string;
}

export function Certificate({
  studentName,
  onUpdateName,
  lang,
  onLangChange,
  record,
  lessonTitles,
  certificateCode,
}: Props) {
  const isAr = lang === 'ar';
  const uniqueLessons = new Set(record.lessonsDone.filter(i => i >= 0 && i < TOTAL_LESSONS));
  const missingLessons = Array.from({ length: TOTAL_LESSONS }, (_, i) => i).filter(i => !uniqueLessons.has(i));
  const missingLabs = REQUIRED_LABS.filter(k => !record.completedLabs.includes(k));
  const quizPassed = record.quizScore >= MIN_QUIZ_PASS;
  const eligible = record.certificateEligible;

  useEffect(() => {
    const cleanup = () => document.body.classList.remove('printing-certificate');
    window.addEventListener('afterprint', cleanup);
    return () => {
      cleanup();
      window.removeEventListener('afterprint', cleanup);
    };
  }, []);

  function handlePrint() {
    document.body.classList.add('printing-certificate');
    window.print();
    window.setTimeout(() => document.body.classList.remove('printing-certificate'), 1500);
  }

  const [previewSample, setPreviewSample] = React.useState(false);

  const formattedDate = record.certificateDate
    ? new Date(record.certificateDate).toLocaleDateString(isAr ? 'ar-AE' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'Asia/Dubai',
      })
    : new Date().toLocaleDateString(isAr ? 'ar-AE' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'Asia/Dubai',
      });

  const displayName =
    studentName.trim() || (isAr ? 'طالبنا المبدع' : 'Valued Chemistry Student');

  const certificateSheet = (isPreview: boolean) => (
    <article className="certificate-sheet" id={isPreview ? undefined : 'printable-certificate'}>
      <div className="cert-border-outer">
        <div className="cert-border-inner">
          {/* Decorative Lab Corner SVG Motifs */}
          <svg className="cert-corner cert-corner-tl" viewBox="0 0 80 80" aria-hidden="true">
            <path d="M28 12h24M34 12v18l-16 28c-2 4 1 10 6 10h32c5 0 8-6 6-10L46 30V12" fill="none" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M22 52h36l4 7c1 3-1 6-4 6H22c-3 0-5-3-4-6l4-7z" fill="#5eead4" opacity="0.45" />
          </svg>
          <svg className="cert-corner cert-corner-tr" viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="40" r="24" fill="none" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 4" />
            <circle cx="40" cy="40" r="8" fill="#38bdf8" opacity="0.5" />
            <text x="40" y="44" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f3e59">pH 7</text>
          </svg>

          <div className="cert-header-badge">
            <Award size={20} aria-hidden="true" />
            <span>{isAr ? 'عالم الحموض والقواعد' : 'World of Acids & Bases'}</span>
          </div>

          <h3 className="cert-main-title">
            {isAr ? 'شهادة إتمام وتفوق علمي' : 'Certificate of Achievement'}
          </h3>

          {isPreview && (
            <p className="cert-preview-tag">
              {isAr ? 'نموذج معاينة — يُعتمد للطباعة بعد إكمال جميع المتطلبات' : 'Preview Mode — Official printing unlocks upon completion'}
            </p>
          )}

          <p className="cert-lead">
            {isAr
              ? 'تُمنح هذه الشهادة بكل فخر واعتزاز إلى الطالب / الطالبة:'
              : 'This certificate is proudly presented to:'}
          </p>

          <div className="cert-student-name">{displayName}</div>

          <p className="cert-body-text">
            {isAr
              ? `تهانينا على إتمام جميع دروس «عالم الحموض والقواعد» الثمانية، وتنفيذ التجارب المخبرية الافتراضية الثلاث بنجاح، واجتياز التقويم العلمي بنسبة ${record.quizScore}%. نتمنى لك دوام التميز والشغف بالاكتشاف العلمي.`
              : `Congratulations on completing all eight lessons of "World of Acids & Bases", successfully performing the three virtual chemistry laboratory experiments, and passing the science assessment with ${record.quizScore}%. Keep exploring and discovering!`}
          </p>

          <div className="cert-visual-row">
            <LabCharacter variant="celebrate" mood="celebrate" lang={lang} className="cert-character" />
          </div>

          <div className="cert-footer-grid">
            <div className="cert-meta-block">
              <span>{isAr ? 'تاريخ الإتمام' : 'Completion Date'}</span>
              <strong>{formattedDate}</strong>
              {certificateCode && (
                <small style={{ display: 'block', marginTop: 4, fontVariantNumeric: 'tabular-nums', opacity: 0.78 }}>
                  {isAr ? `رمز التوثيق: ${certificateCode}` : `ID: ${certificateCode}`}
                </small>
              )}
            </div>
            <div className="cert-seal" aria-hidden="true">
              <span>pH 0–14</span>
              <small>{isAr ? 'مختبر معتمد' : 'Verified Lab'}</small>
            </div>
            <div className="cert-meta-block">
              <span>{isAr ? 'التوقيع والإشراف' : 'Prepared By'}</span>
              <strong>{isAr ? 'إعداد المعلم: عمر فرج الله' : 'Prepared by Teacher: Omar Farajallah'}</strong>
            </div>
          </div>
        </div>
      </div>
    </article>
  );

  return (
    <section className="certificate-section" dir={isAr ? 'rtl' : 'ltr'} aria-label={isAr ? 'شهادة الإتمام' : 'Completion Certificate'}>
      <div className="certificate-toolbar">
        <div>
          <span className="section-eyebrow">{isAr ? 'التوثيق والإنجاز' : 'ACHIEVEMENT & CERTIFICATION'}</span>
          <h2>{isAr ? 'شهادة إتمام وحدة الحموض والقواعد' : 'Acids & Bases Completion Certificate'}</h2>
        </div>
        <div className="lang-segmented" role="group" aria-label={isAr ? 'لغة الشهادة' : 'Certificate language'}>
          <button type="button" className={isAr ? 'active' : ''} aria-pressed={isAr} onClick={() => onLangChange('ar')}>
            العربية
          </button>
          <button type="button" className={!isAr ? 'active' : ''} aria-pressed={!isAr} onClick={() => onLangChange('en')}>
            English
          </button>
        </div>
      </div>

      <div className="certificate-name-bar">
        <label>
          {isAr ? 'الاسم الظاهر على الشهادة:' : 'Name displayed on certificate:'}
          <input
            type="text"
            maxLength={50}
            value={studentName}
            onChange={e => onUpdateName(e.target.value)}
            placeholder={isAr ? 'اكتب اسمك الثلاثي هنا' : 'Enter your full name'}
          />
        </label>
        <div className="cert-progress-pill">
          <strong>{record.completionPercent}%</strong>
          <span>{isAr ? 'نسبة الإنجاز الكلية' : 'Overall completion'}</span>
        </div>
      </div>

      {!eligible ? (
        <div className="certificate-locked">
          <div className="certificate-locked-head">
            <Award size={28} className="cert-icon-muted" aria-hidden="true" />
            <div>
              <h3>{isAr ? 'الشهادة تُفتح تلقائياً عند إكمال متطلبات الوحدة' : 'Certificate unlocks automatically upon completing all requirements'}</h3>
              <p>
                {isAr
                  ? 'أكمل الدروس الثمانية، والتجارب المطوّرة الثلاث، واحصل على 60% فأعلى في الاختبار التفاعلي لفتح الشهادة القابلة للطباعة.'
                  : 'Complete all 8 lessons, all 3 developed lab experiments, and score at least 60% on the interactive quiz to unlock your printable certificate.'}
              </p>
            </div>
          </div>

          <ul className="cert-checklist">
            <li className={missingLessons.length === 0 ? 'done' : ''}>
              {missingLessons.length === 0 ? <CheckCircle2 size={18} aria-hidden="true" /> : <Circle size={18} aria-hidden="true" />}
              <div>
                <strong>
                  {isAr
                    ? `الدروس المكتملة: ${uniqueLessons.size} / ${TOTAL_LESSONS}`
                    : `Lessons completed: ${uniqueLessons.size} / ${TOTAL_LESSONS}`}
                </strong>
                {missingLessons.length > 0 && (
                  <small>
                    {isAr ? 'المتبقي: ' : 'Remaining: '}
                    {missingLessons.map(idx => lessonTitles[idx] || `#${idx + 1}`).join(isAr ? '، ' : ', ')}
                  </small>
                )}
              </div>
            </li>

            <li className={missingLabs.length === 0 ? 'done' : ''}>
              {missingLabs.length === 0 ? <CheckCircle2 size={18} aria-hidden="true" /> : <Circle size={18} aria-hidden="true" />}
              <div>
                <strong>
                  {isAr
                    ? `التجارب المطوّرة المحفوظة: ${record.completedLabs.length} / ${REQUIRED_LABS.length}`
                    : `Developed labs saved: ${record.completedLabs.length} / ${REQUIRED_LABS.length}`}
                </strong>
                {missingLabs.length > 0 && (
                  <small>
                    {isAr ? 'المتبقي: ' : 'Remaining: '}
                    {missingLabs.map(k => LAB_LABELS[k][isAr ? 0 : 1]).join(isAr ? '، ' : ', ')}
                  </small>
                )}
              </div>
            </li>

            <li className={quizPassed ? 'done' : ''}>
              {quizPassed ? <CheckCircle2 size={18} aria-hidden="true" /> : <Circle size={18} aria-hidden="true" />}
              <div>
                <strong>
                  {isAr
                    ? `الاختبار التفاعلي: ${record.quizScore}% (المطلوب ${MIN_QUIZ_PASS}% فأعلى)`
                    : `Interactive Quiz: ${record.quizScore}% (minimum ${MIN_QUIZ_PASS}% required)`}
                </strong>
                {!quizPassed && (
                  <small>
                    {isAr ? 'توجّه إلى تبويب «الاختبارات» وحقق 60% على الأقل.' : 'Go to the Quizzes tab and score at least 60%.'}
                  </small>
                )}
              </div>
            </li>
          </ul>

          <div className="cert-preview-toggle-row">
            <button type="button" onClick={() => setPreviewSample(v => !v)}>
              {previewSample
                ? isAr
                  ? 'إخفاء معاينة نموذج الشهادة'
                  : 'Hide Certificate Preview'
                : isAr
                  ? 'معاينة نموذج الشهادة'
                  : 'Preview Certificate Template'}
            </button>
          </div>

          {previewSample && <div className="cert-preview-wrap">{certificateSheet(true)}</div>}
        </div>
      ) : (
        <div className="certificate-unlocked-wrap">
          <div className="certificate-actions-row">
            <button type="button" className="primary cert-print-btn" onClick={handlePrint}>
              <Printer size={18} aria-hidden="true" />
              {isAr ? 'طباعة / حفظ PDF' : 'Print / Save PDF'}
            </button>
            <small>
              {isAr
                ? 'مهيأة للطباعة الأفقية بحجم A4 — اختر «حفظ كملف PDF» من نافذة الطباعة.'
                : 'Formatted for A4 Landscape — choose "Save as PDF" in your print dialog.'}
            </small>
          </div>

          {certificateSheet(false)}
        </div>
      )}
    </section>
  );
}
