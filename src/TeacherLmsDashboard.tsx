import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Calendar as CalendarIcon,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Database,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  FileUp,
  FlaskConical,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getAllLocalizedLessonBooks, getLocalizedLessonBook } from './lessonsData';
import { LmsCalendar } from './LmsCalendar';
import { getStudentAvatarSrc } from './lmsAssets';
import {
  classifyAchievementTier,
  exportTabularCsv,
  exportTabularExcel,
  sanitizeExternalUrl,
} from './lmsSecurity';
import {
  addCalendarEventByTeacher,
  addOrUpdateQuestionBankItem,
  addStudentByTeacher,
  computeStudentGradeSummary,
  createClassroom,
  createDifferentiatedActivity,
  createOrUpdateAssignment,
  deleteQuestionBankItem,
  exportLmsSyncPackage,
  gradeAssignmentSubmission,
  gradeLabSubmission,
  importLmsSyncPackage,
  isMessageVisibleToUser,
  logoutSession,
  manageStudentEnrollment,
  markMessageRead,
  resolveQuizQuestions,
  reviewAndFinalizeQuizAttempt,
  saveTeacherQuiz,
  sendLmsMessage,
  updateClassroom,
  updateGradebookByTeacher,
} from './lmsStore';
import type {
  Assignment,
  DifficultyLevel,
  DokLevel,
  LmsStoreState,
  LmsUser,
  QuestionBankItem,
  QuizQuestionType,
  TeacherQuiz,
} from './lmsTypes';
import {
  mergeStudentReports,
  parseReportJson,
  readTeacherImportedReports,
  saveTeacherImportedReports,
  type StudentProgressRecord,
} from './studentReport';
import type { Lang } from './tutorScience';

export type TeacherSectionId =
  | 'overview'
  | 'classrooms'
  | 'students'
  | 'student_profile'
  | 'assignments'
  | 'quizzes'
  | 'question_bank'
  | 'differentiated'
  | 'labs'
  | 'gradebook'
  | 'analytics'
  | 'messages'
  | 'calendar'
  | 'reports'
  | 'ai_hub';

interface Props {
  store: LmsStoreState;
  teacher: LmsUser;
  currentDeviceRecord: StudentProgressRecord;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  onStoreChange: (next: LmsStoreState) => void;
}

const QUESTION_TYPE_LABELS: Record<QuizQuestionType, { ar: string; en: string }> = {
  multiple_choice: { ar: 'اختيار من متعدد', en: 'Multiple Choice' },
  true_false: { ar: 'صح أو خطأ', en: 'True / False' },
  fill_blank: { ar: 'أكمل الفراغ', en: 'Fill in the Blank' },
  matching: { ar: 'توصيل ومطابقة', en: 'Matching' },
  drag_drop: { ar: 'سحب وترتيب / تصنيف', en: 'Drag & Drop / Classify' },
  essay: { ar: 'سؤال مقالي', en: 'Essay' },
  chemical_equation: { ar: 'معادلة كيميائية', en: 'Chemical Equation' },
  calculation: { ar: 'مسألة حسابية (pH/معايرة)', en: 'Calculation' },
  image_based: { ar: 'مبني على صورة علمية', en: 'Image-Based' },
  critical_thinking: { ar: 'تفكير ناقد وتفسير', en: 'Critical Thinking' },
};

const TIER_COLORS: Record<string, string> = {
  Extending: '#059669',
  Proficient: '#0284c7',
  Developing: '#d97706',
  Emerging: '#dc2626',
};

export function TeacherLmsDashboard({
  store,
  teacher,
  currentDeviceRecord,
  lang,
  onLangChange,
  onStoreChange,
}: Props) {
  const isAr = lang === 'ar';
  const localizedBooks = useMemo(() => getAllLocalizedLessonBooks(lang), [lang]);
  const tierLabel = (tier: string) => {
    if (!isAr) return tier;
    if (tier === 'Extending') return 'متقدم';
    if (tier === 'Proficient') return 'متقن';
    if (tier === 'Developing') return 'قيد التطور';
    if (tier === 'Emerging') return 'يحتاج دعماً';
    return tier;
  };
  const submissionStatusLabel = (status: string) => {
    if (!isAr) return status.replace('_', ' ');
    if (status === 'graded') return 'تم التصحيح';
    if (status === 'needs_revision') return 'بحاجة لتعديل';
    if (status === 'submitted') return 'تم التسليم';
    if (status === 'draft') return 'مسودة';
    return status;
  };
  const labClassLabel = (val: string) => {
    if (isAr) {
      if (val === 'Acidic') return 'حمضي';
      if (val === 'Basic') return 'قاعدي';
      if (val === 'Neutral') return 'متعادل';
      return val;
    }
    if (val === 'حمضي') return 'Acidic';
    if (val === 'قاعدي') return 'Basic';
    if (val === 'متعادل') return 'Neutral';
    return val;
  };
  const [section, setSection] = useState<TeacherSectionId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [showFirebaseGuide, setShowFirebaseGuide] = useState(false);

  // Overview / Student filters
  const [classFilter, setClassFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  // Legacy JSON imported reports (compatibility with original TeacherDashboard)
  const [legacyReports, setLegacyReports] = useState<StudentProgressRecord[]>(() =>
    readTeacherImportedReports(),
  );

  // Classroom forms
  const [clsName, setClsName] = useState('');
  const [clsGrade, setClsGrade] = useState(isAr ? 'الصف العاشر' : 'Grade 10');
  const [clsAutoApprove, setClsAutoApprove] = useState(true);
  const [newStuName, setNewStuName] = useState('');
  const [newStuEmail, setNewStuEmail] = useState('');
  const [newStuClassId, setNewStuClassId] = useState(store.classrooms[0]?.id || '');
  const [newStuPass, setNewStuPass] = useState('123456');

  // Assignment builder state
  const [asgTitle, setAsgTitle] = useState('');
  const [asgLesson, setAsgLesson] = useState(0);
  const [asgInstructions, setAsgInstructions] = useState('');
  const [asgMaxScore, setAsgMaxScore] = useState(20);
  const [asgDueDate, setAsgDueDate] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [asgTargetType, setAsgTargetType] = useState<'class' | 'group' | 'student'>('class');
  const [asgTargetClass, setAsgTargetClass] = useState(store.classrooms[0]?.id || '');
  const [asgTargetStudents, setAsgTargetStudents] = useState<string[]>([]);
  const [asgLinkUrl, setAsgLinkUrl] = useState('');
  const [asgLinkLabel, setAsgLinkLabel] = useState('');
  const [gradeDrafts, setGradeDrafts] = useState<Record<string, { score: string; feedback: string }>>({});

  // Question Bank form
  const [qbType, setQbType] = useState<QuizQuestionType>('multiple_choice');
  const [qbLesson, setQbLesson] = useState(0);
  const [qbDiff, setQbDiff] = useState<DifficultyLevel>('medium');
  const [qbDok, setQbDok] = useState<DokLevel>('DOK 2');
  const [qbPrompt, setQbPrompt] = useState('');
  const [qbOptsText, setQbOptsText] = useState(
    isAr ? 'حمضي\nقاعدي\nمتعادل\nملحي' : 'Acidic\nBasic\nNeutral\nSalt',
  );
  const [qbCorrect, setQbCorrect] = useState(isAr ? 'حمضي' : 'Acidic');
  const [qbExplain, setQbExplain] = useState('');
  const [qbPoints, setQbPoints] = useState(2);
  const [qbFilterLesson, setQbFilterLesson] = useState<'all' | number>('all');
  const [qbFilterDok, setQbFilterDok] = useState<'all' | DokLevel>('all');

  // Quiz Builder state
  const [qzTitle, setQzTitle] = useState('');
  const [qzLesson, setQzLesson] = useState(2);
  const [qzDuration, setQzDuration] = useState(15);
  const [qzMaxAttempts, setQzMaxAttempts] = useState(2);
  const [qzShuffleQ, setQzShuffleQ] = useState(true);
  const [qzShuffleOpts, setQzShuffleOpts] = useState(false);
  const [qzShowResults, setQzShowResults] = useState(true);
  const [qzShowAnswers, setQzShowAnswers] = useState(true);
  const [qzTargetClass, setQzTargetClass] = useState('');
  const [qzSelectedIds, setQzSelectedIds] = useState<string[]>(() =>
    store.questionBank.slice(0, 4).map(q => q.id),
  );
  const [qzPreviewOpen, setQzPreviewOpen] = useState(false);
  const [essayReviewDrafts, setEssayReviewDrafts] = useState<Record<string, { score: string; notes: string }>>({});

  // Differentiated instruction form
  const [diffTitle, setDiffTitle] = useState('');
  const [diffDesc, setDiffDesc] = useState('');
  const [diffLesson, setDiffLesson] = useState(0);
  const [diffDok, setDiffDok] = useState<DokLevel>('DOK 1');
  const [diffKind, setDiffKind] = useState<'support' | 'practice' | 'challenge' | 'remedial' | 'enrichment'>('support');
  const [diffTargets, setDiffTargets] = useState<string[]>([]);

  // Lab grading drafts
  const [labGradeDrafts, setLabGradeDrafts] = useState<Record<string, { score: string; feedback: string }>>({});

  // Student dossier notes
  const [noteDraft, setNoteDraft] = useState('');
  const [recDraft, setRecDraft] = useState('');

  // Messaging form
  const [msgTargetType, setMsgTargetType] = useState<'class' | 'group' | 'student'>('class');
  const [msgClassId, setMsgClassId] = useState(store.classrooms[0]?.id || '');
  const [msgTargetStuIds, setMsgTargetStuIds] = useState<string[]>([]);
  const [msgKind, setMsgKind] = useState<'announcement' | 'reminder' | 'encouragement' | 'message'>('announcement');
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [msgAllowReply, setMsgAllowReply] = useState(true);

  // Reports selector
  const [reportType, setReportType] = useState<
    'class_summary' | 'student_dossier' | 'assignments' | 'quizzes' | 'labs' | 'weak_concepts' | 'honor_roll' | 'support_plan'
  >('class_summary');

  // Gemini AI Hub state
  const [geminiAvailable, setGeminiAvailable] = useState<boolean | null>(null);
  const [aiTask, setAiTask] = useState<
    'questions' | 'worksheet' | 'differentiated' | 'remedial' | 'feedback' | 'common-errors' | 'class-summary'
  >('questions');
  const [aiLessonIdx, setAiLessonIdx] = useState(2);
  const [aiDok, setAiDok] = useState<DokLevel>('DOK 2');
  const [aiCount, setAiCount] = useState(3);
  const [aiNotes, setAiNotes] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiOutput, setAiOutput] = useState<{
    title?: string;
    summary?: string;
    items?: {
      prompt?: string;
      options?: string[];
      correctIndex?: number;
      explanation?: string;
      dokLevel?: string;
      activityText?: string;
    }[];
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/gemini/status')
      .then(async res => {
        if (!res.ok) return { available: false };
        return (await res.json()) as { available?: boolean };
      })
      .then(data => {
        if (!cancelled) setGeminiAvailable(Boolean(data.available));
      })
      .catch(() => {
        if (!cancelled) setGeminiAvailable(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(''), 4200);
  }

  const allStudents = useMemo(
    () => store.users.filter(u => u.role === 'student'),
    [store.users],
  );

  const enrichedStudents = useMemo(() => {
    return allStudents.map(stu => {
      const cls = store.classrooms.find(c => c.id === stu.classroomId) || null;
      const pendingCls = store.classrooms.find(c => c.id === stu.pendingClassroomId) || null;
      const summary = computeStudentGradeSummary(store, stu.id);
      const tier = classifyAchievementTier(summary.weightedTotal, store.gradebook.tierThresholds);
      const gam = store.gamificationByStudent[stu.id];
      const asgSubmitted = store.submissions.filter(s => s.studentId === stu.id && s.status !== 'draft').length;
      const labCount = store.labSubmissions.filter(l => l.studentId === stu.id).length;
      return {
        user: stu,
        classroom: cls,
        pendingClassroom: pendingCls,
        summary,
        tier,
        gam,
        asgSubmitted,
        labCount,
      };
    });
  }, [allStudents, store]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedStudents.filter(row => {
      if (classFilter !== 'all' && row.user.classroomId !== classFilter) return false;
      if (tierFilter !== 'all' && row.tier !== tierFilter) return false;
      if (q && !row.user.fullName.toLowerCase().includes(q) && !row.user.email.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [enrichedStudents, classFilter, tierFilter, searchQuery]);

  const pendingSubmissionsCount = useMemo(
    () =>
      store.submissions.filter(s => s.status === 'submitted').length +
      store.quizAttempts.filter(a => a.needsManualReview).length +
      store.labSubmissions.filter(l => l.status === 'submitted').length,
    [store],
  );

  const pendingJoinRequests = useMemo(
    () => allStudents.filter(s => Boolean(s.pendingClassroomId)),
    [allStudents],
  );

  const unreadTeacherMsgs = useMemo(
    () =>
      store.messages.filter(
        m => isMessageVisibleToUser(m, teacher) && m.senderId !== teacher.id && !m.readByIds.includes(teacher.id),
      ).length,
    [store.messages, teacher],
  );

  // Analytics: Tier distribution & Per-Question item analysis
  const tierChartData = useMemo(() => {
    const counts: Record<string, number> = { Extending: 0, Proficient: 0, Developing: 0, Emerging: 0 };
    for (const s of filteredStudents) counts[s.tier] = (counts[s.tier] || 0) + 1;
    return [
      { key: 'Extending', name: isAr ? 'متقدم' : 'Extending', value: counts.Extending },
      { key: 'Proficient', name: isAr ? 'متقن' : 'Proficient', value: counts.Proficient },
      { key: 'Developing', name: isAr ? 'قيد التطور' : 'Developing', value: counts.Developing },
      { key: 'Emerging', name: isAr ? 'يحتاج دعماً' : 'Emerging', value: counts.Emerging },
    ];
  }, [filteredStudents, isAr]);

  const questionItemAnalysis = useMemo(() => {
    const stats = new Map<string, { id: string; prompt: string; lessonIndex: number; attempts: number; correct: number }>();
    for (const att of store.quizAttempts) {
      const quiz = store.quizzes.find(q => q.id === att.quizId);
      if (!quiz) continue;
      const questions = resolveQuizQuestions(store, quiz);
      for (const q of questions) {
        const entry = stats.get(q.id) || {
          id: q.id,
          prompt: q.prompt,
          lessonIndex: q.lessonIndex,
          attempts: 0,
          correct: 0,
        };
        entry.attempts += 1;
        const given = (att.answers[q.id] || '').trim().toLowerCase();
        if (q.correctAnswer && given === q.correctAnswer.trim().toLowerCase()) {
          entry.correct += 1;
        }
        stats.set(q.id, entry);
      }
    }
    return [...stats.values()].map(s => ({
      ...s,
      correctRate: s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : 0,
    }));
  }, [store.quizAttempts, store.quizzes, store.questionBank]);

  const legacyAllRecords = useMemo(
    () => mergeStudentReports([currentDeviceRecord], legacyReports),
    [currentDeviceRecord, legacyReports],
  );

  const selectedStudentRow = useMemo(
    () => enrichedStudents.find(r => r.user.id === selectedStudentId) || null,
    [enrichedStudents, selectedStudentId],
  );

  useEffect(() => {
    if (!selectedStudentRow) return;
    setNoteDraft(store.gradebook.teacherNotesByStudent[selectedStudentRow.user.id] || '');
    setRecDraft(store.gradebook.recommendationsByStudent[selectedStudentRow.user.id] || '');
  }, [selectedStudentRow?.user.id]);

  // Handlers
  function handleCreateClassroom(e: React.FormEvent) {
    e.preventDefault();
    if (!clsName.trim()) return;
    const next = createClassroom(store, { name: clsName, grade: clsGrade, autoApproveJoin: clsAutoApprove });
    onStoreChange(next);
    setClsName('');
    notify(isAr ? 'تم إنشاء الصف وتوليد رمز الانضمام.' : 'Classroom created with join code.');
  }

  async function handleAddStudent(e: React.FormEvent) {
    e.preventDefault();
    const res = await addStudentByTeacher(store, {
      fullName: newStuName,
      email: newStuEmail,
      grade: clsGrade,
      classroomId: newStuClassId,
      tempPassword: newStuPass,
      avatarId: 'av1',
    });
    if (!res.ok) {
      notify(res.error);
      return;
    }
    onStoreChange(res.store);
    setNewStuName('');
    setNewStuEmail('');
    notify(isAr ? `تمت إضافة الطالب ${res.user.fullName}.` : `Added student ${res.user.fullName}.`);
  }

  function handleSaveAssignment(e: React.FormEvent) {
    e.preventDefault();
    if (!asgTitle.trim()) return;
    const safeLink = asgLinkUrl.trim() ? sanitizeExternalUrl(asgLinkUrl) : null;
    if (asgLinkUrl.trim() && !safeLink) {
      notify(isAr ? 'الرابط المرفق يجب أن يبدأ بـ https:// أو http://.' : 'External URL must start with http(s)://.');
      return;
    }
    const next = createOrUpdateAssignment(store, {
      title: asgTitle,
      instructions: asgInstructions,
      lessonIndex: asgLesson,
      maxScore: asgMaxScore,
      publishAt: new Date().toISOString(),
      dueDate: asgDueDate,
      targetType: asgTargetType,
      targetClassroomId: asgTargetType === 'class' ? (asgTargetClass || null) : null,
      targetStudentIds: asgTargetType === 'class' ? [] : asgTargetStudents,
      attachments: [],
      links: safeLink ? [{ label: asgLinkLabel.trim() || safeLink, url: safeLink }] : [],
    });
    onStoreChange(next);
    setAsgTitle('');
    setAsgInstructions('');
    setAsgLinkUrl('');
    setAsgLinkLabel('');
    notify(isAr ? 'تم إنشاء الواجب وإرسال تنبيه للطلبة.' : 'Assignment published and students notified.');
  }

  function handleSaveQuestionItem(e: React.FormEvent) {
    e.preventDefault();
    if (!qbPrompt.trim()) return;
    const opts =
      qbType === 'true_false'
        ? [isAr ? 'صواب' : 'True', isAr ? 'خطأ' : 'False']
        : qbType === 'essay' || qbType === 'critical_thinking' || qbType === 'fill_blank' || qbType === 'calculation' || qbType === 'chemical_equation'
          ? []
          : qbOptsText.split('\n').map(s => s.trim()).filter(Boolean);

    const next = addOrUpdateQuestionBankItem(store, {
      source: 'teacher',
      type: qbType,
      lessonIndex: qbLesson,
      difficulty: qbDiff,
      dok: qbDok,
      prompt: qbPrompt.trim(),
      options: opts.length > 0 ? opts : undefined,
      correctAnswer: qbCorrect.trim(),
      correctIndex: opts.length > 0 ? Math.max(0, opts.indexOf(qbCorrect.trim())) : undefined,
      explanation: qbExplain.trim(),
      points: qbPoints,
    });
    onStoreChange(next);
    setQbPrompt('');
    setQbExplain('');
    notify(isAr ? 'تمت إضافة السؤال إلى بنك الأسئلة.' : 'Question added to Question Bank.');
  }

  function handlePublishQuiz(e: React.FormEvent) {
    e.preventDefault();
    if (!qzTitle.trim() || qzSelectedIds.length === 0) {
      notify(isAr ? 'اكتب عنوان الاختبار واختر سؤالاً واحداً على الأقل.' : 'Enter title and select at least one question.');
      return;
    }
    const chosen = store.questionBank.filter(q => qzSelectedIds.includes(q.id));
    const totalPoints = chosen.reduce((s, q) => s + (q.points || 1), 0);
    const next = saveTeacherQuiz(store, {
      title: qzTitle.trim(),
      lessonIndex: qzLesson,
      questionIds: qzSelectedIds,
      customQuestions: [],
      totalPoints,
      durationMinutes: qzDuration,
      maxAttempts: qzMaxAttempts,
      startAt: new Date().toISOString(),
      endAt: new Date(Date.now() + 14 * 86400000).toISOString(),
      shuffleQuestions: qzShuffleQ,
      shuffleOptions: qzShuffleOpts,
      showResults: qzShowResults,
      showCorrectAnswers: qzShowAnswers,
      targetClassroomId: qzTargetClass || null,
      targetStudentIds: [],
      published: true,
    });
    onStoreChange(next);
    setQzTitle('');
    notify(isAr ? 'تم نشر الاختبار الموقوت للطلبة بنجاح.' : 'Timed quiz published.');
  }

  function handleSaveDifferentiated(e: React.FormEvent) {
    e.preventDefault();
    if (!diffTitle.trim() || diffTargets.length === 0) {
      notify(isAr ? 'أدخل عنوان النشاط واختر طالباً واحداً على الأقل.' : 'Provide title and select target students.');
      return;
    }
    const next = createDifferentiatedActivity(store, {
      title: diffTitle.trim(),
      description: diffDesc.trim(),
      lessonIndex: diffLesson,
      dok: diffDok,
      activityKind: diffKind,
      targetStudentIds: diffTargets,
      classroomId: classFilter === 'all' ? null : classFilter,
    });
    onStoreChange(next);
    setDiffTitle('');
    setDiffDesc('');
    setDiffTargets([]);
    notify(isAr ? 'تم إسناد النشاط المخصص للطلبة المختارين (دون إظهار مستوى DOK لهم).' : 'Assigned differentiated activity cleanly.');
  }

  function handleSendTeacherMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!msgSubject.trim() || !msgBody.trim()) return;
    const next = sendLmsMessage(store, {
      recipientType: msgTargetType,
      recipientStudentIds: msgTargetType === 'class' ? [] : msgTargetStuIds,
      classroomId: msgTargetType === 'class' ? (msgClassId || null) : null,
      subject: msgSubject,
      body: msgBody,
      kind: msgKind,
      allowReply: msgAllowReply,
    });
    onStoreChange(next);
    setMsgSubject('');
    setMsgBody('');
    notify(isAr ? 'تم إرسال الرسالة / الإعلان بنجاح.' : 'Message sent successfully.');
  }

  async function handleRunGeminiTool(overrideTask?: typeof aiTask) {
    const taskToRun = overrideTask || aiTask;
    setAiLoading(true);
    setAiError('');
    setAiOutput(null);
    const avgPct =
      enrichedStudents.length > 0
        ? Math.round(enrichedStudents.reduce((s, r) => s + r.summary.weightedTotal, 0) / enrichedStudents.length)
        : 0;
    const anonymousSummary = `Students=${enrichedStudents.length}, AvgScore=${avgPct}%, Quizzes=${store.quizzes.length}, LabsSubmitted=${store.labSubmissions.length}`;

    try {
      const res = await fetch('/api/gemini/teacher-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType: taskToRun,
          lang,
          lessonTitle: getLocalizedLessonBook(aiLessonIdx, lang).title || (isAr ? 'الحموض والقواعد' : 'Acids & Bases'),
          dokLevel: aiDok,
          count: aiCount,
          anonymousSummary,
          notes: aiNotes,
        }),
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => ({}))) as { message?: string };
        setAiError(
          payload.message ||
            (isAr
              ? 'خادم Gemini غير متاح حالياً (قد يكون الموقع يعمل كاستضافة ثابتة على GitHub Pages أو لم يُضبط GEMINI_API_KEY).'
              : 'Gemini server proxy is unavailable or GEMINI_API_KEY is not configured.'),
        );
        return;
      }
      const data = (await res.json()) as { result?: typeof aiOutput };
      setAiOutput(data.result || {});
    } catch {
      setAiError(
        isAr
          ? 'تعذر الاتصال بنقطة /api/gemini/teacher-assist (الاستضافة الثابتة لا تشغّل خادم Express).'
          : 'Could not reach /api/gemini/teacher-assist endpoint.',
      );
    } finally {
      setAiLoading(false);
    }
  }

  async function handleImportLegacyJson(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;
    let incoming: StudentProgressRecord[] = [];
    for (const f of Array.from(files)) {
      try {
        incoming = [...incoming, ...parseReportJson(await f.text())];
      } catch {
        /* ignore invalid */
      }
    }
    if (incoming.length > 0) {
      const merged = mergeStudentReports(legacyReports, incoming);
      saveTeacherImportedReports(merged);
      setLegacyReports(merged);
      notify(isAr ? `تم استيراد ${incoming.length} تقرير طالب (JSON).` : `Imported ${incoming.length} student reports.`);
    } else {
      notify(isAr ? 'لم يُعثر على تقارير صالحة في الملفات المختارة.' : 'No valid student reports found.');
    }
    e.target.value = '';
  }

  async function handleImportSyncPkg(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const res = importLmsSyncPackage(store, await f.text());
      if (!res.ok) notify(res.error);
      else {
        onStoreChange(res.store);
        notify(res.summary);
      }
    } catch {
      notify(isAr ? 'ملف حزمة المزامنة غير صالح.' : 'Invalid sync package JSON.');
    }
    e.target.value = '';
  }

  const navItems: { id: TeacherSectionId; ar: string; en: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', ar: 'نظرة عامة', en: 'Overview', icon: <LayoutDashboard size={17} /> },
    { id: 'classrooms', ar: 'الصفوف ورموز الانضمام', en: 'Classrooms', icon: <Users size={17} />, badge: pendingJoinRequests.length },
    { id: 'students', ar: 'الطلبة والسجلات', en: 'Students', icon: <GraduationCap size={17} /> },
    { id: 'assignments', ar: 'الواجبات والتصحيح', en: 'Assignments', icon: <ClipboardCheck size={17} />, badge: store.submissions.filter(s => s.status === 'submitted').length },
    { id: 'quizzes', ar: 'منشئ الاختبارات', en: 'Quiz Builder', icon: <CheckCircle2 size={17} />, badge: store.quizAttempts.filter(a => a.needsManualReview).length },
    { id: 'question_bank', ar: 'بنك الأسئلة', en: 'Question Bank', icon: <Database size={17} /> },
    { id: 'differentiated', ar: 'التعليم المتمايز', en: 'Differentiated', icon: <Layers size={17} /> },
    { id: 'labs', ar: 'مراقبة المختبر', en: 'Virtual Labs', icon: <FlaskConical size={17} />, badge: store.labSubmissions.filter(l => l.status === 'submitted').length },
    { id: 'gradebook', ar: 'سجل الدرجات', en: 'Gradebook', icon: <FileSpreadsheet size={17} /> },
    { id: 'analytics', ar: 'التحليلات الذكية', en: 'Smart Analytics', icon: <BarChart3 size={17} /> },
    { id: 'messages', ar: 'الرسائل والإعلانات', en: 'Messages', icon: <Mail size={17} />, badge: unreadTeacherMsgs },
    { id: 'calendar', ar: 'التقويم الدراسي', en: 'Calendar', icon: <CalendarIcon size={17} /> },
    { id: 'reports', ar: 'التقارير والتصدير', en: 'Reports & Export', icon: <Printer size={17} /> },
    { id: 'ai_hub', ar: 'مساعد المعلم (Gemini AI)', en: 'Teacher AI Hub', icon: <Bot size={17} /> },
  ];

  return (
    <section className="lms-teacher-shell" dir={isAr ? 'rtl' : 'ltr'} aria-label={isAr ? 'لوحة المعلم عمر فرج الله' : 'Teacher LMS Dashboard'}>
      {/* Executive Header */}
      <header className="lms-teacher-topbar">
        <div className="lms-topbar-left">
          <button
            type="button"
            className="lms-mobile-menu-btn"
            onClick={() => setMobileMenuOpen(v => !v)}
            aria-label="Menu"
          >
            <Menu size={18} />
          </button>
          <div className="lms-teacher-brand">
            <span className="lms-teacher-shield"><ShieldCheck size={20} /></span>
            <div>
              <strong>{isAr ? 'مرحباً بك، المعلم عمر فرج الله' : 'Welcome, Teacher Omar Farajallah'}</strong>
              <small>{isAr ? 'بوابة إدارة التعلّم المتكاملة · عالم الحموض والقواعد' : 'Executive Chemistry LMS Console'}</small>
            </div>
          </div>
        </div>

        <div className="lms-topbar-actions">
          <span className="lms-local-badge" title={isAr ? 'بيانات المتصفح المحلي' : 'Local Browser Storage'}>
            {isAr ? 'الوضع التجريبي المحلي' : 'Local Sync Mode'}
          </span>

          <button type="button" className="lms-btn-soft" onClick={() => setShowFirebaseGuide(v => !v)}>
            {isAr ? 'دليل الربط السحابي' : 'Cloud Guide'}
          </button>

          <button type="button" className="lms-btn-soft" onClick={() => exportLmsSyncPackage(store)}>
            <Download size={15} />
            <span>{isAr ? 'تصدير حزمة المزامنة' : 'Export Sync'}</span>
          </button>

          <label className="lms-btn-soft">
            <FileUp size={15} />
            <span>{isAr ? 'استيراد حزمة' : 'Import Sync'}</span>
            <input type="file" accept=".json,application/json" hidden onChange={handleImportSyncPkg} />
          </label>

          <div className="lms-segmented">
            <button type="button" className={isAr ? 'active' : ''} onClick={() => onLangChange('ar')}>عربي</button>
            <button type="button" className={!isAr ? 'active' : ''} onClick={() => onLangChange('en')}>EN</button>
          </div>

          <button type="button" className="lms-btn-ghost" onClick={() => onStoreChange(logoutSession(store))}>
            <LogOut size={15} />
            <span>{isAr ? 'خروج المعلم' : 'Sign Out'}</span>
          </button>
        </div>
      </header>

      {toast && (
        <div className="lms-toast-banner" role="status">
          <Sparkles size={16} />
          <span>{toast}</span>
        </div>
      )}

      {showFirebaseGuide && (
        <div className="lms-sync-info-card">
          <div className="lms-sync-head">
            <strong>{isAr ? 'الفرق بين الوضع المحلي الحالي والربط السحابي (Firebase)' : 'Local Sync Mode vs. Cloud Firebase'}</strong>
            <button type="button" onClick={() => setShowFirebaseGuide(false)}><X size={16} /></button>
          </div>
          <p>
            {isAr
              ? 'يعمل النظام حالياً في «الوضع التجريبي المحلي»: جميع الصفوف، الواجبات، الدرجات، وحسابات الطلبة تُحفظ بأمان داخل هذا المتصفح، ويمكن نقلها بين الأجهزة عبر «تصدير / استيراد حزمة المزامنة (JSON)». لتفعيل المزامنة السحابية اللحظية عبر الأجهزة على GitHub Pages لاحقاً، يمكنك ربط مشروع Firebase Firestore & Auth من لوحة Firebase.'
              : 'Currently running in Local Browser Sync Mode. Export/Import JSON sync packages to move data across devices, or connect Firebase Firestore & Auth later for real-time multi-device cloud sync.'}
          </p>
        </div>
      )}

      <div className="lms-teacher-layout">
        <aside className={`lms-teacher-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
          <nav className="lms-sidebar-nav">
            {navItems.map(item => (
              <button
                key={item.id}
                type="button"
                className={`lms-nav-item ${section === item.id ? 'active' : ''}`}
                onClick={() => {
                  setSection(item.id);
                  setMobileMenuOpen(false);
                }}
              >
                <span className="lms-nav-icon">{item.icon}</span>
                <span className="lms-nav-text">{isAr ? item.ar : item.en}</span>
                {item.badge && item.badge > 0 ? <span className="lms-nav-badge">{item.badge}</span> : null}
              </button>
            ))}
          </nav>
          <div className="lms-sidebar-credit">
            <small>{isAr ? 'إعداد المعلم: عمر فرج الله' : 'Teacher Omar Farajallah'}</small>
          </div>
        </aside>

        <div className="lms-teacher-main">
          {/* SECTION 1: OVERVIEW */}
          {section === 'overview' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'لوحة القيادة التنفيذية للمعلم' : 'Executive LMS Overview'}</h2>
                  <p>{isAr ? 'متابعة فورية لأداء الصفوف والواجبات والاختبارات والمختبر الافتراضي.' : 'Real-time summary across classes, quizzes, assignments, and virtual labs.'}</p>
                </div>
                <select value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                  <option value="all">{isAr ? 'جميع الصفوف' : 'All Classrooms'}</option>
                  {store.classrooms.filter(c => !c.archived).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="lms-exec-kpi-grid">
                <article className="lms-exec-kpi">
                  <span>{isAr ? 'الطلبة المسجّلون' : 'Registered Students'}</span>
                  <strong className="num">{filteredStudents.length}</strong>
                  <small>{store.classrooms.filter(c => !c.archived).length} {isAr ? 'صفوف نشطة' : 'active classes'}</small>
                </article>
                <article className="lms-exec-kpi">
                  <span>{isAr ? 'متوسط الإنجاز العام' : 'Class Avg Grade'}</span>
                  <strong className="num">
                    {filteredStudents.length > 0
                      ? Math.round(filteredStudents.reduce((s, r) => s + r.summary.weightedTotal, 0) / filteredStudents.length)
                      : 0}%
                  </strong>
                  <small>{isAr ? 'موزون حسب أوزان سجل الدرجات' : 'Weighted across rubric'}</small>
                </article>
                <article className="lms-exec-kpi warn">
                  <span>{isAr ? 'مهام بانتظار التصحيح' : 'Pending Review'}</span>
                  <strong className="num">{pendingSubmissionsCount}</strong>
                  <small>{isAr ? 'واجبات + مقالي + تقارير مختبر' : 'Assignments, essays & labs'}</small>
                </article>
                <article className="lms-exec-kpi danger">
                  <span>{isAr ? 'بحاجة لدعم عاجل' : 'Needs Support'}</span>
                  <strong className="num">{filteredStudents.filter(r => r.tier === 'Emerging').length}</strong>
                  <small>{isAr ? `المتفوقون: ${filteredStudents.filter(r => r.tier === 'Extending').length}` : `Extending: ${filteredStudents.filter(r => r.tier === 'Extending').length}`}</small>
                </article>
              </div>

              <div className="lms-two-col-panels">
                <div className="lms-panel-card">
                  <h3><BarChart3 size={17} /> {isAr ? 'توزيع مستويات الإتقان' : 'Achievement Tier Distribution'}</h3>
                  <div style={{ width: '100%', height: 220 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={tierChartData} dataKey="value" nameKey="name" outerRadius={80} label>
                          {tierChartData.map(entry => (
                            <Cell key={entry.key} fill={TIER_COLORS[entry.key]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lms-panel-card">
                  <h3><TrendingUp size={17} /> {isAr ? 'مقارنة درجات الطلبة المسجّلين' : 'Student Weighted Grades'}</h3>
                  {filteredStudents.length === 0 ? (
                    <div className="lms-empty-inline">
                      <p>{isAr ? 'لا يوجد طلبة مسجّلون بعد. أضف طلاباً أو شارك رمز الصف CHM-101A.' : 'No registered students yet.'}</p>
                      <button type="button" className="lms-btn-primary" onClick={() => setSection('classrooms')}>
                        {isAr ? 'إدارة الصفوف والطلبة' : 'Manage Classrooms'}
                      </button>
                    </div>
                  ) : (
                    <div style={{ width: '100%', height: 220 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={filteredStudents.slice(0, 10).map(s => ({ name: s.user.fullName.split(' ')[0], score: s.summary.weightedTotal }))}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                          <XAxis dataKey="name" />
                          <YAxis domain={[0, 100]} />
                          <Tooltip />
                          <Bar dataKey="score" fill="#0f766e" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: CLASSROOMS & JOIN CODES */}
          {section === 'classrooms' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'إدارة الصفوف ورموز الانضمام' : 'Classrooms & Join Codes'}</h2>
                  <p>{isAr ? 'أنشئ صفوفاً، تحكم بموافقة الانضمام، أو أضف طالباً مباشرة.' : 'Create classrooms, manage join codes, and approve student requests.'}</p>
                </div>
              </div>

              {pendingJoinRequests.length > 0 && (
                <div className="lms-panel-card lms-pending-box">
                  <h3><UserCheck size={17} /> {isAr ? `طلبات انضمام بانتظار الموافقة (${pendingJoinRequests.length})` : 'Pending Join Requests'}</h3>
                  <div className="lms-pending-list">
                    {pendingJoinRequests.map(stu => {
                      const cls = store.classrooms.find(c => c.id === stu.pendingClassroomId);
                      return (
                        <div key={stu.id} className="lms-pending-row">
                          <div>
                            <strong>{stu.fullName}</strong> <small>({stu.email})</small>
                            <span> → {cls?.name || ''}</span>
                          </div>
                          <div className="lms-inline-btns">
                            <button
                              type="button"
                              className="lms-btn-primary"
                              onClick={() => onStoreChange(manageStudentEnrollment(store, stu.id, { type: 'approve_join' }))}
                            >
                              {isAr ? 'موافقة ✓' : 'Approve'}
                            </button>
                            <button
                              type="button"
                              className="lms-btn-ghost"
                              onClick={() => onStoreChange(manageStudentEnrollment(store, stu.id, { type: 'reject_join' }))}
                            >
                              {isAr ? 'رفض' : 'Reject'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="lms-two-col-panels">
                <form className="lms-panel-card lms-form-stack" onSubmit={handleCreateClassroom}>
                  <h3><Plus size={17} /> {isAr ? 'إنشاء صف دراسي جديد' : 'Create Classroom'}</h3>
                  <label>
                    <span>{isAr ? 'اسم الصف / الشعبة' : 'Classroom Name'}</span>
                    <input type="text" required value={clsName} onChange={e => setClsName(e.target.value)} placeholder={isAr ? 'مثال: الصف العاشر — شعبة ب' : 'Grade 10B'} />
                  </label>
                  <label>
                    <span>{isAr ? 'المرحلة الدراسية' : 'Grade Level'}</span>
                    <input type="text" value={clsGrade} onChange={e => setClsGrade(e.target.value)} />
                  </label>
                  <label className="lms-checkbox-row">
                    <input type="checkbox" checked={clsAutoApprove} onChange={e => setClsAutoApprove(e.target.checked)} />
                    <span>{isAr ? 'قبول الانضمام تلقائياً عبر الرمز' : 'Auto-approve students using join code'}</span>
                  </label>
                  <button type="submit" className="lms-btn-primary"><Plus size={15} /> {isAr ? 'إنشاء الصف' : 'Create'}</button>
                </form>

                <form className="lms-panel-card lms-form-stack" onSubmit={handleAddStudent}>
                  <h3><UserPlus size={17} /> {isAr ? 'إضافة طالب يدوياً للصف' : 'Add Student Manually'}</h3>
                  <div className="lms-two-cols">
                    <label>
                      <span>{isAr ? 'اسم الطالب الكامل' : 'Full Name'}</span>
                      <input type="text" required value={newStuName} onChange={e => setNewStuName(e.target.value)} />
                    </label>
                    <label>
                      <span>{isAr ? 'البريد الإلكتروني' : 'Email'}</span>
                      <input type="email" required value={newStuEmail} onChange={e => setNewStuEmail(e.target.value)} />
                    </label>
                  </div>
                  <div className="lms-two-cols">
                    <label>
                      <span>{isAr ? 'الصف' : 'Classroom'}</span>
                      <select value={newStuClassId} onChange={e => setNewStuClassId(e.target.value)}>
                        {store.classrooms.filter(c => !c.archived).map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>{isAr ? 'كلمة مرور مؤقتة' : 'Temp Password'}</span>
                      <input type="text" required value={newStuPass} onChange={e => setNewStuPass(e.target.value)} />
                    </label>
                  </div>
                  <button type="submit" className="lms-btn-primary"><UserPlus size={15} /> {isAr ? 'إضافة الطالب' : 'Add Student'}</button>
                </form>
              </div>

              <div className="lms-classrooms-grid">
                {store.classrooms.map(cls => {
                  const count = allStudents.filter(s => s.classroomId === cls.id).length;
                  return (
                    <article key={cls.id} className={`lms-panel-card lms-classroom-card ${cls.archived ? 'archived' : ''}`}>
                      <div className="lms-asg-card-head">
                        <h4>{cls.name}</h4>
                        <span className={`lms-status-pill ${cls.archived ? 'neutral' : 'green'}`}>
                          {cls.archived ? (isAr ? 'مؤرشف' : 'Archived') : `${count} ${isAr ? 'طالب' : 'students'}`}
                        </span>
                      </div>
                      <div className="lms-join-code-box">
                        <span>{isAr ? 'رمز الانضمام:' : 'Join Code:'}</span>
                        <strong className="num">{cls.joinCode}</strong>
                        <button
                          type="button"
                          className="lms-btn-ghost"
                          onClick={() => {
                            navigator.clipboard?.writeText(cls.joinCode);
                            notify(isAr ? `تم نسخ الرمز ${cls.joinCode}` : `Copied ${cls.joinCode}`);
                          }}
                        >
                          <Copy size={14} />
                        </button>
                        <button
                          type="button"
                          className="lms-btn-ghost"
                          onClick={() => onStoreChange(updateClassroom(store, cls.id, { regenerateCode: true }))}
                          title={isAr ? 'توليد رمز جديد' : 'Regenerate code'}
                        >
                          <RefreshCw size={14} />
                        </button>
                      </div>
                      <div className="lms-inline-btns">
                        <button
                          type="button"
                          className="lms-btn-soft"
                          onClick={() =>
                            exportTabularCsv(
                              `roster-${cls.joinCode}`,
                              [isAr ? 'الاسم' : 'Name', isAr ? 'البريد' : 'Email', isAr ? 'الصف' : 'Grade'],
                              allStudents.filter(s => s.classroomId === cls.id).map(s => [s.fullName, s.email, s.grade || cls.grade]),
                            )
                          }
                        >
                          <Download size={14} /> {isAr ? 'قائمة الصف CSV' : 'Roster CSV'}
                        </button>
                        <button
                          type="button"
                          className="lms-btn-ghost"
                          onClick={() => onStoreChange(updateClassroom(store, cls.id, { archived: !cls.archived }))}
                        >
                          <Archive size={14} /> {cls.archived ? (isAr ? 'استعادة' : 'Restore') : isAr ? 'أرشفة' : 'Archive'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 3: STUDENTS TABLE + LEGACY JSON IMPORT */}
          {section === 'students' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'سجلات الطلبة والملفات الأكاديمية' : 'Students & Academic Records'}</h2>
                  <p>{isAr ? 'اضغط على أي طالب لفتح ملفه الأكاديمي التفصيلي، أو استورد تقارير JSON من الأجهزة الأخرى.' : 'Inspect individual student dossiers or import device JSON reports.'}</p>
                </div>
                <div className="lms-inline-btns">
                  <label className="lms-btn-soft">
                    <FileUp size={15} />
                    <span>{isAr ? 'استيراد تقارير JSON (الأجهزة الأخرى)' : 'Import JSON Reports'}</span>
                    <input type="file" accept=".json,application/json" multiple hidden onChange={handleImportLegacyJson} />
                  </label>
                </div>
              </div>

              <div className="lms-filter-bar">
                <label className="lms-search-box">
                  <Search size={15} />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder={isAr ? 'بحث باسم الطالب أو البريد...' : 'Search name or email...'}
                  />
                </label>
                <select value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                  <option value="all">{isAr ? 'كل الصفوف' : 'All Classrooms'}</option>
                  {store.classrooms.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <select value={tierFilter} onChange={e => setTierFilter(e.target.value)}>
                  <option value="all">{isAr ? 'كل المستويات' : 'All Tiers'}</option>
                  <option value="Extending">{isAr ? 'متقدم (Extending)' : 'Extending'}</option>
                  <option value="Proficient">{isAr ? 'متقن (Proficient)' : 'Proficient'}</option>
                  <option value="Developing">{isAr ? 'قيد التطور (Developing)' : 'Developing'}</option>
                  <option value="Emerging">{isAr ? 'يحتاج دعماً (Emerging)' : 'Emerging'}</option>
                </select>
              </div>

              <div className="lms-table-wrap">
                <table className="lms-exec-table">
                  <thead>
                    <tr>
                      <th>{isAr ? 'الطالب' : 'Student'}</th>
                      <th>{isAr ? 'الصف' : 'Classroom'}</th>
                      <th>{isAr ? 'الواجبات' : 'Assignments'}</th>
                      <th>{isAr ? 'المختبر' : 'Labs'}</th>
                      <th>{isAr ? 'الاختبارات' : 'Quizzes'}</th>
                      <th>{isAr ? 'المعدل الموزون' : 'Weighted %'}</th>
                      <th>{isAr ? 'التصنيف' : 'Tier'}</th>
                      <th>{isAr ? 'إجراءات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="lms-empty-cell">
                          {isAr ? 'لا يوجد طلبة مسجّلون في هذا الصف أو التصفية.' : 'No registered students match this filter.'}
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map(row => (
                        <tr key={row.user.id}>
                          <td>
                            <div className="lms-table-user">
                              <img src={getStudentAvatarSrc(row.user.avatarId)} alt="" />
                              <div>
                                <strong>{row.user.fullName}</strong>
                                <small>{row.user.email}</small>
                              </div>
                            </div>
                          </td>
                          <td>{row.classroom?.name || (isAr ? 'غير ملتحق' : 'Unassigned')}</td>
                          <td className="num">{row.asgSubmitted}</td>
                          <td className="num">{row.labCount}</td>
                          <td className="num">{row.summary.quizzesAvg}%</td>
                          <td className="num"><strong>{row.summary.weightedTotal}%</strong></td>
                          <td>
                            <span className={`lms-tier-pill tier-${row.tier.toLowerCase()}`}>{tierLabel(row.tier)}</span>
                          </td>
                          <td>
                            <div className="lms-inline-btns">
                              <button
                                type="button"
                                className="lms-btn-soft"
                                onClick={() => {
                                  setSelectedStudentId(row.user.id);
                                  setSection('student_profile');
                                }}
                              >
                                <Eye size={14} /> {isAr ? 'الملف' : 'Profile'}
                              </button>
                              <button
                                type="button"
                                className="lms-btn-ghost"
                                onClick={() =>
                                  onStoreChange(
                                    manageStudentEnrollment(store, row.user.id, {
                                      type: 'set_active',
                                      active: !row.user.active,
                                    }),
                                  )
                                }
                              >
                                {row.user.active ? (isAr ? 'تعليق' : 'Suspend') : isAr ? 'تفعيل' : 'Activate'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {legacyAllRecords.length > 0 && (
                <div className="lms-panel-card">
                  <h3>{isAr ? 'سجلات الأجهزة المستوردة (JSON) + الجهاز الحالي' : 'Imported Device JSON Records'}</h3>
                  <div className="lms-table-wrap">
                    <table className="lms-exec-table">
                      <thead>
                        <tr>
                          <th>{isAr ? 'الاسم' : 'Name'}</th>
                          <th>{isAr ? 'الإنجاز' : 'Completion'}</th>
                          <th>{isAr ? 'المختبر' : 'Labs'}</th>
                          <th>{isAr ? 'الاختبار' : 'Quiz'}</th>
                          <th>{isAr ? 'الشهادة' : 'Certificate'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {legacyAllRecords.map(r => (
                          <tr key={`${r.id}-${r.name}`}>
                            <td><strong>{r.name}</strong></td>
                            <td className="num">{r.completionPercent}%</td>
                            <td className="num">{r.completedLabs.length}/3</td>
                            <td className="num">{r.quizScore}%</td>
                            <td>{r.certificateEligible ? '✓' : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SECTION 4: INDIVIDUAL STUDENT DOSSIER */}
          {section === 'student_profile' && (
            <div className="lms-section-stack">
              {!selectedStudentRow ? (
                <div className="lms-empty-state">
                  <p>{isAr ? 'اختر طالباً من جدول الطلبة لعرض ملفه الأكاديمي.' : 'Select a student from the Students table.'}</p>
                  <button type="button" className="lms-btn-primary" onClick={() => setSection('students')}>
                    {isAr ? 'العودة لجدول الطلبة' : 'Back to Students'}
                  </button>
                </div>
              ) : (
                <>
                  <div className="lms-section-header">
                    <div className="lms-table-user">
                      <img src={getStudentAvatarSrc(selectedStudentRow.user.avatarId)} alt="" style={{ width: 52, height: 52 }} />
                      <div>
                        <h2>{selectedStudentRow.user.fullName}</h2>
                        <p>{selectedStudentRow.classroom?.name || ''} · {selectedStudentRow.user.email}</p>
                      </div>
                    </div>
                    <button type="button" className="lms-btn-ghost" onClick={() => setSection('students')}>
                      {isAr ? 'عودة للطلبة' : 'Back'}
                    </button>
                  </div>

                  <div className="lms-exec-kpi-grid">
                    <article className="lms-exec-kpi"><span>{isAr ? 'المعدل العام' : 'Weighted Total'}</span><strong className="num">{selectedStudentRow.summary.weightedTotal}%</strong></article>
                    <article className="lms-exec-kpi"><span>{isAr ? 'الواجبات' : 'Assignments'}</span><strong className="num">{selectedStudentRow.summary.assignmentsAvg}%</strong></article>
                    <article className="lms-exec-kpi"><span>{isAr ? 'الاختبارات' : 'Quizzes'}</span><strong className="num">{selectedStudentRow.summary.quizzesAvg}%</strong></article>
                    <article className="lms-exec-kpi"><span>{isAr ? 'المختبر' : 'Labs'}</span><strong className="num">{selectedStudentRow.summary.labsAvg}%</strong></article>
                  </div>

                  <div className="lms-two-col-panels">
                    <div className="lms-panel-card lms-form-stack">
                      <h3>{isAr ? 'ملاحظات المعلم والتوصية العلاجية / الإثرائية' : 'Teacher Notes & Recommendation'}</h3>
                      <label>
                        <span>{isAr ? 'ملاحظات أكاديمية خاصة (توثيق المعلم)' : 'Private Teacher Notes'}</span>
                        <textarea rows={3} value={noteDraft} onChange={e => setNoteDraft(e.target.value)} />
                      </label>
                      <label>
                        <span>{isAr ? 'التوصية الموجهة للطالب (تظهر في تقرير درجاته)' : 'Student-Facing Recommendation'}</span>
                        <textarea rows={3} value={recDraft} onChange={e => setRecDraft(e.target.value)} />
                      </label>
                      <button
                        type="button"
                        className="lms-btn-primary"
                        onClick={() => {
                          const next = updateGradebookByTeacher(store, {
                            teacherNotesByStudent: {
                              ...store.gradebook.teacherNotesByStudent,
                              [selectedStudentRow.user.id]: noteDraft,
                            },
                            recommendationsByStudent: {
                              ...store.gradebook.recommendationsByStudent,
                              [selectedStudentRow.user.id]: recDraft,
                            },
                          });
                          onStoreChange(next);
                          notify(isAr ? 'تم حفظ الملاحظات والتوصية للطالب.' : 'Saved student notes and recommendation.');
                        }}
                      >
                        {isAr ? 'حفظ في سجل الطالب' : 'Save Dossier'}
                      </button>
                    </div>

                    <div className="lms-panel-card lms-form-stack">
                      <h3>{isAr ? 'إجراءات تعليمية فورية لهذا الطالب' : 'Direct Actions'}</h3>
                      <button
                        type="button"
                        className="lms-btn-soft"
                        onClick={() => {
                          setDiffTargets([selectedStudentRow.user.id]);
                          setSection('differentiated');
                        }}
                      >
                        <Layers size={15} /> {isAr ? 'إسناد نشاط علاجي أو إثرائي مخصص' : 'Assign Targeted Activity'}
                      </button>
                      <button
                        type="button"
                        className="lms-btn-soft"
                        onClick={() => {
                          setMsgTargetType('student');
                          setMsgTargetStuIds([selectedStudentRow.user.id]);
                          setSection('messages');
                        }}
                      >
                        <MessageSquare size={15} /> {isAr ? 'إرسال رسالة خاصة أو تشجيع' : 'Send Private Message'}
                      </button>
                      <div className="lms-form-stack">
                        <label>
                          <span>{isAr ? 'نقل الطالب إلى صف آخر' : 'Move Classroom'}</span>
                          <select
                            value={selectedStudentRow.user.classroomId || ''}
                            onChange={e =>
                              onStoreChange(
                                manageStudentEnrollment(store, selectedStudentRow.user.id, {
                                  type: 'move_class',
                                  classroomId: e.target.value || null,
                                }),
                              )
                            }
                          >
                            <option value="">{isAr ? 'بدون صف' : 'None'}</option>
                            {store.classrooms.filter(c => !c.archived).map(c => (
                              <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* SECTION 5: ASSIGNMENTS BUILDER & GRADING */}
          {section === 'assignments' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'إنشاء الواجبات ومراجعة التسليمات' : 'Assignments & Grading'}</h2>
                  <p>{isAr ? 'اربط الواجب بالدرس، أرسل لصف أو لمجموعة طلبة، وصحّح أو أعد الواجب للتعديل.' : 'Create assignments and grade or return submissions.'}</p>
                </div>
              </div>

              <div className="lms-two-col-panels">
                <form className="lms-panel-card lms-form-stack" onSubmit={handleSaveAssignment}>
                  <h3><Plus size={17} /> {isAr ? 'إنشاء واجب جديد' : 'New Assignment'}</h3>
                  <label>
                    <span>{isAr ? 'عنوان الواجب' : 'Title'}</span>
                    <input type="text" required value={asgTitle} onChange={e => setAsgTitle(e.target.value)} placeholder={isAr ? 'مثال: تفسير تغيّر pH أثناء المعايرة' : 'Titration pH Analysis'} />
                  </label>
                  <div className="lms-two-cols">
                    <label>
                      <span>{isAr ? 'الدرس المرتبط' : 'Lesson'}</span>
                      <select value={asgLesson} onChange={e => setAsgLesson(Number(e.target.value))}>
                        {localizedBooks.map(b => <option key={b.index} value={b.index}>{b.title}</option>)}
                      </select>
                    </label>
                    <label>
                      <span>{isAr ? 'الدرجة العظمى' : 'Max Score'}</span>
                      <input type="number" min={1} max={100} value={asgMaxScore} onChange={e => setAsgMaxScore(Number(e.target.value))} />
                    </label>
                  </div>
                  <div className="lms-two-cols">
                    <label>
                      <span>{isAr ? 'آخر موعد للتسليم' : 'Due Date'}</span>
                      <input type="date" value={asgDueDate} onChange={e => setAsgDueDate(e.target.value)} />
                    </label>
                    <label>
                      <span>{isAr ? 'توجيه إلى' : 'Target'}</span>
                      <select value={asgTargetType} onChange={e => setAsgTargetType(e.target.value as typeof asgTargetType)}>
                        <option value="class">{isAr ? 'صف كامل' : 'Classroom'}</option>
                        <option value="group">{isAr ? 'مجموعة محددة' : 'Selected Group'}</option>
                        <option value="student">{isAr ? 'طالب محدد' : 'Specific Student'}</option>
                      </select>
                    </label>
                  </div>
                  {asgTargetType === 'class' ? (
                    <label>
                      <span>{isAr ? 'اختر الصف' : 'Select Classroom'}</span>
                      <select value={asgTargetClass} onChange={e => setAsgTargetClass(e.target.value)}>
                        <option value="">{isAr ? 'جميع الصفوف' : 'All Classrooms'}</option>
                        {store.classrooms.filter(c => !c.archived).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </label>
                  ) : (
                    <div className="lms-checkbox-grid">
                      {allStudents.map(s => (
                        <label key={s.id} className="lms-checkbox-row">
                          <input
                            type="checkbox"
                            checked={asgTargetStudents.includes(s.id)}
                            onChange={e =>
                              setAsgTargetStudents(prev =>
                                e.target.checked ? [...prev, s.id] : prev.filter(x => x !== s.id),
                              )
                            }
                          />
                          <span>{s.fullName}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  <label>
                    <span>{isAr ? 'التعليمات العلمية للواجب' : 'Instructions'}</span>
                    <textarea rows={3} required value={asgInstructions} onChange={e => setAsgInstructions(e.target.value)} />
                  </label>
                  <div className="lms-two-cols">
                    <label>
                      <span>{isAr ? 'رابط مرجعي (اختياري)' : 'Reference URL (optional)'}</span>
                      <input type="url" value={asgLinkUrl} onChange={e => setAsgLinkUrl(e.target.value)} placeholder="https://..." />
                    </label>
                    <label>
                      <span>{isAr ? 'وصف الرابط' : 'Link Label'}</span>
                      <input type="text" value={asgLinkLabel} onChange={e => setAsgLinkLabel(e.target.value)} />
                    </label>
                  </div>
                  <button type="submit" className="lms-btn-primary"><Send size={15} /> {isAr ? 'نشر الواجب للطلبة' : 'Publish Assignment'}</button>
                </form>

                <div className="lms-panel-card">
                  <h3><ClipboardCheck size={17} /> {isAr ? `تسليمات الطلبة للمراجعة (${store.submissions.length})` : 'Student Submissions'}</h3>
                  {store.submissions.length === 0 ? (
                    <p className="lms-muted-text">{isAr ? 'لا توجد تسليمات واجبات بعد.' : 'No assignment submissions yet.'}</p>
                  ) : (
                    <div className="lms-submissions-stack">
                      {store.submissions.map(sub => {
                        const asg = store.assignments.find(a => a.id === sub.assignmentId);
                        const draft = gradeDrafts[sub.id] || {
                          score: sub.score !== null ? String(sub.score) : String(asg?.maxScore || 20),
                          feedback: sub.teacherFeedback || '',
                        };
                        return (
                          <article key={sub.id} className="lms-sub-card">
                            <div className="lms-asg-card-head">
                              <strong>{sub.studentName} — {asg?.title}</strong>
                              <span className={`lms-status-pill ${sub.status === 'graded' ? 'green' : sub.status === 'needs_revision' ? 'amber' : 'sky'}`}>
                                {submissionStatusLabel(sub.status)}
                              </span>
                            </div>
                            <p>{sub.answerText}</p>
                            {sub.attachments.length > 0 && (
                              <small>{sub.attachments.map(a => a.name).join(' · ')}</small>
                            )}
                            <div className="lms-inline-grade-bar">
                              <input
                                type="number"
                                min={0}
                                max={asg?.maxScore || 100}
                                value={draft.score}
                                onChange={e =>
                                  setGradeDrafts(prev => ({
                                    ...prev,
                                    [sub.id]: { ...draft, score: e.target.value },
                                  }))
                                }
                              />
                              <input
                                type="text"
                                placeholder={isAr ? 'تغذية راجعة للطالب...' : 'Feedback...'}
                                value={draft.feedback}
                                onChange={e =>
                                  setGradeDrafts(prev => ({
                                    ...prev,
                                    [sub.id]: { ...draft, feedback: e.target.value },
                                  }))
                                }
                              />
                              <button
                                type="button"
                                className="lms-btn-primary"
                                onClick={() => {
                                  const next = gradeAssignmentSubmission(store, {
                                    submissionId: sub.id,
                                    score: Number(draft.score),
                                    feedback: draft.feedback,
                                  });
                                  onStoreChange(next);
                                  notify(isAr ? 'تم رصد الدرجة وإشعار الطالب.' : 'Graded and notified student.');
                                }}
                              >
                                {isAr ? 'اعتماد الدرجة' : 'Grade'}
                              </button>
                              <button
                                type="button"
                                className="lms-btn-soft"
                                onClick={() => {
                                  const next = gradeAssignmentSubmission(store, {
                                    submissionId: sub.id,
                                    score: null,
                                    feedback: draft.feedback || (isAr ? 'يرجى مراجعة الحل وإعادة الإرسال.' : 'Please revise and resubmit.'),
                                    returnForRevision: true,
                                  });
                                  onStoreChange(next);
                                  notify(isAr ? 'تمت إعادة الواجب للطالب للتعديل.' : 'Returned for revision.');
                                }}
                              >
                                {isAr ? 'إعادة للتعديل' : 'Return'}
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 6: QUIZ BUILDER & MANUAL ESSAY GRADING */}
          {section === 'quizzes' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'منشئ الاختبارات التفاعلية' : 'Interactive Quiz Builder'}</h2>
                  <p>{isAr ? 'ابنِ اختبارات موقوتة مع خلط الأسئلة، معاينة الاختبار، وتصحيح الأسئلة المقالية.' : 'Build timed quizzes, preview student view, and grade essays.'}</p>
                </div>
                <button type="button" className="lms-btn-soft" onClick={() => setQzPreviewOpen(v => !v)}>
                  <Eye size={15} /> {qzPreviewOpen ? (isAr ? 'إغلاق المعاينة' : 'Close Preview') : isAr ? 'معاينة كما يراه الطالب' : 'Student Preview'}
                </button>
              </div>

              {qzPreviewOpen && (
                <div className="lms-panel-card lms-preview-box">
                  <h3>👁 {isAr ? 'معاينة الاختبار' : 'Quiz Preview'}: {qzTitle || (isAr ? 'اختبار جديد' : 'New Quiz')}</h3>
                  <p>{isAr ? `المدة: ${qzDuration} دقيقة · عدد الأسئلة: ${qzSelectedIds.length}` : `Duration: ${qzDuration}m`}</p>
                  <ol>
                    {store.questionBank.filter(q => qzSelectedIds.includes(q.id)).map(q => (
                      <li key={q.id}><strong>{q.prompt}</strong> <small>({QUESTION_TYPE_LABELS[q.type][isAr ? 'ar' : 'en']})</small></li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="lms-two-col-panels">
                <form className="lms-panel-card lms-form-stack" onSubmit={handlePublishQuiz}>
                  <h3><Plus size={17} /> {isAr ? 'إعداد ونشر اختبار جديد' : 'Configure & Publish Quiz'}</h3>
                  <label>
                    <span>{isAr ? 'عنوان الاختبار' : 'Quiz Title'}</span>
                    <input type="text" required value={qzTitle} onChange={e => setQzTitle(e.target.value)} placeholder={isAr ? 'مثال: تقويم الرقم الهيدروجيني والمعايرة' : 'pH & Titration Quiz'} />
                  </label>
                  <div className="lms-two-cols">
                    <label>
                      <span>{isAr ? 'الدرس' : 'Lesson'}</span>
                      <select value={qzLesson} onChange={e => setQzLesson(Number(e.target.value))}>
                        {localizedBooks.map(b => <option key={b.index} value={b.index}>{b.title}</option>)}
                      </select>
                    </label>
                    <label>
                      <span>{isAr ? 'المدة (بالدقائق)' : 'Duration (min)'}</span>
                      <input type="number" min={1} max={120} value={qzDuration} onChange={e => setQzDuration(Number(e.target.value))} />
                    </label>
                  </div>
                  <div className="lms-two-cols">
                    <label>
                      <span>{isAr ? 'عدد المحاولات' : 'Max Attempts'}</span>
                      <input type="number" min={1} max={10} value={qzMaxAttempts} onChange={e => setQzMaxAttempts(Number(e.target.value))} />
                    </label>
                    <label>
                      <span>{isAr ? 'توجيه للصف' : 'Target Class'}</span>
                      <select value={qzTargetClass} onChange={e => setQzTargetClass(e.target.value)}>
                        <option value="">{isAr ? 'جميع الصفوف' : 'All Classes'}</option>
                        {store.classrooms.filter(c => !c.archived).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </label>
                  </div>
                  <div className="lms-checkbox-grid">
                    <label className="lms-checkbox-row"><input type="checkbox" checked={qzShuffleQ} onChange={e => setQzShuffleQ(e.target.checked)} /><span>{isAr ? 'ترتيب عشوائي للأسئلة' : 'Shuffle questions'}</span></label>
                    <label className="lms-checkbox-row"><input type="checkbox" checked={qzShuffleOpts} onChange={e => setQzShuffleOpts(e.target.checked)} /><span>{isAr ? 'ترتيب عشوائي للخيارات' : 'Shuffle options'}</span></label>
                    <label className="lms-checkbox-row"><input type="checkbox" checked={qzShowResults} onChange={e => setQzShowResults(e.target.checked)} /><span>{isAr ? 'إظهار الدرجة فوراً' : 'Show score immediately'}</span></label>
                    <label className="lms-checkbox-row"><input type="checkbox" checked={qzShowAnswers} onChange={e => setQzShowAnswers(e.target.checked)} /><span>{isAr ? 'إظهار الإجابة الصحيحة للمراجعة' : 'Show answers for review'}</span></label>
                  </div>

                  <div className="lms-qbank-picker">
                    <strong>{isAr ? `اختر الأسئلة من بنك الأسئلة (${qzSelectedIds.length} مختارة)` : 'Select from Question Bank'}</strong>
                    <div className="lms-qbank-scroll">
                      {store.questionBank.map(q => (
                        <label key={q.id} className="lms-checkbox-row">
                          <input
                            type="checkbox"
                            checked={qzSelectedIds.includes(q.id)}
                            onChange={e =>
                              setQzSelectedIds(prev =>
                                e.target.checked ? [...prev, q.id] : prev.filter(id => id !== q.id),
                              )
                            }
                          />
                          <span>[{q.dok} · {QUESTION_TYPE_LABELS[q.type][isAr ? 'ar' : 'en']}] {q.prompt.slice(0, 75)}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <button type="submit" className="lms-btn-primary"><Send size={15} /> {isAr ? 'نشر الاختبار الآن' : 'Publish Quiz'}</button>
                </form>

                <div className="lms-panel-card">
                  <h3><CheckCircle2 size={17} /> {isAr ? 'محاولات بانتظار المراجعة المقالية والاختبارات المنشورة' : 'Published Quizzes & Manual Essay Queue'}</h3>
                  {store.quizAttempts.filter(a => a.needsManualReview).map(att => {
                    const draft = essayReviewDrafts[att.id] || { score: '0', notes: '' };
                    const quiz = store.quizzes.find(q => q.id === att.quizId);
                    return (
                      <article key={att.id} className="lms-sub-card">
                        <strong>{att.studentName} — {quiz?.title}</strong>
                        <small>{isAr ? `التصحيح التلقائي: ${att.autoScore} / ${att.maxScore}` : `Auto: ${att.autoScore}/${att.maxScore}`}</small>
                        <div className="lms-essay-answers">
                          {Object.entries(att.answers).map(([qId, ans]) => (
                            <p key={qId}><small>{qId}:</small> {ans}</p>
                          ))}
                        </div>
                        <div className="lms-inline-grade-bar">
                          <input
                            type="number"
                            min={0}
                            max={att.maxScore - att.autoScore}
                            placeholder={isAr ? 'درجة المقالي' : 'Essay pts'}
                            value={draft.score}
                            onChange={e => setEssayReviewDrafts(prev => ({ ...prev, [att.id]: { ...draft, score: e.target.value } }))}
                          />
                          <input
                            type="text"
                            placeholder={isAr ? 'ملاحظة المعلم...' : 'Notes...'}
                            value={draft.notes}
                            onChange={e => setEssayReviewDrafts(prev => ({ ...prev, [att.id]: { ...draft, notes: e.target.value } }))}
                          />
                          <button
                            type="button"
                            className="lms-btn-primary"
                            onClick={() => {
                              const next = reviewAndFinalizeQuizAttempt(store, {
                                attemptId: att.id,
                                manualScore: Number(draft.score),
                                teacherNotes: draft.notes,
                              });
                              onStoreChange(next);
                              notify(isAr ? 'تم اعتماد النتيجة النهائية للاختبار.' : 'Quiz attempt finalized.');
                            }}
                          >
                            {isAr ? 'اعتماد النتيجة' : 'Finalize'}
                          </button>
                        </div>
                      </article>
                    );
                  })}

                  <div className="lms-published-list">
                    {store.quizzes.map(qz => (
                      <div key={qz.id} className="lms-mini-row">
                        <div>
                          <strong>{qz.title}</strong>
                          <small>
                            {isAr
                              ? `${qz.questionIds.length} أسئلة · ${qz.durationMinutes} د · ${qz.totalPoints} درجة`
                              : `${qz.questionIds.length} questions · ${qz.durationMinutes} min · ${qz.totalPoints} pts`}
                          </small>
                        </div>
                        <span className="lms-status-pill green">
                          {qz.published ? (isAr ? 'منشور' : 'Published') : isAr ? 'مسودة' : 'Draft'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 7: QUESTION BANK (10 TYPES + GEMINI INTEGRATION) */}
          {section === 'question_bank' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? `بنك الأسئلة الذكي (${store.questionBank.length} سؤالاً)` : `Question Bank (${store.questionBank.length})`}</h2>
                  <p>{isAr ? 'يدعم جميع الأنماط العشرة مصنفة حسب الدرس والصعوبة ومستوى التفكير DOK.' : 'Supports all 10 question types tagged by lesson, difficulty, and DOK.'}</p>
                </div>
                <button
                  type="button"
                  className="lms-btn-primary"
                  onClick={() => {
                    setAiTask('questions');
                    setSection('ai_hub');
                  }}
                >
                  <Bot size={15} /> {isAr ? 'توليد أسئلة بمساعدة Gemini AI' : 'Generate via Gemini AI'}
                </button>
              </div>

              <div className="lms-two-col-panels">
                <form className="lms-panel-card lms-form-stack" onSubmit={handleSaveQuestionItem}>
                  <h3><Plus size={17} /> {isAr ? 'إضافة سؤال جديد للبنك' : 'Add Question'}</h3>
                  <div className="lms-two-cols">
                    <label>
                      <span>{isAr ? 'نوع السؤال (10 أنواع)' : 'Question Type'}</span>
                      <select value={qbType} onChange={e => setQbType(e.target.value as QuizQuestionType)}>
                        {Object.entries(QUESTION_TYPE_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>{isAr ? v.ar : v.en}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>{isAr ? 'الدرس' : 'Lesson'}</span>
                      <select value={qbLesson} onChange={e => setQbLesson(Number(e.target.value))}>
                        {localizedBooks.map(b => <option key={b.index} value={b.index}>{b.title}</option>)}
                      </select>
                    </label>
                  </div>
                  <div className="lms-three-cols">
                    <label>
                      <span>{isAr ? 'الصعوبة' : 'Difficulty'}</span>
                      <select value={qbDiff} onChange={e => setQbDiff(e.target.value as DifficultyLevel)}>
                        <option value="easy">{isAr ? 'سهل' : 'Easy'}</option>
                        <option value="medium">{isAr ? 'متوسط' : 'Medium'}</option>
                        <option value="hard">{isAr ? 'متقدم' : 'Hard'}</option>
                      </select>
                    </label>
                    <label>
                      <span>DOK</span>
                      <select value={qbDok} onChange={e => setQbDok(e.target.value as DokLevel)}>
                        <option value="DOK 1">DOK 1</option>
                        <option value="DOK 2">DOK 2</option>
                        <option value="DOK 3">DOK 3</option>
                      </select>
                    </label>
                    <label>
                      <span>{isAr ? 'النقاط' : 'Points'}</span>
                      <input type="number" min={1} max={20} value={qbPoints} onChange={e => setQbPoints(Number(e.target.value))} />
                    </label>
                  </div>
                  <label>
                    <span>{isAr ? 'نص السؤال' : 'Prompt'}</span>
                    <textarea rows={2} required value={qbPrompt} onChange={e => setQbPrompt(e.target.value)} />
                  </label>
                  {(qbType === 'multiple_choice' || qbType === 'image_based' || qbType === 'matching' || qbType === 'drag_drop') && (
                    <label>
                      <span>{isAr ? 'الخيارات (خيار في كل سطر)' : 'Options (one per line)'}</span>
                      <textarea rows={3} value={qbOptsText} onChange={e => setQbOptsText(e.target.value)} />
                    </label>
                  )}
                  <label>
                    <span>{isAr ? 'الإجابة النموذجية الدقيقة' : 'Correct / Model Answer'}</span>
                    <input type="text" required value={qbCorrect} onChange={e => setQbCorrect(e.target.value)} />
                  </label>
                  <label>
                    <span>{isAr ? 'التفسير العلمي' : 'Explanation'}</span>
                    <input type="text" value={qbExplain} onChange={e => setQbExplain(e.target.value)} />
                  </label>
                  <button type="submit" className="lms-btn-primary"><Plus size={15} /> {isAr ? 'حفظ في البنك' : 'Save Question'}</button>
                </form>

                <div className="lms-panel-card">
                  <div className="lms-filter-bar">
                    <select value={qbFilterLesson} onChange={e => setQbFilterLesson(e.target.value === 'all' ? 'all' : Number(e.target.value))}>
                      <option value="all">{isAr ? 'كل الدروس' : 'All Lessons'}</option>
                      {localizedBooks.map(b => <option key={b.index} value={b.index}>{b.title}</option>)}
                    </select>
                    <select value={qbFilterDok} onChange={e => setQbFilterDok(e.target.value as 'all' | DokLevel)}>
                      <option value="all">{isAr ? 'كل مستويات DOK' : 'All DOK'}</option>
                      <option value="DOK 1">DOK 1</option>
                      <option value="DOK 2">DOK 2</option>
                      <option value="DOK 3">DOK 3</option>
                    </select>
                  </div>

                  <div className="lms-qbank-list">
                    {store.questionBank
                      .filter(q => (qbFilterLesson === 'all' || q.lessonIndex === qbFilterLesson) && (qbFilterDok === 'all' || q.dok === qbFilterDok))
                      .map(q => (
                        <article key={q.id} className="lms-sub-card">
                          <div className="lms-asg-card-head">
                            <span className="lms-lesson-chip">{q.dok} · {QUESTION_TYPE_LABELS[q.type][isAr ? 'ar' : 'en']}</span>
                            {q.source !== 'platform' && (
                              <button
                                type="button"
                                className="lms-btn-ghost"
                                onClick={() => onStoreChange(deleteQuestionBankItem(store, q.id))}
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                          <strong>{q.prompt}</strong>
                          <small>{isAr ? 'الإجابة:' : 'Answer:'} {q.correctAnswer}</small>
                        </article>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 8: DIFFERENTIATED INSTRUCTION */}
          {section === 'differentiated' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'التعليم المتمايز وخطط الدعم والإثراء (DOK 1–3)' : 'Differentiated Instruction (DOK 1–3)'}</h2>
                  <p>{isAr ? 'صنّف الطلبة تلقائياً وأرسل أنشطة مخصصة لكل مجموعة دون كشف تصنيف DOK للطلبة.' : 'Target tailored support/practice/challenge activities privately.'}</p>
                </div>
              </div>

              <div className="lms-exec-kpi-grid">
                <article className="lms-exec-kpi">
                  <span>{isAr ? 'مجموعة الدعم الأساسي (DOK 1)' : 'Support Tier (DOK 1)'}</span>
                  <strong className="num">{enrichedStudents.filter(s => s.summary.weightedTotal < store.gradebook.tierThresholds.developing).length}</strong>
                  <small>{isAr ? 'تحتاج أنشطة تأسيسية وبصرية' : 'Needs foundational reinforcement'}</small>
                </article>
                <article className="lms-exec-kpi">
                  <span>{isAr ? 'مجموعة الممارسة والتطبيق (DOK 2)' : 'Practice Tier (DOK 2)'}</span>
                  <strong className="num">{enrichedStudents.filter(s => s.summary.weightedTotal >= store.gradebook.tierThresholds.developing && s.summary.weightedTotal < store.gradebook.tierThresholds.extending).length}</strong>
                  <small>{isAr ? 'تحتاج تفسيراً ومختبرات موجهة' : 'Application & reasoning'}</small>
                </article>
                <article className="lms-exec-kpi">
                  <span>{isAr ? 'مجموعة التحدي والإثراء (DOK 3)' : 'Challenge Tier (DOK 3)'}</span>
                  <strong className="num">{enrichedStudents.filter(s => s.summary.weightedTotal >= store.gradebook.tierThresholds.extending).length}</strong>
                  <small>{isAr ? 'تصميم تجارب وحل مشكلات متقدمة' : 'Extended inquiry & synthesis'}</small>
                </article>
              </div>

              <div className="lms-two-col-panels">
                <form className="lms-panel-card lms-form-stack" onSubmit={handleSaveDifferentiated}>
                  <h3><Layers size={17} /> {isAr ? 'إسناد نشاط متمايز للطلبة' : 'Assign Differentiated Activity'}</h3>
                  <label>
                    <span>{isAr ? 'عنوان النشاط (يظهر للطالب)' : 'Activity Title'}</span>
                    <input type="text" required value={diffTitle} onChange={e => setDiffTitle(e.target.value)} />
                  </label>
                  <div className="lms-three-cols">
                    <label>
                      <span>{isAr ? 'الدرس' : 'Lesson'}</span>
                      <select value={diffLesson} onChange={e => setDiffLesson(Number(e.target.value))}>
                        {localizedBooks.map(b => <option key={b.index} value={b.index}>{b.title}</option>)}
                      </select>
                    </label>
                    <label>
                      <span>{isAr ? 'المستوى الداخلي (للمعلم فقط)' : 'Internal DOK'}</span>
                      <select value={diffDok} onChange={e => setDiffDok(e.target.value as DokLevel)}>
                        <option value="DOK 1">DOK 1</option>
                        <option value="DOK 2">DOK 2</option>
                        <option value="DOK 3">DOK 3</option>
                      </select>
                    </label>
                    <label>
                      <span>{isAr ? 'نوع النشاط' : 'Kind'}</span>
                      <select value={diffKind} onChange={e => setDiffKind(e.target.value as typeof diffKind)}>
                        <option value="support">{isAr ? 'دعم وتثبيت' : 'Support'}</option>
                        <option value="practice">{isAr ? 'تطبيق موجه' : 'Practice'}</option>
                        <option value="challenge">{isAr ? 'تحدٍ متقدم' : 'Challenge'}</option>
                        <option value="remedial">{isAr ? 'خطة علاجية' : 'Remedial'}</option>
                        <option value="enrichment">{isAr ? 'نشاط إثرائي' : 'Enrichment'}</option>
                      </select>
                    </label>
                  </div>
                  <label>
                    <span>{isAr ? 'وصف النشاط والمهمة' : 'Description'}</span>
                    <textarea rows={3} required value={diffDesc} onChange={e => setDiffDesc(e.target.value)} />
                  </label>
                  <div className="lms-checkbox-grid">
                    {allStudents.map(s => (
                      <label key={s.id} className="lms-checkbox-row">
                        <input
                          type="checkbox"
                          checked={diffTargets.includes(s.id)}
                          onChange={e =>
                            setDiffTargets(prev =>
                              e.target.checked ? [...prev, s.id] : prev.filter(x => x !== s.id),
                            )
                          }
                        />
                        <span>{s.fullName}</span>
                      </label>
                    ))}
                  </div>
                  <button type="submit" className="lms-btn-primary"><Send size={15} /> {isAr ? 'إرسال النشاط المخصص' : 'Assign Activity'}</button>
                </form>

                <div className="lms-panel-card">
                  <h3>{isAr ? 'الأنشطة المتمايزة المُرسلة' : 'Assigned Differentiated Activities'}</h3>
                  {store.differentiatedActivities.length === 0 ? (
                    <p className="lms-muted-text">{isAr ? 'لم تُرسل أنشطة متمايزة بعد.' : 'No differentiated activities yet.'}</p>
                  ) : (
                    store.differentiatedActivities.map(act => (
                      <article key={act.id} className="lms-sub-card">
                        <div className="lms-asg-card-head">
                          <strong>{act.title}</strong>
                          <span className="lms-lesson-chip">{act.dok}</span>
                        </div>
                        <p>{act.description}</p>
                        <small>{isAr ? `أُنجز من ${act.completedByIds.length} / ${act.targetStudentIds.length} طالب` : `Completed: ${act.completedByIds.length}/${act.targetStudentIds.length}`}</small>
                      </article>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 9: VIRTUAL LAB MONITOR */}
          {section === 'labs' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'مراقبة وتقييم تقارير المختبر الافتراضي' : 'Virtual Lab Submissions Monitor'}</h2>
                  <p>{isAr ? 'استعرض فرضيات الطلبة، قراءات pH، والاستنتاجات العلمية مع رصد الدرجات.' : 'Inspect student hypotheses, readings, and grade reports.'}</p>
                </div>
              </div>

              {store.labSubmissions.length === 0 ? (
                <div className="lms-empty-state">
                  <FlaskConical size={34} />
                  <h4>{isAr ? 'لا توجد تقارير مخبرية مرسلة بعد.' : 'No virtual lab reports submitted yet.'}</h4>
                </div>
              ) : (
                <div className="lms-submissions-stack">
                  {store.labSubmissions.map(sub => {
                    const draft = labGradeDrafts[sub.id] || {
                      score: sub.score !== null ? String(sub.score) : '25',
                      feedback: sub.teacherFeedback || '',
                    };
                    return (
                      <article key={sub.id} className="lms-panel-card lms-sub-card">
                        <div className="lms-asg-card-head">
                          <strong>
                            {sub.studentName} —{' '}
                            {sub.mode === 'titrate'
                              ? isAr
                                ? 'المعايرة'
                                : 'Titration'
                              : sub.mode === 'neutral'
                                ? isAr
                                  ? 'التعادل'
                                  : 'Neutralization'
                                : isAr
                                  ? 'قياس pH'
                                  : 'pH Measurement'}{' '}
                            ({isAr ? `محاولة #${sub.attempts}` : `Attempt #${sub.attempts}`})
                          </strong>
                          <span className={`lms-status-pill ${sub.status === 'graded' ? 'green' : 'sky'}`}>
                            {sub.status === 'graded' ? `${sub.score}/${sub.maxScore}` : (isAr ? 'بانتظار التقييم' : 'Pending')}
                          </span>
                        </div>
                        <p>
                          <strong>pH:</strong> {sub.ph.toFixed(2)} · <strong>{labClassLabel(sub.classification)}</strong>{' '}
                          {sub.mode === 'titrate' ? `· ${sub.addedMl} ${isAr ? 'مل' : 'mL'}` : ''}
                        </p>
                        <p><strong>{isAr ? 'الفرضية:' : 'Hypothesis:'}</strong> {sub.hypothesis}</p>
                        <p><strong>{isAr ? 'الملاحظات:' : 'Notes:'}</strong> {sub.notes}</p>
                        <p><strong>{isAr ? 'الاستنتاج:' : 'Conclusion:'}</strong> {sub.conclusion}</p>
                        <div className="lms-inline-grade-bar">
                          <input
                            type="number"
                            min={0}
                            max={sub.maxScore}
                            value={draft.score}
                            onChange={e => setLabGradeDrafts(prev => ({ ...prev, [sub.id]: { ...draft, score: e.target.value } }))}
                          />
                          <input
                            type="text"
                            placeholder={isAr ? 'ملاحظة المعلم على التقرير المخبري...' : 'Lab feedback...'}
                            value={draft.feedback}
                            onChange={e => setLabGradeDrafts(prev => ({ ...prev, [sub.id]: { ...draft, feedback: e.target.value } }))}
                          />
                          <button
                            type="button"
                            className="lms-btn-primary"
                            onClick={() => {
                              const next = gradeLabSubmission(store, {
                                labSubmissionId: sub.id,
                                score: Number(draft.score),
                                feedback: draft.feedback,
                              });
                              onStoreChange(next);
                              notify(isAr ? 'تم اعتماد درجة التقرير المخبري.' : 'Lab report graded.');
                            }}
                          >
                            {isAr ? 'رصد الدرجة' : 'Save Grade'}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SECTION 10: GRADEBOOK */}
          {section === 'gradebook' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'سجل الدرجات الإلكتروني (Gradebook)' : 'Electronic Gradebook'}</h2>
                  <p>{isAr ? 'اضبط أوزان التقييم، عدّل درجات المشاركة، وانشر أو صدّر كشوف الدرجات المعتمدة.' : 'Configure weights, edit participation, publish & export.'}</p>
                </div>
                <div className="lms-inline-btns">
                  <button
                    type="button"
                    className="lms-btn-soft"
                    onClick={() => {
                      const rows = filteredStudents.map(r => [
                        r.user.fullName,
                        r.classroom?.name || '',
                        r.summary.assignmentsAvg,
                        r.summary.quizzesAvg,
                        r.summary.labsAvg,
                        r.summary.participation,
                        r.summary.weightedTotal,
                        tierLabel(r.tier),
                      ]);
                      exportTabularExcel(
                        'gradebook-acids-bases',
                        isAr ? 'سجل درجات وحدة الحموض والقواعد' : 'Acids & Bases Gradebook',
                        isAr
                          ? ['الطالب', 'الصف', 'الواجبات %', 'الاختبارات %', 'المختبر %', 'المشاركة %', 'الإجمالي الموزون %', 'المستوى']
                          : ['Student', 'Classroom', 'Assignments %', 'Quizzes %', 'Labs %', 'Participation %', 'Weighted Total %', 'Tier'],
                        rows,
                      );
                    }}
                  >
                    <FileSpreadsheet size={15} /> Excel
                  </button>
                  <button
                    type="button"
                    className="lms-btn-soft"
                    onClick={() => {
                      const rows = filteredStudents.map(r => [
                        r.user.fullName,
                        r.summary.assignmentsAvg,
                        r.summary.quizzesAvg,
                        r.summary.labsAvg,
                        r.summary.participation,
                        r.summary.weightedTotal,
                        tierLabel(r.tier),
                      ]);
                      exportTabularCsv(
                        'gradebook-acids-bases',
                        isAr
                          ? ['الطالب', 'الواجبات %', 'الاختبارات %', 'المختبر %', 'المشاركة %', 'الإجمالي %', 'التصنيف']
                          : ['Student', 'Assignments %', 'Quizzes %', 'Labs %', 'Participation %', 'Total %', 'Tier'],
                        rows,
                      );
                    }}
                  >
                    <Download size={15} /> CSV
                  </button>
                  <button
                    type="button"
                    className="lms-btn-primary"
                    onClick={() => {
                      const next = updateGradebookByTeacher(store, {
                        publishedStudentIds: allStudents.map(s => s.id),
                      });
                      onStoreChange(next);
                      notify(isAr ? 'تم نشر كشف الدرجات النهائي لجميع الطلبة.' : 'Published grades to students.');
                    }}
                  >
                    <CheckCircle2 size={15} /> {isAr ? 'نشر الدرجات للطلبة' : 'Publish All'}
                  </button>
                </div>
              </div>

              <div className="lms-panel-card">
                <h4>{isAr ? 'توزيع الأوزان النسبية (%)' : 'Category Weights (%)'}</h4>
                <div className="lms-weights-grid">
                  {(['assignments', 'quizzes', 'labs', 'participation'] as const).map(k => (
                    <label key={k}>
                      <span>
                        {k === 'assignments' ? (isAr ? 'الواجبات' : 'Assignments') : k === 'quizzes' ? (isAr ? 'الاختبارات' : 'Quizzes') : k === 'labs' ? (isAr ? 'المختبر' : 'Labs') : isAr ? 'المشاركة' : 'Participation'}
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={store.gradebook.weights[k]}
                        onChange={e =>
                          onStoreChange(
                            updateGradebookByTeacher(store, {
                              weights: { ...store.gradebook.weights, [k]: Number(e.target.value) || 0 },
                            }),
                          )
                        }
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="lms-table-wrap">
                <table className="lms-exec-table">
                  <thead>
                    <tr>
                      <th>{isAr ? 'الطالب' : 'Student'}</th>
                      <th>{isAr ? 'الواجبات' : 'Assignments'}</th>
                      <th>{isAr ? 'الاختبارات' : 'Quizzes'}</th>
                      <th>{isAr ? 'المختبر' : 'Labs'}</th>
                      <th>{isAr ? 'المشاركة (تعديل مباشر)' : 'Participation'}</th>
                      <th>{isAr ? 'المجموع الموزون' : 'Weighted'}</th>
                      <th>{isAr ? 'الحالة' : 'Published'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map(row => (
                      <tr key={row.user.id}>
                        <td><strong>{row.user.fullName}</strong></td>
                        <td className="num">{row.summary.assignmentsAvg}%</td>
                        <td className="num">{row.summary.quizzesAvg}%</td>
                        <td className="num">{row.summary.labsAvg}%</td>
                        <td>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            className="lms-inline-score-input"
                            value={store.gradebook.participationScores[row.user.id] ?? 0}
                            onChange={e =>
                              onStoreChange(
                                updateGradebookByTeacher(store, {
                                  participationScores: {
                                    ...store.gradebook.participationScores,
                                    [row.user.id]: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                                  },
                                }),
                              )
                            }
                          />
                        </td>
                        <td className="num"><strong>{row.summary.weightedTotal}%</strong></td>
                        <td>
                          <span className={`lms-status-pill ${store.gradebook.publishedStudentIds.includes(row.user.id) ? 'green' : 'neutral'}`}>
                            {store.gradebook.publishedStudentIds.includes(row.user.id) ? (isAr ? 'منشور ✓' : 'Published') : isAr ? 'مسودة' : 'Draft'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECTION 11: SMART ANALYTICS */}
          {section === 'analytics' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'التحليلات الذكية وتحليل مفردات الأسئلة' : 'Smart Analytics & Item Analysis'}</h2>
                  <p>{isAr ? 'كشف أضعف الدروس، نسب صحة كل سؤال، والطلبة المحتاجين لتدخل مبكر.' : 'Per-question item analysis, lesson weaknesses, and early alerts.'}</p>
                </div>
              </div>

              <div className="lms-two-col-panels">
                <div className="lms-panel-card">
                  <h3><AlertTriangle size={17} /> {isAr ? 'التدخل المبكر (طلبة دون 60%)' : 'Early Intervention Alerts (<60%)'}</h3>
                  {enrichedStudents.filter(r => r.summary.weightedTotal < 60).length === 0 ? (
                    <p className="lms-muted-text">{isAr ? 'لا توجد حالات تعثر تحت 60% حالياً.' : 'No students below 60% right now.'}</p>
                  ) : (
                    enrichedStudents
                      .filter(r => r.summary.weightedTotal < 60)
                      .map(r => (
                        <div key={r.user.id} className="lms-mini-row">
                          <strong>{r.user.fullName}</strong>
                          <span className="lms-status-pill crimson">{r.summary.weightedTotal}%</span>
                        </div>
                      ))
                  )}
                </div>

                <div className="lms-panel-card">
                  <h3><BarChart3 size={17} /> {isAr ? 'تحليل أداء مفردات الأسئلة (Item Analysis)' : 'Per-Question Item Analysis'}</h3>
                  {questionItemAnalysis.length === 0 ? (
                    <p className="lms-muted-text">{isAr ? 'تظهر إحصائيات كل سؤال فور تسليم أول محاولات الاختبارات.' : 'Appears once students submit quiz attempts.'}</p>
                  ) : (
                    questionItemAnalysis.map(item => (
                      <div key={item.id} className="lms-mini-row">
                        <div>
                          <strong>{item.prompt.slice(0, 65)}</strong>
                          <small>
                            {localizedBooks[item.lessonIndex]?.title} · {item.attempts} {isAr ? 'محاولات' : 'attempts'}
                          </small>
                        </div>
                        <span className={`lms-status-pill ${item.correctRate < 50 ? 'crimson' : item.correctRate < 75 ? 'amber' : 'green'}`}>
                          {item.correctRate}% {isAr ? 'صحة' : 'correct'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 12: MESSAGES & ANNOUNCEMENTS */}
          {section === 'messages' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'الرسائل والإعلانات والتواصل' : 'Messages & Announcements'}</h2>
                  <p>{isAr ? 'أرسل إعلاناً عاماً أو تذكيراً أو رسالة تشجيعية لصف أو لمجموعة أو لطالب.' : 'Broadcast announcements or message individual students.'}</p>
                </div>
              </div>

              <div className="lms-two-col-panels">
                <form className="lms-panel-card lms-form-stack" onSubmit={handleSendTeacherMessage}>
                  <h3><Send size={17} /> {isAr ? 'إرسال إعلان أو رسالة جديدة' : 'Compose Message / Announcement'}</h3>
                  <div className="lms-two-cols">
                    <label>
                      <span>{isAr ? 'المستلم' : 'Recipient'}</span>
                      <select value={msgTargetType} onChange={e => setMsgTargetType(e.target.value as typeof msgTargetType)}>
                        <option value="class">{isAr ? 'صف كامل' : 'Classroom'}</option>
                        <option value="group">{isAr ? 'مجموعة طلبة' : 'Group'}</option>
                        <option value="student">{isAr ? 'طالب محدد' : 'Single Student'}</option>
                      </select>
                    </label>
                    <label>
                      <span>{isAr ? 'النوع' : 'Kind'}</span>
                      <select value={msgKind} onChange={e => setMsgKind(e.target.value as typeof msgKind)}>
                        <option value="announcement">{isAr ? 'إعلان' : 'Announcement'}</option>
                        <option value="reminder">{isAr ? 'تذكير موعد' : 'Reminder'}</option>
                        <option value="encouragement">{isAr ? 'رسالة تشجيعية' : 'Encouragement'}</option>
                        <option value="message">{isAr ? 'رسالة خاصة' : 'Direct Message'}</option>
                      </select>
                    </label>
                  </div>
                  {msgTargetType === 'class' ? (
                    <label>
                      <span>{isAr ? 'الصف المستهدف' : 'Classroom'}</span>
                      <select value={msgClassId} onChange={e => setMsgClassId(e.target.value)}>
                        <option value="">{isAr ? 'جميع الصفوف' : 'All Classrooms'}</option>
                        {store.classrooms.filter(c => !c.archived).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </label>
                  ) : (
                    <div className="lms-checkbox-grid">
                      {allStudents.map(s => (
                        <label key={s.id} className="lms-checkbox-row">
                          <input
                            type="checkbox"
                            checked={msgTargetStuIds.includes(s.id)}
                            onChange={e =>
                              setMsgTargetStuIds(prev =>
                                e.target.checked ? [...prev, s.id] : prev.filter(x => x !== s.id),
                              )
                            }
                          />
                          <span>{s.fullName}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  <label>
                    <span>{isAr ? 'الموضوع' : 'Subject'}</span>
                    <input type="text" required value={msgSubject} onChange={e => setMsgSubject(e.target.value)} />
                  </label>
                  <label>
                    <span>{isAr ? 'نص الرسالة' : 'Message Body'}</span>
                    <textarea rows={4} required value={msgBody} onChange={e => setMsgBody(e.target.value)} />
                  </label>
                  <label className="lms-checkbox-row">
                    <input type="checkbox" checked={msgAllowReply} onChange={e => setMsgAllowReply(e.target.checked)} />
                    <span>{isAr ? 'السماح للطالب بالرد' : 'Allow student replies'}</span>
                  </label>
                  <button type="submit" className="lms-btn-primary"><Send size={15} /> {isAr ? 'إرسال الآن' : 'Send'}</button>
                </form>

                <div className="lms-panel-card">
                  <h3><Bell size={17} /> {isAr ? 'الرسائل الواردة من الطلبة وسجل المراسلات' : 'Student Inbox & Log'}</h3>
                  {store.messages.length === 0 ? (
                    <p className="lms-muted-text">{isAr ? 'لا توجد رسائل بعد.' : 'No messages yet.'}</p>
                  ) : (
                    <ul className="lms-messages-list">
                      {store.messages.map(m => {
                        const unread = m.senderId !== teacher.id && m.recipientType === 'teacher' && !m.readByIds.includes(teacher.id);
                        return (
                          <li key={m.id} className={`lms-msg-item ${unread ? 'unread' : ''}`}>
                            <div className="lms-msg-head">
                              <strong>{m.subject}</strong>
                              <small>{new Date(m.createdAt).toLocaleDateString(isAr ? 'ar-AE' : 'en-US')}</small>
                            </div>
                            <span className="lms-msg-sender">{m.senderName} ({m.senderRole === 'student' ? (isAr ? 'طالب' : 'Student') : isAr ? 'المعلم' : 'Teacher'})</span>
                            <p>{m.body}</p>
                            {unread && (
                              <button type="button" className="lms-link-btn" onClick={() => onStoreChange(markMessageRead(store, m.id))}>
                                {isAr ? 'تحديد كمقروء ✓' : 'Mark read'}
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 13: CALENDAR */}
          {section === 'calendar' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'إدارة التقويم الدراسي والأحداث' : 'Academic Calendar Admin'}</h2>
                  <p>{isAr ? 'جدولة حصص المراجعة والاختبارات والمهام العلمية وتظهر تلقائياً في لوحات الطلبة.' : 'Schedule sessions and milestones synced to student calendars.'}</p>
                </div>
              </div>
              <LmsCalendar
                events={store.calendarEvents}
                lang={lang}
                canAddEvent
                classrooms={store.classrooms}
                onAddEvent={ev => {
                  onStoreChange(addCalendarEventByTeacher(store, ev));
                  notify(isAr ? 'تمت إضافة الحدث للتقويم الدراسي.' : 'Calendar event scheduled.');
                }}
              />
            </div>
          )}

          {/* SECTION 14: REPORTS & EXPORT */}
          {section === 'reports' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'مركز التقارير والطباعة الاحترافية' : 'Academic Reports & Export'}</h2>
                  <p>{isAr ? '8 تقارير جاهزة للطباعة أو التصدير إلى Excel و CSV باسم المعلم عمر فرج الله.' : '8 printable & exportable academic reports.'}</p>
                </div>
                <div className="lms-inline-btns">
                  <button
                    type="button"
                    className="lms-btn-soft"
                    onClick={() =>
                      exportTabularExcel(
                        `report-${reportType}`,
                        isAr ? `تقرير ${reportType}` : `Report: ${reportType}`,
                        isAr ? ['الطالب', 'الصف', 'المعدل %', 'المستوى'] : ['Student', 'Classroom', 'Weighted %', 'Tier'],
                        filteredStudents.map(r => [r.user.fullName, r.classroom?.name || '', r.summary.weightedTotal, tierLabel(r.tier)]),
                      )
                    }
                  >
                    <FileSpreadsheet size={15} /> Excel (.xls)
                  </button>
                  <button
                    type="button"
                    className="lms-btn-soft"
                    onClick={() =>
                      exportTabularCsv(
                        `report-${reportType}`,
                        isAr ? ['الطالب', 'الصف', 'المعدل %', 'المستوى'] : ['Student', 'Classroom', 'Weighted %', 'Tier'],
                        filteredStudents.map(r => [r.user.fullName, r.classroom?.name || '', r.summary.weightedTotal, tierLabel(r.tier)]),
                      )
                    }
                  >
                    <Download size={15} /> CSV (UTF-8)
                  </button>
                  <button type="button" className="lms-btn-primary" onClick={() => window.print()}>
                    <Printer size={15} /> {isAr ? 'طباعة / PDF' : 'Print / PDF'}
                  </button>
                </div>
              </div>

              <div className="lms-segmented">
                {[
                  { id: 'class_summary', ar: 'ملخص الصف', en: 'Class Summary' },
                  { id: 'assignments', ar: 'الواجبات', en: 'Assignments' },
                  { id: 'quizzes', ar: 'الاختبارات', en: 'Quizzes' },
                  { id: 'labs', ar: 'المختبر', en: 'Labs' },
                  { id: 'weak_concepts', ar: 'نقاط الضعف', en: 'Weak Concepts' },
                  { id: 'honor_roll', ar: 'لوحة الشرف', en: 'Honor Roll' },
                  { id: 'support_plan', ar: 'خطة الدعم', en: 'Support Plan' },
                  { id: 'student_dossier', ar: 'السجل الفردي', en: 'Student Dossier' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    className={reportType === tab.id ? 'active' : ''}
                    onClick={() => setReportType(tab.id as typeof reportType)}
                  >
                    {isAr ? tab.ar : tab.en}
                  </button>
                ))}
              </div>

              <article className="lms-panel-card lms-printable-report">
                <header className="lms-report-header">
                  <div>
                    <h3>{isAr ? 'تقرير متابعة الأداء الأكاديمي — عالم الحموض والقواعد' : 'Academic Performance Report'}</h3>
                    <small>{isAr ? 'إعداد المعلم: عمر فرج الله' : 'Prepared by Teacher Omar Farajallah'} · {new Date().toLocaleDateString(isAr ? 'ar-AE' : 'en-US')}</small>
                  </div>
                  <Award size={26} color="#0f766e" />
                </header>
                <div className="lms-table-wrap">
                  <table className="lms-exec-table">
                    <thead>
                      <tr>
                        <th>{isAr ? 'الطالب' : 'Student'}</th>
                        <th>{isAr ? 'الواجبات %' : 'Assignments'}</th>
                        <th>{isAr ? 'الاختبارات %' : 'Quizzes'}</th>
                        <th>{isAr ? 'المختبر %' : 'Labs'}</th>
                        <th>{isAr ? 'المعدل العام %' : 'Weighted %'}</th>
                        <th>{isAr ? 'المستوى' : 'Tier'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents
                        .filter(r =>
                          reportType === 'honor_roll'
                            ? r.tier === 'Extending'
                            : reportType === 'support_plan'
                              ? r.tier === 'Emerging' || r.tier === 'Developing'
                              : true,
                        )
                        .map(r => (
                          <tr key={r.user.id}>
                            <td><strong>{r.user.fullName}</strong></td>
                            <td className="num">{r.summary.assignmentsAvg}%</td>
                            <td className="num">{r.summary.quizzesAvg}%</td>
                            <td className="num">{r.summary.labsAvg}%</td>
                            <td className="num"><strong>{r.summary.weightedTotal}%</strong></td>
                            <td><span className={`lms-tier-pill tier-${r.tier.toLowerCase()}`}>{tierLabel(r.tier)}</span></td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </article>
            </div>
          )}

          {/* SECTION 15: TEACHER GEMINI AI HUB */}
          {section === 'ai_hub' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2><Bot size={22} /> {isAr ? 'مساعد المعلم الذكي (Gemini API)' : 'Teacher AI Workbench'}</h2>
                  <p>{isAr ? 'توليد أسئلة، أوراق عمل، أنشطة متمايزة، وملخصات صفية دون إرسال أي بيانات شخصية للطلبة.' : 'Generate curriculum content via server-side Gemini without sending student PII.'}</p>
                </div>
                <span className={`lms-status-pill ${geminiAvailable ? 'green' : 'amber'}`}>
                  {geminiAvailable === null
                    ? isAr ? 'جاري فحص الخادم...' : 'Checking server...'
                    : geminiAvailable
                      ? isAr ? 'Gemini متصل وجاهز ✓' : 'Gemini Connected ✓'
                      : isAr ? 'GEMINI_API_KEY غير مضبوط / استضافة ثابتة' : 'API Key Not Configured'}
                </span>
              </div>

              <div className="lms-two-col-panels">
                <div className="lms-panel-card lms-form-stack">
                  <label>
                    <span>{isAr ? 'الأداة المطلوبة' : 'AI Task'}</span>
                    <select value={aiTask} onChange={e => setAiTask(e.target.value as typeof aiTask)}>
                      <option value="questions">{isAr ? 'توليد أسئلة لبنك الأسئلة (خاضعة لموافقة المعلم)' : 'Generate Question Bank Drafts'}</option>
                      <option value="worksheet">{isAr ? 'إعداد ورقة عمل صفية منظمة' : 'Generate Structured Worksheet'}</option>
                      <option value="differentiated">{isAr ? 'أنشطة تعليم متمايز حسب DOK' : 'Differentiated DOK Activities'}</option>
                      <option value="remedial">{isAr ? 'خطة علاجية وإثرائية للأخطاء الشائعة' : 'Remedial & Enrichment Plan'}</option>
                      <option value="feedback">{isAr ? 'صياغة نماذج تغذية راجعة بنّاءة' : 'Draft Individual Feedback'}</option>
                      <option value="common-errors">{isAr ? 'تحليل المفاهيم الخاطئة المتوقعة' : 'Predict Common Misconceptions'}</option>
                      <option value="class-summary">{isAr ? 'ملخص أداء الصف وتوصيات التدريس' : 'Class Performance Summary'}</option>
                    </select>
                  </label>
                  <div className="lms-three-cols">
                    <label>
                      <span>{isAr ? 'الدرس' : 'Lesson'}</span>
                      <select value={aiLessonIdx} onChange={e => setAiLessonIdx(Number(e.target.value))}>
                        {localizedBooks.map(b => <option key={b.index} value={b.index}>{b.title}</option>)}
                      </select>
                    </label>
                    <label>
                      <span>DOK</span>
                      <select value={aiDok} onChange={e => setAiDok(e.target.value as DokLevel)}>
                        <option value="DOK 1">DOK 1</option>
                        <option value="DOK 2">DOK 2</option>
                        <option value="DOK 3">DOK 3</option>
                      </select>
                    </label>
                    <label>
                      <span>{isAr ? 'العدد (1–5)' : 'Count'}</span>
                      <input type="number" min={1} max={5} value={aiCount} onChange={e => setAiCount(Number(e.target.value))} />
                    </label>
                  </div>
                  <label>
                    <span>{isAr ? 'توجيهات إضافية من المعلم' : 'Teacher Guidance'}</span>
                    <textarea rows={3} value={aiNotes} onChange={e => setAiNotes(e.target.value)} placeholder={isAr ? 'مثال: ركّز على مقارنة الفينولفثالين بالكاشف العام...' : 'Optional focus...'} />
                  </label>
                  <button
                    type="button"
                    className="lms-btn-primary"
                    disabled={aiLoading}
                    onClick={() => handleRunGeminiTool()}
                  >
                    <Sparkles size={15} />
                    {aiLoading ? (isAr ? 'جارٍ التوليد عبر Gemini...' : 'Generating...') : isAr ? 'توليد الآن' : 'Generate with Gemini'}
                  </button>
                </div>

                <div className="lms-panel-card">
                  <h3>{isAr ? 'مخرجات مسودة المعلم (للمراجعة والاعتماد)' : 'Draft Output (Teacher Review Required)'}</h3>
                  {aiError && (
                    <div className="lms-alert error" role="alert">
                      <ShieldAlert size={16} />
                      <span>{aiError}</span>
                    </div>
                  )}
                  {!aiOutput && !aiError && (
                    <p className="lms-muted-text">
                      {isAr
                        ? 'اختر الأداة والدرس واضغط «توليد الآن». جميع الأسئلة المولّدة لا تُنشر للطلبة إلا بعد مراجعتك واعتمادك اليدوي.'
                        : 'Select a tool and generate. All drafts require explicit teacher approval before reaching students.'}
                    </p>
                  )}
                  {aiOutput && (
                    <div className="lms-ai-output">
                      <h4>{aiOutput.title}</h4>
                      {aiOutput.summary && <p>{aiOutput.summary}</p>}
                      {Array.isArray(aiOutput.items) &&
                        aiOutput.items.map((item, idx) => (
                          <article key={idx} className="lms-sub-card">
                            <strong>{item.prompt || item.activityText}</strong>
                            {Array.isArray(item.options) && item.options.length > 0 && (
                              <ul>
                                {item.options.map((o, oi) => (
                                  <li key={oi} className={oi === item.correctIndex ? 'correct-opt' : ''}>
                                    {o} {oi === item.correctIndex ? '✓' : ''}
                                  </li>
                                ))}
                              </ul>
                            )}
                            {item.explanation && <small>💡 {item.explanation}</small>}
                            {aiTask === 'questions' && item.prompt && (
                              <button
                                type="button"
                                className="lms-btn-soft"
                                onClick={() => {
                                  const opts = Array.isArray(item.options) ? item.options : [];
                                  const correct = opts[item.correctIndex ?? 0] || opts[0] || '';
                                  const next = addOrUpdateQuestionBankItem(store, {
                                    source: 'ai_approved',
                                    type: opts.length > 0 ? 'multiple_choice' : 'critical_thinking',
                                    lessonIndex: aiLessonIdx,
                                    difficulty: aiDok === 'DOK 1' ? 'easy' : aiDok === 'DOK 3' ? 'hard' : 'medium',
                                    dok: aiDok,
                                    prompt: item.prompt!,
                                    options: opts.length > 0 ? opts : undefined,
                                    correctAnswer: correct,
                                    correctIndex: opts.length > 0 ? (item.correctIndex ?? 0) : undefined,
                                    explanation: item.explanation || '',
                                    points: 2,
                                  });
                                  onStoreChange(next);
                                  notify(isAr ? 'تم اعتماد السؤال وحفظه في بنك الأسئلة.' : 'Approved & saved to Question Bank.');
                                }}
                              >
                                <CheckCircle2 size={14} /> {isAr ? 'اعتماد وإضافة لبنك الأسئلة' : 'Approve & Add to Bank'}
                              </button>
                            )}
                          </article>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
