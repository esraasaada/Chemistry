import React, { useMemo, useState } from 'react';
import { Download, FileUp, Search, Trash2 } from 'lucide-react';
import {
  downloadReportsCsv,
  LAB_LABELS,
  mergeStudentReports,
  parseReportJson,
  readTeacherImportedReports,
  saveTeacherImportedReports,
  type StudentProgressRecord,
} from './studentReport';
import type { Lang } from './tutorScience';

interface Props {
  currentRecord: StudentProgressRecord;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
}

type FilterMode = 'all' | 'certified' | 'in-progress' | 'labs-complete';

export function TeacherDashboard({ currentRecord, lang, onLangChange }: Props) {
  const isAr = lang === 'ar';
  const [imported, setImported] = useState<StudentProgressRecord[]>(() => readTeacherImportedReports());
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [statusMessage, setStatusMessage] = useState('');

  const allRecords = useMemo(() => {
    const merged = mergeStudentReports([currentRecord], imported);
    return merged.sort((a, b) => (b.lastActivity || '').localeCompare(a.lastActivity || ''));
  }, [currentRecord, imported]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRecords.filter(r => {
      if (q && !r.name.toLowerCase().includes(q)) return false;
      if (filter === 'certified') return r.certificateEligible;
      if (filter === 'in-progress') return !r.certificateEligible;
      if (filter === 'labs-complete') return r.completedLabs.length >= 3;
      return true;
    });
  }, [allRecords, search, filter]);

  async function handleImportFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    let incoming: StudentProgressRecord[] = [];
    let invalidCount = 0;

    for (const file of Array.from(files)) {
      try {
        const text = await file.text();
        const parsed = parseReportJson(text);
        if (parsed.length === 0) invalidCount++;
        else incoming = [...incoming, ...parsed];
      } catch {
        invalidCount++;
      }
    }

    if (incoming.length > 0) {
      const next = mergeStudentReports(imported, incoming);
      saveTeacherImportedReports(next);
      setImported(next);
      setStatusMessage(
        isAr
          ? `تم استيراد ${incoming.length} سجل طالب بنجاح.${invalidCount > 0 ? ` (تُجاهل ${invalidCount} ملف غير صالح)` : ''}`
          : `Imported ${incoming.length} student record(s).${invalidCount > 0 ? ` (${invalidCount} invalid file skipped)` : ''}`,
      );
    } else {
      setStatusMessage(
        isAr
          ? 'لم يُعثر على بيانات تقدم صالحة في الملفات المختارة. اطلب من الطالب تصدير ملف JSON من «لوحتي».'
          : 'No valid progress records were found in the selected file(s). Ask the student to export JSON from "My Dashboard".',
      );
    }
    e.target.value = '';
  }

  function handleClearImported() {
    saveTeacherImportedReports([]);
    setImported([]);
    setStatusMessage(isAr ? 'تم مسح التقارير المستوردة مع بقاء سجل هذا الجهاز.' : 'Cleared imported reports; this device’s local record remains.');
  }

  return (
    <section className="teacher-dashboard" dir={isAr ? 'rtl' : 'ltr'} aria-label={isAr ? 'تقارير المعلم' : 'Teacher Reports'}>
      <div className="teacher-header">
        <div>
          <span className="section-eyebrow">{isAr ? 'متابعة أداء الطلبة' : 'STUDENT PROGRESS TRACKING'}</span>
          <h2>{isAr ? 'لوحة تقارير المعلم' : 'Teacher Progress Reports'}</h2>
        </div>
        <div className="lang-segmented" role="group" aria-label={isAr ? 'لغة التقرير' : 'Report language'}>
          <button type="button" className={isAr ? 'active' : ''} aria-pressed={isAr} onClick={() => onLangChange('ar')}>
            العربية
          </button>
          <button type="button" className={!isAr ? 'active' : ''} aria-pressed={!isAr} onClick={() => onLangChange('en')}>
            English
          </button>
        </div>
      </div>

      <div className="teacher-honest-note">
        <strong>{isAr ? 'آلية جمع التقارير على GitHub Pages:' : 'How reports are collected on GitHub Pages:'}</strong>
        <p>
          {isAr
            ? 'لأن المنصة تعمل كصفحة ثابتة دون خادم مركزي، يظهر تقدم الطالب على هذا الجهاز تلقائياً، ويمكن للمعلمة استيراد ملفات التقارير (JSON) التي يصدّرها الطلبة من تبويب «لوحتي» لعرضهم وتصدير ملف CSV واحد متكامل.'
            : 'Because this platform runs statically without a central server, progress from this browser appears automatically, and teachers can import student JSON report files exported from "My Dashboard" to inspect and export a unified CSV.'}
        </p>
      </div>

      <div className="teacher-controls">
        <label className="teacher-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={isAr ? 'ابحث باسم الطالب...' : 'Search by student name...'}
            aria-label={isAr ? 'بحث باسم الطالب' : 'Search by student name'}
          />
        </label>

        <select
          value={filter}
          onChange={e => setFilter(e.target.value as FilterMode)}
          aria-label={isAr ? 'تصفية النتائج' : 'Filter results'}
        >
          <option value="all">{isAr ? 'جميع السجلات' : 'All records'}</option>
          <option value="certified">{isAr ? 'حاصل على الشهادة' : 'Certificate issued'}</option>
          <option value="in-progress">{isAr ? 'قيد الإكمال' : 'In progress'}</option>
          <option value="labs-complete">{isAr ? 'أكمل ٣ تجارب' : 'Completed 3 labs'}</option>
        </select>

        <label className="teacher-import-btn">
          <FileUp size={16} aria-hidden="true" />
          <span>{isAr ? 'استيراد تقارير JSON' : 'Import JSON Reports'}</span>
          <input type="file" accept=".json,application/json" multiple onChange={handleImportFiles} />
        </label>

        <button
          type="button"
          className="primary teacher-csv-btn"
          disabled={filteredRecords.length === 0}
          onClick={() => downloadReportsCsv(filteredRecords, lang)}
        >
          <Download size={16} aria-hidden="true" />
          {isAr ? 'تصدير CSV (يدعم العربية)' : 'Export CSV (UTF-8 BOM)'}
        </button>

        {imported.length > 0 && (
          <button type="button" onClick={handleClearImported}>
            <Trash2 size={15} aria-hidden="true" />
            {isAr ? 'مسح المستوردة' : 'Clear Imported'}
          </button>
        )}
      </div>

      {statusMessage && (
        <p className="teacher-status-msg" role="status">
          {statusMessage}
        </p>
      )}

      <div className="teacher-table-wrap">
        <table className="teacher-table">
          <thead>
            <tr>
              <th>{isAr ? 'اسم الطالب' : 'Student Name'}</th>
              <th>{isAr ? 'نسبة الإنجاز' : 'Completion %'}</th>
              <th>{isAr ? 'التجارب المكتملة' : 'Completed Labs'}</th>
              <th>{isAr ? 'درجة الاختبار' : 'Quiz Score'}</th>
              <th>{isAr ? 'المحاولات' : 'Attempts'}</th>
              <th>{isAr ? 'آخر نشاط' : 'Last Activity'}</th>
              <th>{isAr ? 'حالة الشهادة' : 'Certificate Status'}</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={7} className="teacher-empty-row">
                  {isAr ? 'لا توجد نتائج مطابقة للبحث أو التصفية.' : 'No records match your search or filter.'}
                </td>
              </tr>
            ) : (
              filteredRecords.map(r => (
                <tr key={`${r.id}-${r.name}`}>
                  <td>
                    <strong>{r.name}</strong>
                    {r.id === currentRecord.id && (
                      <span className="device-tag">{isAr ? 'هذا الجهاز' : 'This device'}</span>
                    )}
                  </td>
                  <td>
                    <div className="progress-cell">
                      <span>{r.completionPercent}%</span>
                      <div className="progress-bar-mini" aria-hidden="true">
                        <i style={{ width: `${r.completionPercent}%` }} />
                      </div>
                    </div>
                  </td>
                  <td>
                    {r.completedLabs.length}/3{' '}
                    {r.completedLabs.length > 0 && (
                      <small className="labs-list-inline">
                        ({r.completedLabs.map(k => LAB_LABELS[k]?.[isAr ? 0 : 1] || k).join(isAr ? '، ' : ', ')})
                      </small>
                    )}
                  </td>
                  <td>{r.quizScore}%</td>
                  <td>{r.totalAttempts}</td>
                  <td>
                    {r.lastActivity
                      ? new Date(r.lastActivity).toLocaleString(isAr ? 'ar-AE' : 'en-US', { timeZone: 'Asia/Dubai' })
                      : isAr
                        ? 'لم يُسجّل نشاط بعد'
                        : 'No activity yet'}
                  </td>
                  <td>
                    <span className={`cert-pill ${r.certificateEligible ? 'issued' : 'pending'}`}>
                      {r.certificateEligible
                        ? isAr
                          ? 'صادرة ✓'
                          : 'Issued ✓'
                        : isAr
                          ? 'قيد الإكمال'
                          : 'In Progress'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
