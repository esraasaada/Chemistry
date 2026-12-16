import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Download,
  FileText,
  FileUp,
  FlaskConical,
  Flame,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MessageSquare,
  Menu,
  Paperclip,
  Play,
  Printer,
  RotateCcw,
  Send,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  Type as TypeIcon,
  UserCog,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Certificate } from './Certificate';
import { LAB_COVERS, getLabCoverUrl } from './labCovers';
import { getAllLocalizedLessonBooks, getLocalizedLessonBook, loadSavedLessonPages } from './lessonsData';
import { LmsCalendar } from './LmsCalendar';
import { STUDENT_HERO_IMAGE, getStudentAvatarSrc } from './lmsAssets';
import {
  CHEMISTRY_BADGES,
  computeLevelFromXp,
  getTodayIsoDate,
  reconcileGamification,
} from './lmsBadges';
import {
  classifyAchievementTier,
  exportTabularCsv,
  sanitizeExternalUrl,
  validateAndReadAttachment,
} from './lmsSecurity';
import {
  completeDifferentiatedActivity,
  computeStudentGradeSummary,
  importLmsSyncPackage,
  isAssignmentVisibleToStudent,
  isMessageVisibleToUser,
  logoutSession,
  markMessageRead,
  resolveQuizQuestions,
  resolveStudentAssignmentStatus,
  saveOrSubmitAssignmentWork,
  sendLmsMessage,
  submitLabReportToTeacher,
  submitQuizAttempt,
  writeLmsStore,
} from './lmsStore';
import type {
  Assignment,
  LmsStoreState,
  LmsUser,
  QuestionBankItem,
  TeacherQuiz,
  UploadedAttachment,
} from './lmsTypes';
import { QUIZ_QUESTIONS } from './quizData';
import { downloadStudentReportJson, type LabKey, type StudentProgressRecord } from './studentReport';
import type { Progress } from './tutorProgress';
import type { Lang } from './tutorScience';

export type StudentSectionId =
  | 'overview'
  | 'lessons'
  | 'assignments'
  | 'quizzes'
  | 'labs'
  | 'grades'
  | 'mistakes'
  | 'achievements'
  | 'certificate'
  | 'calendar'
  | 'messages';

interface SavedLabEntry {
  title: string;
  date: string;
  ph: number;
  added: number;
  classification: string;
}

interface Props {
  store: LmsStoreState;
  activeUser: LmsUser | null;
  studentName: string;
  onUpdateStudentName: (name: string) => void;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  currentRecord: StudentProgressRecord;
  done: number[];
  quizScore: number;
  quizAnswers: Record<number, number>;
  gamePoints: number;
  tutorProgress: Progress;
  savedLabs: Partial<Record<LabKey, SavedLabEntry>>;
  onStoreChange: (next: LmsStoreState) => void;
  onOpenAuthModal: (intent: 'student' | 'teacher' | 'edit-profile') => void;
  onOpenLesson: (lessonIndex: number, pageIndex?: number) => void;
  onOpenLab: (labIndex: number) => void;
  onOpenQuizSection: () => void;
  onOpenGames: () => void;
  onAskTutor: () => void;
}

const DAILY_CHALLENGES = [
  {
    id: 'ch-ph-neutral',
    promptAr: 'إذا كان الرقم الهيدروجيني لمحلول عند 25°م يساوي 7.0، فما تصنيفه؟',
    promptEn: 'If a solution has pH = 7.0 at 25°C, how is it classified?',
    optionsAr: ['متعادل', 'حمضي قوي', 'قاعدي قوي'],
    optionsEn: ['Neutral', 'Strong acid', 'Strong base'],
    correctIndex: 0,
  },
  {
    id: 'ch-phen-color',
    promptAr: 'ما لون كاشف الفينولفثالين في محلول قاعدي؟',
    promptEn: 'What color is phenolphthalein in a basic solution?',
    optionsAr: ['عديم اللون', 'وردي', 'أصفر'],
    optionsEn: ['Colorless', 'Pink', 'Yellow'],
    correctIndex: 1,
  },
  {
    id: 'ch-bronsted',
    promptAr: 'وفق برونستد–لوري، القاعدة هي المادة التي:',
    promptEn: 'According to Brønsted–Lowry, a base is a substance that:',
    optionsAr: ['تمنح بروتون H⁺', 'تستقبل بروتون H⁺', 'تطلق غاز CO₂'],
    optionsEn: ['Donates H⁺', 'Accepts H⁺', 'Releases CO₂'],
    correctIndex: 1,
  },
];

export function StudentLmsDashboard({
  store,
  activeUser,
  studentName,
  onUpdateStudentName,
  lang,
  onLangChange,
  currentRecord,
  done,
  quizScore,
  quizAnswers,
  gamePoints,
  tutorProgress,
  savedLabs,
  onStoreChange,
  onOpenAuthModal,
  onOpenLesson,
  onOpenLab,
  onOpenQuizSection,
  onOpenGames,
  onAskTutor,
}: Props) {
  const isAr = lang === 'ar';
  const localizedBooks = useMemo(() => getAllLocalizedLessonBooks(lang), [lang]);
  const [section, setSection] = useState<StudentSectionId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fontScale, setFontScale] = useState<'scale-100' | 'scale-115' | 'scale-125'>('scale-100');
  const [toast, setToast] = useState<string>('');
  const [celebrationTitle, setCelebrationTitle] = useState<string>('');
  const [showCloudGuide, setShowCloudGuide] = useState(false);

  // Assignment workspace state
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [answerFiles, setAnswerFiles] = useState<UploadedAttachment[]>([]);
  const [asgFilter, setAsgFilter] = useState<'all' | 'pending' | 'graded' | 'late'>('all');

  // Timed quiz runner state
  const [runningQuiz, setRunningQuiz] = useState<TeacherQuiz | null>(null);
  const [quizStartedAt, setQuizStartedAt] = useState<string>('');
  const [quizSecondsLeft, setQuizSecondsLeft] = useState<number>(0);
  const [runnerAnswers, setRunnerAnswers] = useState<Record<string, string>>({});
  const [runnerQuestions, setRunnerQuestions] = useState<QuestionBankItem[]>([]);
  const [lastAttemptBanner, setLastAttemptBanner] = useState<string>('');

  // Lab submission modal state
  const [labSubmitMode, setLabSubmitMode] = useState<LabKey | null>(null);
  const [labHypothesis, setLabHypothesis] = useState('');
  const [labNotes, setLabNotes] = useState('');
  const [labConclusion, setLabConclusion] = useState('');

  // Messaging state
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');

  // Daily challenge feedback
  const [challengePicked, setChallengePicked] = useState<Record<string, number>>({});

  const activeStudent = activeUser?.role === 'student' ? activeUser : null;
  const displayName = activeStudent?.fullName || (studentName.trim() || (isAr ? 'بطل الكيمياء' : 'Chemistry Explorer'));
  const studentClassroom = useMemo(
    () => store.classrooms.find(c => c.id === activeStudent?.classroomId) || null,
    [store.classrooms, activeStudent],
  );
  const pendingClassroom = useMemo(
    () => store.classrooms.find(c => c.id === activeStudent?.pendingClassroomId) || null,
    [store.classrooms, activeStudent],
  );

  // Reconcile gamification idempotently for signed-in student
  const gamification = useMemo(() => {
    if (!activeStudent) {
      return reconcileGamification({
        prev: {
          xp: 0,
          stars: 0,
          streakDays: 0,
          lastActiveDay: '',
          earnedBadgeIds: [],
          dailyChallengesDone: {},
          history: [],
          certificateIds: {},
        },
        lessonsDone: done,
        completedLabs: currentRecord.completedLabs,
        quizScore,
        gamePoints,
        assignmentsSubmitted: 0,
        labReportsSubmitted: 0,
        tutorAnswered: currentRecord.tutorAnswered,
      }).next;
    }
    return store.gamificationByStudent[activeStudent.id] || reconcileGamification({
      prev: {
        xp: 0,
        stars: 0,
        streakDays: 0,
        lastActiveDay: '',
        earnedBadgeIds: [],
        dailyChallengesDone: {},
        history: [],
        certificateIds: {},
      },
      lessonsDone: done,
      completedLabs: currentRecord.completedLabs,
      quizScore,
      gamePoints,
      assignmentsSubmitted: store.submissions.filter(s => s.studentId === activeStudent.id && s.status !== 'draft').length,
      labReportsSubmitted: store.labSubmissions.filter(l => l.studentId === activeStudent.id).length,
      tutorAnswered: currentRecord.tutorAnswered,
    }).next;
  }, [activeStudent, store, done, currentRecord, quizScore, gamePoints]);

  useEffect(() => {
    if (!activeStudent) return;
    const prev = store.gamificationByStudent[activeStudent.id];
    const assignmentsSubmitted = store.submissions.filter(
      s => s.studentId === activeStudent.id && s.status !== 'draft',
    ).length;
    const labReportsSubmitted = store.labSubmissions.filter(l => l.studentId === activeStudent.id).length;

    const basePrev = prev || {
      xp: 0,
      stars: 0,
      streakDays: 0,
      lastActiveDay: '',
      earnedBadgeIds: [],
      dailyChallengesDone: {},
      history: [],
      certificateIds: {},
    };

    const { next, newlyUnlockedBadges } = reconcileGamification({
      prev: basePrev,
      lessonsDone: done,
      completedLabs: currentRecord.completedLabs,
      quizScore,
      gamePoints,
      assignmentsSubmitted,
      labReportsSubmitted,
      tutorAnswered: currentRecord.tutorAnswered,
      hasActivityToday: Boolean(currentRecord.lastActivity),
    });

    // Ensure unique certificate code exists when eligible
    if (currentRecord.certificateEligible && !next.certificateIds['unit-acids-bases']) {
      next.certificateIds = {
        ...next.certificateIds,
        'unit-acids-bases': {
          certNumber: `CERT-ABW-${activeStudent.id.slice(-4).toUpperCase()}-${new Date().getFullYear()}`,
          issuedAt: new Date().toISOString(),
        },
      };
    }

    const changed =
      !prev ||
      prev.xp !== next.xp ||
      prev.stars !== next.stars ||
      prev.earnedBadgeIds.length !== next.earnedBadgeIds.length ||
      prev.streakDays !== next.streakDays ||
      Boolean(next.certificateIds['unit-acids-bases']) !== Boolean(prev.certificateIds['unit-acids-bases']);

    if (changed) {
      const updated = writeLmsStore({
        ...store,
        gamificationByStudent: { ...store.gamificationByStudent, [activeStudent.id]: next },
      });
      onStoreChange(updated);
      if (newlyUnlockedBadges.length > 0) {
        setCelebrationTitle(
          isAr
            ? `🎉 إنجاز رائع! حصلت على شارة «${newlyUnlockedBadges[0].titleAr}»`
            : `🎉 Unlocked Badge: ${newlyUnlockedBadges[0].titleEn}!`,
        );
      }
    }
  }, [activeStudent?.id, done.length, currentRecord.completedLabs.length, quizScore, gamePoints, currentRecord.certificateEligible]);

  // Quiz countdown timer
  useEffect(() => {
    if (!runningQuiz) return;
    if (quizSecondsLeft <= 0) {
      handleSubmitTimedQuiz(true);
      return;
    }
    const timer = window.setInterval(() => {
      setQuizSecondsLeft(s => s - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [runningQuiz, quizSecondsLeft]);

  function showToastMsg(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(''), 4000);
  }

  // Student visible assignments
  const studentAssignments = useMemo(() => {
    if (!activeStudent) return [];
    return store.assignments.filter(a => isAssignmentVisibleToStudent(a, activeStudent));
  }, [store.assignments, activeStudent]);

  const filteredAssignments = useMemo(() => {
    return studentAssignments.filter(asg => {
      const sub = store.submissions.find(s => s.assignmentId === asg.id && s.studentId === activeStudent?.id);
      const st = resolveStudentAssignmentStatus(asg, sub);
      if (asgFilter === 'pending') return st === 'new' || st === 'in_progress' || st === 'needs_revision';
      if (asgFilter === 'graded') return st === 'graded' || st === 'submitted';
      if (asgFilter === 'late') return st === 'late';
      return true;
    });
  }, [studentAssignments, store.submissions, activeStudent, asgFilter]);

  // Student visible quizzes
  const studentQuizzes = useMemo(() => {
    const now = Date.now();
    return store.quizzes.filter(q => {
      if (!q.published || q.archived) return false;
      if (q.startAt && new Date(q.startAt).getTime() > now) return false;
      if (!activeStudent) return !q.targetClassroomId && q.targetStudentIds.length === 0;
      if (q.targetStudentIds.length > 0) return q.targetStudentIds.includes(activeStudent.id);
      if (q.targetClassroomId) return activeStudent.classroomId === q.targetClassroomId;
      return true;
    });
  }, [store.quizzes, activeStudent]);

  // Student differentiated activities (DOK tag strictly hidden from student UI!)
  const myCustomActivities = useMemo(() => {
    if (!activeStudent) return [];
    return store.differentiatedActivities.filter(act =>
      act.targetStudentIds.includes(activeStudent.id),
    );
  }, [store.differentiatedActivities, activeStudent]);

  // Visible messages & unread count
  const visibleMessages = useMemo(() => {
    if (!activeStudent) {
      return store.messages.filter(m => m.recipientType === 'class' && !m.classroomId);
    }
    return store.messages.filter(m => isMessageVisibleToUser(m, activeStudent));
  }, [store.messages, activeStudent]);

  const unreadMessagesCount = useMemo(() => {
    if (!activeStudent) return 0;
    return visibleMessages.filter(m => m.senderId !== activeStudent.id && !m.readByIds.includes(activeStudent.id)).length;
  }, [visibleMessages, activeStudent]);

  // Visible calendar events
  const studentCalendarEvents = useMemo(() => {
    return store.calendarEvents.filter(
      ev => !ev.classroomId || (activeStudent && ev.classroomId === activeStudent.classroomId),
    );
  }, [store.calendarEvents, activeStudent]);

  const gradeSummary = useMemo(() => {
    if (!activeStudent) {
      return {
        assignmentsAvg: 0,
        quizzesAvg: quizScore,
        labsAvg: Math.round((currentRecord.completedLabs.length / 3) * 100),
        participation: 0,
        weightedTotal: Math.round(quizScore * 0.5 + (currentRecord.completedLabs.length / 3) * 50),
        gradedCount: 0,
      };
    }
    return computeStudentGradeSummary(store, activeStudent.id, quizScore, currentRecord.completedLabs.length);
  }, [store, activeStudent, quizScore, currentRecord.completedLabs.length]);

  const gradePublished = activeStudent
    ? store.gradebook.publishedStudentIds.includes(activeStudent.id)
    : false;
  const studentTier = classifyAchievementTier(
    gradeSummary.weightedTotal,
    store.gradebook.tierThresholds,
  );
  const tierLabels: Record<string, { ar: string; en: string }> = {
    Extending: { ar: 'متقدم ومبدع', en: 'Extending' },
    Proficient: { ar: 'متقن', en: 'Proficient' },
    Developing: { ar: 'قيد التطور', en: 'Developing' },
    Emerging: { ar: 'مبتدئ يحتاج دعماً', en: 'Emerging' },
  };

  // Mistakes / weak areas log
  const mistakeRecords = useMemo(() => {
    const items: { id: string; source: string; prompt: string; given: string; correct: string; explain: string; lessonIdx: number }[] = [];

    // 1. Platform quiz wrong answers
    Object.entries(quizAnswers).forEach(([idxStr, chosen]) => {
      const idx = Number(idxStr);
      const q = QUIZ_QUESTIONS[idx];
      if (q && chosen !== q.correctIndex) {
        items.push({
          id: `plat-${q.id}`,
          source: isAr ? 'الاختبار التفاعلي' : 'Platform Quiz',
          prompt: isAr ? q.promptAr : q.promptEn,
          given: (isAr ? q.optionsAr : q.optionsEn)[chosen] || '—',
          correct: (isAr ? q.optionsAr : q.optionsEn)[q.correctIndex],
          explain: isAr ? q.explainAr : q.explainEn,
          lessonIdx: idx % 8,
        });
      }
    });

    // 2. Teacher LMS quiz wrong answers
    if (activeStudent) {
      const myAttempts = store.quizAttempts.filter(a => a.studentId === activeStudent.id && a.status === 'finalized');
      for (const att of myAttempts) {
        const quiz = store.quizzes.find(q => q.id === att.quizId);
        if (!quiz || !quiz.showCorrectAnswers) continue;
        const questions = resolveQuizQuestions(store, quiz);
        for (const q of questions) {
          const given = (att.answers[q.id] || '').trim();
          if (q.correctAnswer && given.toLowerCase() !== q.correctAnswer.trim().toLowerCase()) {
            items.push({
              id: `att-${att.id}-${q.id}`,
              source: quiz.title,
              prompt: q.prompt,
              given: given || (isAr ? 'لم تتم الإجابة' : 'No answer'),
              correct: q.correctAnswer,
              explain: q.explanation,
              lessonIdx: q.lessonIndex,
            });
          }
        }
      }
    }
    return items;
  }, [quizAnswers, activeStudent, store, isAr]);

  const levelInfo = computeLevelFromXp(gamification.xp);
  const savedLessonPages = useMemo(() => loadSavedLessonPages(), [done, section]);

  const chartPerformanceData = useMemo(
    () => [
      {
        name: isAr ? 'الدروس' : 'Lessons',
        pct: Math.round((done.length / 8) * 100),
      },
      {
        name: isAr ? 'المختبر' : 'Labs',
        pct: gradeSummary.labsAvg,
      },
      {
        name: isAr ? 'الاختبارات' : 'Quizzes',
        pct: gradeSummary.quizzesAvg,
      },
      {
        name: isAr ? 'الواجبات' : 'Assignments',
        pct: gradeSummary.assignmentsAvg,
      },
    ],
    [done.length, gradeSummary, isAr],
  );

  // Handlers
  function openAssignmentWorkspace(asg: Assignment) {
    const existing = store.submissions.find(
      s => s.assignmentId === asg.id && s.studentId === activeStudent?.id,
    );
    setSelectedAssignmentId(asg.id);
    setAnswerText(existing?.answerText || '');
    setAnswerFiles(existing?.attachments || []);
  }

  async function handleStudentAttachment(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;
    for (const file of Array.from(files)) {
      const res = await validateAndReadAttachment(file, lang);
      if (!res.ok) {
        showToastMsg(res.error);
      } else {
        setAnswerFiles(prev => [...prev, res.attachment]);
      }
    }
    e.target.value = '';
  }

  function handleSaveAssignment(submit: boolean) {
    if (!selectedAssignmentId) return;
    if (!activeStudent) {
      onOpenAuthModal('student');
      return;
    }
    try {
      const next = saveOrSubmitAssignmentWork(store, {
        assignmentId: selectedAssignmentId,
        answerText,
        attachments: answerFiles,
        submit,
      });
      onStoreChange(next);
      showToastMsg(
        submit
          ? isAr
            ? 'تم تسليم الواجب للمعلم عمر فرج الله بنجاح!'
            : 'Assignment submitted successfully!'
          : isAr
            ? 'تم حفظ المسودة.'
            : 'Draft saved.',
      );
      if (submit) {
        setCelebrationTitle(isAr ? '🎉 أحسنت! تم تسليم واجبك بنجاح (+40 XP)' : '🎉 Assignment Submitted (+40 XP)');
      }
    } catch (err) {
      showToastMsg(err instanceof Error ? err.message : isAr ? 'تعذر الحفظ' : 'Could not save');
    }
  }

  function startTimedQuiz(quiz: TeacherQuiz) {
    if (!activeStudent) {
      onOpenAuthModal('student');
      return;
    }
    const questions = resolveQuizQuestions(store, quiz);
    const ordered = quiz.shuffleQuestions
      ? [...questions].sort(() => Math.random() - 0.5)
      : questions;
    setRunnerQuestions(ordered);
    setRunnerAnswers({});
    setRunningQuiz(quiz);
    setQuizStartedAt(new Date().toISOString());
    setQuizSecondsLeft(Math.max(1, quiz.durationMinutes) * 60);
    setLastAttemptBanner('');
  }

  function handleSubmitTimedQuiz(autoExpired = false) {
    if (!runningQuiz) return;
    try {
      const { store: next, attempt } = submitQuizAttempt(store, {
        quizId: runningQuiz.id,
        answers: runnerAnswers,
        startedAt: quizStartedAt,
      });
      onStoreChange(next);
      const summary = attempt.needsManualReview
        ? isAr
          ? `تم استلام محاولتك${autoExpired ? ' تلقائياً عند انتهاء الوقت' : ''}. الدرجة التلقائية المبدئية: ${attempt.autoScore}/${attempt.maxScore} (الأسئلة المقالية بانتظار تصحيح المعلم).`
          : `Submitted! Auto score: ${attempt.autoScore}/${attempt.maxScore} (essay questions awaiting teacher review).`
        : isAr
          ? `تم إنهاء الاختبار! نتيجتك: ${attempt.finalScore} / ${attempt.maxScore} (${attempt.percentage}%).`
          : `Completed! Score: ${attempt.finalScore}/${attempt.maxScore} (${attempt.percentage}%).`;
      setLastAttemptBanner(summary);
      setRunningQuiz(null);
      if (!attempt.needsManualReview && attempt.percentage >= 85) {
        setCelebrationTitle(isAr ? '🌟 أداء متميز في الاختبار!' : '🌟 Excellent Quiz Score!');
      }
    } catch (err) {
      showToastMsg(err instanceof Error ? err.message : isAr ? 'تعذر إرسال الاختبار' : 'Could not submit quiz');
      setRunningQuiz(null);
    }
  }

  function handleSubmitLabReport(e: React.FormEvent) {
    e.preventDefault();
    if (!labSubmitMode) return;
    if (!activeStudent) {
      onOpenAuthModal('student');
      return;
    }
    const entry = savedLabs[labSubmitMode];
    if (!entry) {
      showToastMsg(isAr ? 'احفظ التجربة أولاً داخل المختبر الافتراضي.' : 'Save the lab experiment first.');
      return;
    }
    const next = submitLabReportToTeacher(store, {
      mode: labSubmitMode,
      ph: entry.ph,
      addedMl: entry.added,
      classification: entry.classification,
      hypothesis: labHypothesis,
      notes: labNotes,
      conclusion: labConclusion,
      samplesCount: 1,
    });
    onStoreChange(next);
    setLabSubmitMode(null);
    setLabHypothesis('');
    setLabNotes('');
    setLabConclusion('');
    setCelebrationTitle(isAr ? '🧪 تم إرسال تقريرك المخبري للمعلم عمر فرج الله!' : '🧪 Lab Report Sent to Teacher!');
  }

  function handleSendPrivateMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!activeStudent) {
      onOpenAuthModal('student');
      return;
    }
    if (!msgSubject.trim() || !msgBody.trim()) return;
    const next = sendLmsMessage(store, {
      recipientType: 'teacher',
      recipientStudentIds: [],
      classroomId: activeStudent.classroomId || null,
      subject: msgSubject,
      body: msgBody,
      kind: 'message',
      allowReply: true,
    });
    onStoreChange(next);
    setMsgSubject('');
    setMsgBody('');
    showToastMsg(isAr ? 'تم إرسال رسالتك إلى المعلم عمر فرج الله.' : 'Message sent to teacher.');
  }

  async function handleImportSyncFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importLmsSyncPackage(store, text);
      if (!res.ok) {
        showToastMsg(res.error);
      } else {
        onStoreChange(res.store);
        showToastMsg(res.summary);
      }
    } catch {
      showToastMsg(isAr ? 'تعذر قراءة ملف المزامنة.' : 'Could not parse sync package.');
    }
    e.target.value = '';
  }

  function handleAnswerDailyChallenge(challengeId: string, optionIdx: number, correctIdx: number) {
    setChallengePicked(prev => ({ ...prev, [challengeId]: optionIdx }));
    if (optionIdx === correctIdx && activeStudent) {
      const key = `${getTodayIsoDate()}::${challengeId}`;
      const currGam = store.gamificationByStudent[activeStudent.id] || gamification;
      if (!currGam.dailyChallengesDone[key]) {
        const updatedGam = {
          ...currGam,
          xp: currGam.xp + 30,
          dailyChallengesDone: { ...currGam.dailyChallengesDone, [key]: true },
          history: [
            {
              id: `dc-${key}`,
              title: isAr ? 'إكمال تحدي اليوم الكيميائي (+30 XP)' : 'Completed Daily Chemistry Challenge (+30 XP)',
              xp: 30,
              date: new Date().toISOString(),
            },
            ...currGam.history,
          ].slice(0, 40),
        };
        const next = writeLmsStore({
          ...store,
          gamificationByStudent: { ...store.gamificationByStudent, [activeStudent.id]: updatedGam },
        });
        onStoreChange(next);
        setCelebrationTitle(isAr ? '⚡ إجابة صحيحة! كسبت +30 نقطة خبرة' : '⚡ Correct! +30 XP earned');
      }
    }
  }

  const navItems: { id: StudentSectionId; labelAr: string; labelEn: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', labelAr: 'الرئيسية للوحة', labelEn: 'Overview', icon: <LayoutDashboard size={18} /> },
    { id: 'lessons', labelAr: 'دروسي وخطتي', labelEn: 'My Lessons', icon: <BookOpen size={18} /> },
    {
      id: 'assignments',
      labelAr: 'واجباتي ومهامي',
      labelEn: 'Assignments',
      icon: <ClipboardCheck size={18} />,
      badge: studentAssignments.filter(a => {
        const sub = store.submissions.find(s => s.assignmentId === a.id && s.studentId === activeStudent?.id);
        const st = resolveStudentAssignmentStatus(a, sub);
        return st === 'new' || st === 'needs_revision' || st === 'late';
      }).length,
    },
    { id: 'quizzes', labelAr: 'الاختبارات', labelEn: 'Quizzes', icon: <CheckCircle2 size={18} /> },
    { id: 'labs', labelAr: 'المختبر وتقاريري', labelEn: 'Virtual Labs', icon: <FlaskConical size={18} /> },
    { id: 'grades', labelAr: 'درجاتي وتقاريري', labelEn: 'Grades & Analytics', icon: <TrendingUp size={18} /> },
    { id: 'mistakes', labelAr: 'سجل المراجعة', labelEn: 'Review Log', icon: <RotateCcw size={18} />, badge: mistakeRecords.length },
    { id: 'achievements', labelAr: 'الشارات والمكافآت', labelEn: 'Badges & XP', icon: <Trophy size={18} /> },
    { id: 'certificate', labelAr: 'شهادتي المعتمدة', labelEn: 'Certificate', icon: <Award size={18} /> },
    { id: 'calendar', labelAr: 'التقويم الدراسي', labelEn: 'Calendar', icon: <CalendarIcon size={18} /> },
    { id: 'messages', labelAr: 'الرسائل والإشعارات', labelEn: 'Messages', icon: <Bell size={18} />, badge: unreadMessagesCount },
  ];

  const selectedAssignment = selectedAssignmentId
    ? studentAssignments.find(a => a.id === selectedAssignmentId) || null
    : null;
  const selectedSubmission = selectedAssignment
    ? store.submissions.find(s => s.assignmentId === selectedAssignment.id && s.studentId === activeStudent?.id)
    : undefined;

  return (
    <section
      className={`lms-student-shell ${fontScale}`}
      dir={isAr ? 'rtl' : 'ltr'}
      aria-label={isAr ? 'لوحة الطالب التفاعلية' : 'Student LMS Dashboard'}
    >
      {/* Accessibility & Account Top Strip */}
      <div className="lms-student-topbar">
        <div className="lms-topbar-left">
          <button
            type="button"
            className="lms-mobile-menu-btn"
            onClick={() => setMobileMenuOpen(v => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={isAr ? 'قائمة لوحة الطالب' : 'Toggle student menu'}
          >
            <Menu size={18} />
            <span>{isAr ? 'الأقسام' : 'Menu'}</span>
          </button>

          <div className="lms-student-identity-chip">
            <img
              src={getStudentAvatarSrc(activeStudent?.avatarId)}
              alt={displayName}
              className="lms-avatar-sm"
            />
            <div>
              <strong>{displayName}</strong>
              <small>
                {activeStudent
                  ? studentClassroom
                    ? `${studentClassroom.name} · ${activeStudent.grade || ''}`
                    : pendingClassroom
                      ? isAr
                        ? `بانتظار موافقة الانضمام: ${pendingClassroom.name}`
                        : `Pending: ${pendingClassroom.name}`
                      : activeStudent.grade || (isAr ? 'طالب مسجّل' : 'Registered Student')
                  : isAr
                    ? 'وضع الزائر المحلي (سجّل لتفعيل كل مزايا الواجبات والاختبارات)'
                    : 'Local Guest Mode'}
              </small>
            </div>
          </div>
        </div>

        <div className="lms-topbar-actions">
          <div className="lms-font-controls" role="group" aria-label={isAr ? 'حجم الخط' : 'Font size'}>
            <TypeIcon size={14} />
            <button type="button" className={fontScale === 'scale-100' ? 'active' : ''} onClick={() => setFontScale('scale-100')}>A</button>
            <button type="button" className={fontScale === 'scale-115' ? 'active' : ''} onClick={() => setFontScale('scale-115')}>A+</button>
            <button type="button" className={fontScale === 'scale-125' ? 'active' : ''} onClick={() => setFontScale('scale-125')}>A++</button>
          </div>

          <div className="lms-segmented">
            <button type="button" className={isAr ? 'active' : ''} onClick={() => onLangChange('ar')}>عربي</button>
            <button type="button" className={!isAr ? 'active' : ''} onClick={() => onLangChange('en')}>EN</button>
          </div>

          {activeStudent ? (
            <>
              <button type="button" className="lms-btn-soft" onClick={() => onOpenAuthModal('edit-profile')}>
                <UserCog size={15} />
                <span>{isAr ? 'حسابي' : 'Profile'}</span>
              </button>
              <button
                type="button"
                className="lms-btn-ghost"
                onClick={() => onStoreChange(logoutSession(store))}
              >
                <LogOut size={15} />
                <span>{isAr ? 'خروج' : 'Sign Out'}</span>
              </button>
            </>
          ) : (
            <button type="button" className="lms-btn-primary" onClick={() => onOpenAuthModal('student')}>
              <LogIn size={15} />
              <span>{isAr ? 'دخول / تسجيل طالب' : 'Sign In / Register'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Celebration Popup Banner */}
      {celebrationTitle && (
        <div className="lms-celebration-banner" role="status">
          <div className="lms-confetti-burst" aria-hidden="true">✨🧪🌟🏆</div>
          <strong>{celebrationTitle}</strong>
          <button type="button" onClick={() => setCelebrationTitle('')} aria-label="close">
            <X size={16} />
          </button>
        </div>
      )}

      {toast && (
        <div className="lms-toast-banner" role="status">
          <Sparkles size={16} />
          <span>{toast}</span>
        </div>
      )}

      <div className="lms-student-layout">
        {/* Student Cartoon Sidebar */}
        <aside className={`lms-student-sidebar ${mobileMenuOpen ? 'open' : ''}`} aria-label={isAr ? 'التنقل داخل لوحة الطالب' : 'Student navigation'}>
          <div className="lms-sidebar-level-card">
            <div className="lms-level-row">
              <span><Flame size={15} /> {isAr ? `المستوى ${levelInfo.level}` : `Lvl ${levelInfo.level}`}</span>
              <strong>{gamification.xp} XP</strong>
            </div>
            <p>{isAr ? levelInfo.titleAr : levelInfo.titleEn}</p>
            <div className="lms-xp-bar" aria-hidden="true">
              <i style={{ width: `${levelInfo.progressPercent}%` }} />
            </div>
            <div className="lms-streak-mini">
              <span>⭐ {gamification.stars}</span>
              <span>🔥 {gamification.streakDays} {isAr ? 'يوم' : 'd'}</span>
              <span>🏅 {gamification.earnedBadgeIds.length}/9</span>
            </div>
          </div>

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
                <span className="lms-nav-text">{isAr ? item.labelAr : item.labelEn}</span>
                {item.badge && item.badge > 0 ? <span className="lms-nav-badge">{item.badge}</span> : null}
              </button>
            ))}
          </nav>

          <div className="lms-sidebar-credit">
            <small>{isAr ? 'إعداد المعلم: عمر فرج الله' : 'By Teacher Omar Farajallah'}</small>
            <button type="button" className="lms-link-btn" onClick={() => setShowCloudGuide(v => !v)}>
              {isAr ? 'حالة المزامنة المحلية ⓘ' : 'Local Sync Status ⓘ'}
            </button>
          </div>
        </aside>

        {/* Main Student Workspace */}
        <div className="lms-student-main">
          {showCloudGuide && (
            <div className="lms-sync-info-card">
              <div className="lms-sync-head">
                <strong>{isAr ? 'الوضع التجريبي المحلي (Local Browser Sync)' : 'Local Browser Sync Mode'}</strong>
                <button type="button" onClick={() => setShowCloudGuide(false)}><X size={16} /></button>
              </div>
              <p>
                {isAr
                  ? 'يُحفظ تقدمك بأمان في هذا المتصفح ويتزامن لحظياً بين تبويبات المتصفح نفسه. لاستيراد واجبات واختبارات المعلم من جهاز آخر، حمّل ملف حزمة المزامنة (JSON) من المعلم واستورده هنا.'
                  : 'Your progress is saved locally and synced across tabs on this browser. To sync assignments and quizzes from another device, import the teacher sync JSON package here.'}
              </p>
              <div className="lms-sync-actions">
                <label className="lms-btn-soft">
                  <FileUp size={15} />
                  <span>{isAr ? 'استيراد حزمة المعلم (JSON)' : 'Import Teacher Sync JSON'}</span>
                  <input type="file" accept=".json,application/json" hidden onChange={handleImportSyncFile} />
                </label>
                <button type="button" className="lms-btn-soft" onClick={() => downloadStudentReportJson(currentRecord)}>
                  <Download size={15} />
                  <span>{isAr ? 'تصدير تقريري للمعلم (JSON)' : 'Export My Report (JSON)'}</span>
                </button>
              </div>
            </div>
          )}

          {/* SECTION 1: OVERVIEW */}
          {section === 'overview' && (
            <div className="lms-section-stack">
              <div className="lms-student-hero">
                <div className="lms-hero-copy">
                  <span className="lms-hero-eyebrow">
                    <Sparkles size={14} /> {isAr ? 'ملف التعلّم الشخصي · إعداد المعلم: عمر فرج الله' : 'Personal Learning Hub · By Teacher Omar Farajallah'}
                  </span>
                  <h1>{isAr ? `أهلاً بك يا ${displayName}!` : `Welcome, ${displayName}!`}</h1>
                  <p>
                    {isAr
                      ? 'رحلتك التفاعلية في عالم الحموض والقواعد مستمرة — تابع دروسك المصوّرة، أنجز واجباتك، واجمع الشارات التسع!'
                      : 'Your interactive journey in Acids & Bases continues — complete lessons, submit assignments, and unlock all 9 badges!'}
                  </p>
                  <div className="lms-hero-btns">
                    <button type="button" className="lms-btn-primary" onClick={() => setSection('lessons')}>
                      <BookOpen size={16} />
                      {isAr ? 'متابعة الدروس الثمانية' : 'Continue 8 Lessons'}
                    </button>
                    <button type="button" className="lms-btn-cartoon-alt" onClick={() => onOpenLab(3)}>
                      <FlaskConical size={16} />
                      {isAr ? 'افتح المختبر الافتراضي' : 'Open Virtual Lab'}
                    </button>
                    <button type="button" className="lms-btn-soft" onClick={onAskTutor}>
                      <HelpCircle size={16} />
                      {isAr ? 'اسأل المساعد الذكي' : 'Ask Chemistry Tutor'}
                    </button>
                  </div>
                </div>
                <div className="lms-hero-art">
                  <img src={STUDENT_HERO_IMAGE} alt={isAr ? 'مختبر عالم الحموض والقواعد الكرتوني' : 'Cartoon chemistry lab'} />
                </div>
              </div>

              {!activeStudent && (
                <div className="lms-guest-callout">
                  <div>
                    <strong>{isAr ? 'اربط تقدمك بحساب طالب دائم!' : 'Save your work to a permanent Student Account!'}</strong>
                    <p>
                      {isAr
                        ? 'ما زالت بياناتك محفوظة كزائر على هذا الجهاز. أنشئ حسابك أو سجّل دخولك للوصول إلى الواجبات، الاختبارات الموقوتة، والرسائل مع المعلم عمر فرج الله.'
                        : 'Create or sign into a student account to unlock teacher assignments, timed quizzes, and direct teacher messages.'}
                    </p>
                  </div>
                  <div className="lms-guest-name-inline">
                    <input
                      type="text"
                      value={studentName}
                      onChange={e => onUpdateStudentName(e.target.value)}
                      placeholder={isAr ? 'اكتب اسمك الظاهر على الشهادة...' : 'Display name...'}
                    />
                    <button type="button" className="lms-btn-primary" onClick={() => onOpenAuthModal('student')}>
                      <LogIn size={16} />
                      {isAr ? 'إنشاء حساب / دخول' : 'Register / Sign In'}
                    </button>
                  </div>
                </div>
              )}

              <div className="lms-student-kpi-grid">
                <article className="lms-kid-kpi kpi-teal">
                  <div className="kpi-ico"><BookOpen size={22} /></div>
                  <div>
                    <strong>{currentRecord.completionPercent}%</strong>
                    <span>{isAr ? 'التقدم الكلي بالوحدة' : 'Overall Unit Progress'}</span>
                    <small>{done.length}/8 {isAr ? 'دروس مكتملة' : 'lessons done'}</small>
                  </div>
                </article>
                <article className="lms-kid-kpi kpi-sky">
                  <div className="kpi-ico"><FlaskConical size={22} /></div>
                  <div>
                    <strong>{currentRecord.completedLabs.length}/3</strong>
                    <span>{isAr ? 'التجارب المخبرية' : 'Virtual Labs Saved'}</span>
                    <small>{isAr ? 'قياس pH · التعادل · المعايرة' : 'pH · Neutral · Titration'}</small>
                  </div>
                </article>
                <article className="lms-kid-kpi kpi-purple">
                  <div className="kpi-ico"><CheckCircle2 size={22} /></div>
                  <div>
                    <strong>{gradeSummary.quizzesAvg}%</strong>
                    <span>{isAr ? 'معدل الاختبارات' : 'Quiz Score Avg'}</span>
                    <small>{isAr ? 'نقاط الألعاب:' : 'Game pts:'} {gamePoints}</small>
                  </div>
                </article>
                <article className="lms-kid-kpi kpi-amber">
                  <div className="kpi-ico"><Trophy size={22} /></div>
                  <div>
                    <strong>{gamification.earnedBadgeIds.length}/9</strong>
                    <span>{isAr ? 'الشارات المكتسبة' : 'Chemistry Badges'}</span>
                    <small>{gamification.xp} XP · ⭐ {gamification.stars}</small>
                  </div>
                </article>
              </div>

              <div className="lms-two-col-panels">
                <div className="lms-panel-card">
                  <div className="lms-panel-head">
                    <h3><Compass size={18} /> {isAr ? 'خطواتك القادمة الموصى بها' : 'Recommended Next Steps'}</h3>
                  </div>
                  <div className="lms-next-steps-list">
                    <button type="button" className="lms-next-step-btn" onClick={() => {
                      const nextIdx = localizedBooks.findIndex(b => !done.includes(b.index));
                      onOpenLesson(nextIdx >= 0 ? nextIdx : 0, savedLessonPages[nextIdx >= 0 ? nextIdx : 0] ?? 0);
                    }}>
                      <Play size={16} />
                      <span>
                        {done.length < 8
                          ? (() => {
                              const nextBook = localizedBooks.find(b => !done.includes(b.index));
                              return isAr
                                ? `متابعة الدرس: ${nextBook?.title || ''}`
                                : `Continue Next Lesson: ${nextBook?.title || ''}`;
                            })()
                          : isAr
                            ? 'مراجعة الدروس الثمانية المكتملة'
                            : 'Review All 8 Lessons'}
                      </span>
                    </button>
                    <button type="button" className="lms-next-step-btn" onClick={() => setSection('assignments')}>
                      <ClipboardCheck size={16} />
                      <span>
                        {isAr ? `الواجبات المخصصة (${studentAssignments.length})` : `View Assignments (${studentAssignments.length})`}
                      </span>
                    </button>
                    <button type="button" className="lms-next-step-btn" onClick={onOpenGames}>
                      <Sparkles size={16} />
                      <span>{isAr ? 'اجمع نقاطاً في الألعاب الكيميائية' : 'Play Chemistry Games'}</span>
                    </button>
                    <button type="button" className="lms-next-step-btn" onClick={() => downloadStudentReportJson(currentRecord)}>
                      <Download size={16} />
                      <span>{isAr ? 'تصدير ملف تقرير التقدم (JSON) للمعلم' : 'Export Progress JSON'}</span>
                    </button>
                  </div>
                </div>

                <div className="lms-panel-card">
                  <div className="lms-panel-head">
                    <h3><TrendingUp size={18} /> {isAr ? 'مؤشر أدائك التفاعلي' : 'Performance Breakdown'}</h3>
                  </div>
                  <div style={{ width: '100%', height: 210 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartPerformanceData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis dataKey="name" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Bar dataKey="pct" fill="#0d9488" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: LESSONS & CUSTOM ACTIVITIES */}
          {section === 'lessons' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'دروسي الثمانية وخطتي التعليمية' : 'My 8 Lessons & Learning Plan'}</h2>
                  <p>{isAr ? 'افتح أي درس للمتابعة من آخر صفحة وصلت إليها.' : 'Resume any lesson from your last saved page.'}</p>
                </div>
              </div>

              {myCustomActivities.length > 0 && (
                <div className="lms-panel-card lms-custom-activities-card">
                  <h3><Sparkles size={18} /> {isAr ? 'الأنشطة المخصصة لك من المعلم عمر فرج الله' : 'Personalized Activities For You'}</h3>
                  <div className="lms-activities-grid">
                    {myCustomActivities.map(act => {
                      const completed = activeStudent ? act.completedByIds.includes(activeStudent.id) : false;
                      return (
                        <article key={act.id} className={`lms-activity-item ${completed ? 'done' : ''}`}>
                          <div className="lms-act-top">
                            <span className="lms-lesson-chip">
                              {getLocalizedLessonBook(act.lessonIndex, lang)?.title || `#${act.lessonIndex + 1}`}
                            </span>
                            {completed && <span className="lms-status-pill green">{isAr ? 'مكتمل ✓' : 'Done ✓'}</span>}
                          </div>
                          <h4>{act.title}</h4>
                          <p>{act.description}</p>
                          {!completed && activeStudent && (
                            <button
                              type="button"
                              className="lms-btn-primary"
                              onClick={() => {
                                const next = completeDifferentiatedActivity(store, act.id);
                                onStoreChange(next);
                                setCelebrationTitle(isAr ? '✨ أحسنت! أتممت النشاط المخصص' : '✨ Activity Completed!');
                              }}
                            >
                              {isAr ? 'تحديد كمكتمل ✓' : 'Mark Complete ✓'}
                            </button>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="lms-lessons-cards-grid">
                {localizedBooks.map(book => {
                  const isDone = done.includes(book.index);
                  const savedPage = savedLessonPages[book.index] ?? 0;
                  const pct = isDone ? 100 : Math.round(((savedPage + 1) / Math.max(1, book.pages.length)) * 100);
                  return (
                    <article key={book.slug} className={`lms-lesson-card ${isDone ? 'completed' : ''}`}>
                      <div className="lms-lesson-card-top">
                        <span className="lms-chapter-badge">{book.chapterCode}</span>
                        <span className={`lms-status-pill ${isDone ? 'green' : savedPage > 0 ? 'amber' : 'neutral'}`}>
                          {isDone ? (isAr ? 'مكتمل ✓' : 'Done ✓') : savedPage > 0 ? (isAr ? `صفحة ${savedPage + 1}` : `Page ${savedPage + 1}`) : isAr ? 'جديد' : 'New'}
                        </span>
                      </div>
                      <h4>{book.title}</h4>
                      <p>{book.learningGoal}</p>
                      <div className="lms-xp-bar" aria-hidden="true">
                        <i style={{ width: `${pct}%` }} />
                      </div>
                      <button
                        type="button"
                        className="lms-btn-primary"
                        onClick={() => onOpenLesson(book.index, savedPage)}
                      >
                        <BookOpen size={15} />
                        {isDone ? (isAr ? 'مراجعة الدرس' : 'Review') : savedPage > 0 ? (isAr ? 'متابعة من حيث توقفت' : 'Resume') : isAr ? 'ابدأ الدرس' : 'Start Lesson'}
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 3: ASSIGNMENTS */}
          {section === 'assignments' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'واجباتي ومهامي' : 'My Assignments'}</h2>
                  <p>{isAr ? 'سلّم حلولك النصية أو أرفق صوراً أو ملفات PDF/Word وتابع تصحيح المعلم.' : 'Submit answers or attachments and view teacher feedback.'}</p>
                </div>
                <div className="lms-segmented">
                  {[
                    { id: 'all', ar: 'الكل', en: 'All' },
                    { id: 'pending', ar: 'مطلوب تسليمها', en: 'Pending' },
                    { id: 'graded', ar: 'مُسلّمة / مُقيّمة', en: 'Submitted' },
                    { id: 'late', ar: 'متأخرة', en: 'Late' },
                  ].map(f => (
                    <button
                      key={f.id}
                      type="button"
                      className={asgFilter === f.id ? 'active' : ''}
                      onClick={() => setAsgFilter(f.id as typeof asgFilter)}
                    >
                      {isAr ? f.ar : f.en}
                    </button>
                  ))}
                </div>
              </div>

              {!activeStudent ? (
                <div className="lms-empty-state">
                  <ClipboardCheck size={34} />
                  <h4>{isAr ? 'سجّل دخولك كطالب لعرض وتسليم الواجبات' : 'Sign in as a student to view and submit assignments'}</h4>
                  <button type="button" className="lms-btn-primary" onClick={() => onOpenAuthModal('student')}>
                    {isAr ? 'دخول / تسجيل الطالب' : 'Student Sign In'}
                  </button>
                </div>
              ) : filteredAssignments.length === 0 ? (
                <div className="lms-empty-state">
                  <ClipboardCheck size={34} />
                  <h4>{isAr ? 'لا توجد واجبات مطابقة حالياً.' : 'No assignments match this filter.'}</h4>
                  <p>{isAr ? 'سيظهر هنا أي واجب يرسله المعلم عمر فرج الله أو عند استيراد حزمة المزامنة.' : 'Assignments from your teacher will appear here.'}</p>
                </div>
              ) : (
                <div className="lms-assignments-split">
                  <div className="lms-asg-list">
                    {filteredAssignments.map(asg => {
                      const sub = store.submissions.find(s => s.assignmentId === asg.id && s.studentId === activeStudent.id);
                      const status = resolveStudentAssignmentStatus(asg, sub);
                      const statusLabel: Record<string, { ar: string; en: string; cls: string }> = {
                        new: { ar: 'جديد', en: 'New', cls: 'sky' },
                        in_progress: { ar: 'مسودة قيد الحل', en: 'In Progress', cls: 'amber' },
                        submitted: { ar: 'تم التسليم', en: 'Submitted', cls: 'teal' },
                        late: { ar: 'متأخر', en: 'Late', cls: 'crimson' },
                        graded: { ar: `مُقيّم (${sub?.score ?? 0}/${asg.maxScore})`, en: `Graded (${sub?.score ?? 0}/${asg.maxScore})`, cls: 'green' },
                        needs_revision: { ar: 'أُعيد للتعديل', en: 'Needs Revision', cls: 'amber' },
                      };
                      const meta = statusLabel[status];
                      return (
                        <article
                          key={asg.id}
                          className={`lms-asg-card ${selectedAssignmentId === asg.id ? 'selected' : ''}`}
                          onClick={() => openAssignmentWorkspace(asg)}
                        >
                          <div className="lms-asg-card-head">
                            <strong>{asg.title}</strong>
                            <span className={`lms-status-pill ${meta.cls}`}>{isAr ? meta.ar : meta.en}</span>
                          </div>
                          <small>
                            {getLocalizedLessonBook(asg.lessonIndex, lang)?.title || ''} ·{' '}
                            {asg.dueDate ? `${isAr ? 'التسليم:' : 'Due:'} ${asg.dueDate.slice(0, 10)}` : isAr ? 'موعد مفتوح' : 'Open due date'}
                          </small>
                          <p>{asg.instructions.slice(0, 110)}</p>
                        </article>
                      );
                    })}
                  </div>

                  <div className="lms-panel-card lms-asg-workspace">
                    {!selectedAssignment ? (
                      <div className="lms-empty-inline">
                        <p>{isAr ? 'اختر واجباً من القائمة لعرض تعليماته ورفع إجابتك.' : 'Select an assignment to open instructions and submit your work.'}</p>
                      </div>
                    ) : (
                      <>
                        <div className="lms-asg-ws-head">
                          <div>
                            <span className="lms-lesson-chip">{getLocalizedLessonBook(selectedAssignment.lessonIndex, lang)?.title}</span>
                            <h3>{selectedAssignment.title}</h3>
                          </div>
                          <strong>{selectedAssignment.maxScore} {isAr ? 'درجة' : 'pts'}</strong>
                        </div>
                        <p className="lms-asg-instructions">{selectedAssignment.instructions}</p>

                        {selectedAssignment.links.length > 0 && (
                          <div className="lms-links-row">
                            {selectedAssignment.links.map((lk, idx) => {
                              const safe = sanitizeExternalUrl(lk.url);
                              if (!safe) return null;
                              return (
                                <a key={idx} href={safe} target="_blank" rel="noopener noreferrer" className="lms-link-pill">
                                  🔗 {lk.label || safe}
                                </a>
                              );
                            })}
                          </div>
                        )}

                        {selectedSubmission?.teacherFeedback && (
                          <div className="lms-feedback-box">
                            <strong>{isAr ? 'ملاحظات المعلم عمر فرج الله:' : 'Teacher Feedback:'}</strong>
                            <p>{selectedSubmission.teacherFeedback}</p>
                            {selectedSubmission.score !== null && (
                              <span className="lms-status-pill green">
                                {isAr ? 'الدرجة:' : 'Score:'} {selectedSubmission.score} / {selectedAssignment.maxScore}
                              </span>
                            )}
                          </div>
                        )}

                        {selectedSubmission?.status === 'submitted' || selectedSubmission?.status === 'graded' ? (
                          <div className="lms-submitted-readonly">
                            <h4>{isAr ? 'إجابتك المُرسلة:' : 'Your Submitted Work:'}</h4>
                            <p>{selectedSubmission.answerText || (isAr ? '— بدون نص —' : '— No text —')}</p>
                            {selectedSubmission.attachments.length > 0 && (
                              <div className="lms-att-chips">
                                {selectedSubmission.attachments.map(att => (
                                  <span key={att.id} className="lms-att-chip">
                                    <Paperclip size={13} /> {att.name}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="lms-asg-editor">
                            <label>
                              <span>{isAr ? 'إجابتك العلمية:' : 'Your Answer:'}</span>
                              <textarea
                                rows={5}
                                value={answerText}
                                onChange={e => setAnswerText(e.target.value)}
                                placeholder={isAr ? 'اكتب التفسير العلمي أو خطوات الحل هنا...' : 'Write your explanation or steps here...'}
                              />
                            </label>

                            <div className="lms-upload-row">
                              <label className="lms-btn-soft">
                                <Paperclip size={15} />
                                <span>{isAr ? 'إرفاق صورة أو ملف (PDF/Word ≤ 2MB)' : 'Attach Image/PDF/Word (≤ 2MB)'}</span>
                                <input
                                  type="file"
                                  accept=".png,.jpg,.jpeg,.webp,.pdf,.doc,.docx"
                                  multiple
                                  hidden
                                  onChange={handleStudentAttachment}
                                />
                              </label>
                            </div>

                            {answerFiles.length > 0 && (
                              <div className="lms-att-chips">
                                {answerFiles.map(att => (
                                  <span key={att.id} className="lms-att-chip">
                                    <Paperclip size={13} /> {att.name}
                                    <button
                                      type="button"
                                      onClick={() => setAnswerFiles(prev => prev.filter(x => x.id !== att.id))}
                                    >
                                      ×
                                    </button>
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="lms-asg-submit-actions">
                              <button type="button" className="lms-btn-soft" onClick={() => handleSaveAssignment(false)}>
                                {isAr ? 'حفظ كمسودة' : 'Save Draft'}
                              </button>
                              <button type="button" className="lms-btn-primary" onClick={() => handleSaveAssignment(true)}>
                                <Send size={15} />
                                {isAr ? 'تسليم الواجب للمعلم' : 'Submit Assignment'}
                              </button>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SECTION 4: QUIZZES & TIMED RUNNER */}
          {section === 'quizzes' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'الاختبارات والتقويمات' : 'Quizzes & Assessments'}</h2>
                  <p>{isAr ? 'اختبارات المعلم الموقوتة بالإضافة إلى اختبار الوحدة المصوّر.' : 'Teacher timed quizzes and the illustrated unit quiz.'}</p>
                </div>
                <button type="button" className="lms-btn-cartoon-alt" onClick={onOpenQuizSection}>
                  <Play size={16} />
                  {isAr ? 'افتح اختبار الوحدة المصوّر (8 أسئلة)' : 'Open Illustrated Unit Quiz'}
                </button>
              </div>

              {lastAttemptBanner && (
                <div className="lms-alert success" role="status">
                  <CheckCircle2 size={18} />
                  <span>{lastAttemptBanner}</span>
                </div>
              )}

              {runningQuiz ? (
                <div className="lms-panel-card lms-quiz-runner">
                  <div className="lms-runner-head">
                    <div>
                      <h3>{runningQuiz.title}</h3>
                      <small>{getLocalizedLessonBook(runningQuiz.lessonIndex, lang)?.title}</small>
                    </div>
                    <div className={`lms-timer-pill ${quizSecondsLeft < 60 ? 'urgent' : ''}`}>
                      <Clock size={16} />
                      <span>
                        {String(Math.floor(quizSecondsLeft / 60)).padStart(2, '0')}:
                        {String(quizSecondsLeft % 60).padStart(2, '0')}
                      </span>
                    </div>
                  </div>

                  <div className="lms-runner-questions">
                    {runnerQuestions.map((q, idx) => (
                      <article key={q.id} className="lms-runner-q-card">
                        <div className="lms-q-head">
                          <strong>{isAr ? `السؤال ${idx + 1}` : `Question ${idx + 1}`}</strong>
                          <span>{q.points} {isAr ? 'درجة' : 'pts'}</span>
                        </div>
                        <p className="lms-q-prompt">{q.prompt}</p>
                        {q.imageUrl && (
                          <img src={q.imageUrl} alt={q.prompt} className="lms-q-img" />
                        )}

                        {q.options && q.options.length > 0 ? (
                          <div className="lms-q-options">
                            {q.options.map((opt, oIdx) => (
                              <label key={oIdx} className={`lms-q-opt ${runnerAnswers[q.id] === opt ? 'selected' : ''}`}>
                                <input
                                  type="radio"
                                  name={`q-${q.id}`}
                                  checked={runnerAnswers[q.id] === opt}
                                  onChange={() => setRunnerAnswers(prev => ({ ...prev, [q.id]: opt }))}
                                />
                                <span>{opt}</span>
                              </label>
                            ))}
                          </div>
                        ) : (
                          <textarea
                            rows={q.type === 'essay' || q.type === 'critical_thinking' ? 4 : 2}
                            value={runnerAnswers[q.id] || ''}
                            onChange={e => setRunnerAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                            placeholder={isAr ? 'اكتب إجابتك هنا...' : 'Type your answer here...'}
                          />
                        )}
                      </article>
                    ))}
                  </div>

                  <div className="lms-runner-footer">
                    <button type="button" className="lms-btn-ghost" onClick={() => setRunningQuiz(null)}>
                      {isAr ? 'إلغاء' : 'Cancel'}
                    </button>
                    <button type="button" className="lms-btn-primary" onClick={() => handleSubmitTimedQuiz(false)}>
                      <Send size={16} />
                      {isAr ? 'إنهاء وتسليم الاختبار' : 'Submit Quiz'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="lms-quizzes-grid">
                  {studentQuizzes.length === 0 ? (
                    <div className="lms-empty-state">
                      <CheckCircle2 size={32} />
                      <h4>{isAr ? 'لا توجد اختبارات مخصصة من المعلم حالياً.' : 'No teacher-assigned quizzes right now.'}</h4>
                      <p>{isAr ? 'يمكنك التدرب على اختبار الوحدة المصوّر في الأعلى أو استيراد حزمة مزامنة المعلم.' : 'You can practice the unit quiz above.'}</p>
                    </div>
                  ) : (
                    studentQuizzes.map(qz => {
                      const myAttempts = activeStudent
                        ? store.quizAttempts.filter(a => a.quizId === qz.id && a.studentId === activeStudent.id)
                        : [];
                      const remaining = Math.max(0, qz.maxAttempts - myAttempts.length);
                      const latest = myAttempts[0];
                      return (
                        <article key={qz.id} className="lms-panel-card lms-quiz-card">
                          <div className="lms-asg-card-head">
                            <h4>{qz.title}</h4>
                            <span className="lms-lesson-chip">{getLocalizedLessonBook(qz.lessonIndex, lang)?.title}</span>
                          </div>
                          <div className="lms-quiz-meta-row">
                            <span>⏱ {qz.durationMinutes} {isAr ? 'دقيقة' : 'min'}</span>
                            <span>🎯 {qz.totalPoints} {isAr ? 'درجة' : 'pts'}</span>
                            <span>🔁 {isAr ? `المتبقي: ${remaining}/${qz.maxAttempts}` : `${remaining}/${qz.maxAttempts} left`}</span>
                          </div>
                          {latest && (
                            <div className="lms-attempt-summary">
                              <strong>
                                {latest.needsManualReview
                                  ? isAr ? 'قيد مراجعة المعلم' : 'Awaiting teacher review'
                                  : isAr ? `آخر نتيجة: ${latest.finalScore}/${latest.maxScore} (${latest.percentage}%)` : `Latest: ${latest.percentage}%`}
                              </strong>
                              {latest.teacherNotes && <small>{latest.teacherNotes}</small>}
                            </div>
                          )}
                          <button
                            type="button"
                            className="lms-btn-primary"
                            disabled={remaining === 0}
                            onClick={() => startTimedQuiz(qz)}
                          >
                            <Play size={15} />
                            {remaining === 0 ? (isAr ? 'استنفدت المحاولات' : 'No attempts left') : isAr ? 'ابدأ الاختبار' : 'Start Quiz'}
                          </button>
                        </article>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          )}

          {/* SECTION 5: VIRTUAL LABS & REPORT SUBMISSION */}
          {section === 'labs' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'التجارب الافتراضية وتقاريري المخبرية' : 'Virtual Labs & My Reports'}</h2>
                  <p>{isAr ? 'أجرِ التجارب الثلاث، ثم أرسل تقريرك المخبري مع فرضيتك واستنتاجك إلى المعلم عمر فرج الله.' : 'Run experiments and submit lab reports to your teacher.'}</p>
                </div>
              </div>

              <div className="lms-labs-cards-grid">
                {LAB_COVERS.map(cover => {
                  const saved = savedLabs[cover.mode];
                  const myLabSubs = activeStudent
                    ? store.labSubmissions.filter(l => l.studentId === activeStudent.id && l.mode === cover.mode)
                    : [];
                  const latestSub = myLabSubs[0];
                  return (
                    <article key={cover.mode} className="lms-panel-card lms-student-lab-card">
                      <img src={getLabCoverUrl(cover.mode)} alt={isAr ? cover.titleAr : cover.titleEn} className="lms-lab-thumb" />
                      <h4>{isAr ? cover.titleAr : cover.titleEn}</h4>
                      <p>{isAr ? cover.subtitleAr : cover.subtitleEn}</p>
                      {saved ? (
                        <div className="lms-saved-lab-pill" dir="ltr">
                          ✅ pH = {saved.ph.toFixed(2)} ·{' '}
                          {isAr
                            ? saved.classification
                            : saved.classification === 'حمضي'
                              ? 'Acidic'
                              : saved.classification === 'قاعدي'
                                ? 'Basic'
                                : saved.classification === 'متعادل'
                                  ? 'Neutral'
                                  : saved.classification}
                        </div>
                      ) : (
                        <div className="lms-muted-text">{isAr ? 'لم تُحفظ قراءة بعد' : 'Not saved yet'}</div>
                      )}
                      {latestSub && (
                        <div className="lms-feedback-box">
                          <span className={`lms-status-pill ${latestSub.status === 'graded' ? 'green' : 'sky'}`}>
                            {latestSub.status === 'graded'
                              ? isAr ? `درجة المختبر: ${latestSub.score}/${latestSub.maxScore}` : `Graded: ${latestSub.score}/${latestSub.maxScore}`
                              : isAr ? 'أُرسل للمعلم بانتظار التقييم' : 'Submitted to teacher'}
                          </span>
                          {latestSub.teacherFeedback && <small>{latestSub.teacherFeedback}</small>}
                        </div>
                      )}
                      <div className="lms-lab-card-actions">
                        <button type="button" className="lms-btn-soft" onClick={() => onOpenLab(cover.labIndex)}>
                          <FlaskConical size={15} />
                          {isAr ? 'افتح في المختبر' : 'Open Lab'}
                        </button>
                        <button
                          type="button"
                          className="lms-btn-primary"
                          disabled={!saved}
                          onClick={() => setLabSubmitMode(cover.mode)}
                        >
                          <Send size={15} />
                          {isAr ? 'إرسال التقرير للمعلم' : 'Submit Report'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {labSubmitMode && (
                <form className="lms-panel-card lms-lab-submit-form" onSubmit={handleSubmitLabReport}>
                  <h3>
                    {isAr ? 'إرسال التقرير المخبري إلى المعلم عمر فرج الله' : 'Submit Lab Report to Teacher'}
                  </h3>
                  <label>
                    <span>{isAr ? 'الفرضية العلمية قبل التجربة' : 'Hypothesis'}</span>
                    <input
                      type="text"
                      required
                      value={labHypothesis}
                      onChange={e => setLabHypothesis(e.target.value)}
                      placeholder={isAr ? 'مثال: أتوقع تغير الرقم الهيدروجيني عند نقطة التكافؤ نحو 7...' : 'Expected outcome...'}
                    />
                  </label>
                  <label>
                    <span>{isAr ? 'الملاحظات والمشاهدات المخبرية' : 'Lab Observations'}</span>
                    <textarea
                      rows={3}
                      required
                      value={labNotes}
                      onChange={e => setLabNotes(e.target.value)}
                      placeholder={isAr ? 'سجّل تغير اللون وقراءات الجهاز...' : 'Color changes & probe readings...'}
                    />
                  </label>
                  <label>
                    <span>{isAr ? 'الاستنتاج النهائي' : 'Conclusion'}</span>
                    <textarea
                      rows={2}
                      required
                      value={labConclusion}
                      onChange={e => setLabConclusion(e.target.value)}
                      placeholder={isAr ? 'ما الذي أثبتته التجربة؟' : 'Final conclusion...'}
                    />
                  </label>
                  <div className="lms-asg-submit-actions">
                    <button type="button" className="lms-btn-ghost" onClick={() => setLabSubmitMode(null)}>
                      {isAr ? 'إلغاء' : 'Cancel'}
                    </button>
                    <button type="submit" className="lms-btn-primary">
                      <Send size={15} /> {isAr ? 'اعتماد وإرسال التقرير' : 'Send Report'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* SECTION 6: GRADES & PERSONAL REPORT */}
          {section === 'grades' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'درجاتي وتقاريري التحليلية' : 'Grades & Personal Analytics'}</h2>
                  <p>
                    {gradePublished
                      ? isAr
                        ? 'كشف الدرجات النهائي معتمد ومنشور من المعلم عمر فرج الله.'
                        : 'Final gradebook released by Teacher Omar Farajallah.'
                      : isAr
                        ? 'ملخص التقديرات الجارية (يُعتمد الكشف الرسمي فور نشره من المعلم).'
                        : 'Live progress estimates (official release upon teacher publish).'}
                  </p>
                </div>
                <div className="lms-hero-btns">
                  <button
                    type="button"
                    className="lms-btn-soft"
                    onClick={() =>
                      exportTabularCsv(
                        `grades-${displayName}`,
                        [isAr ? 'المحور' : 'Category', isAr ? 'الدرجة %' : 'Score %'],
                        chartPerformanceData.map(d => [d.name, d.pct]),
                      )
                    }
                  >
                    <Download size={15} /> CSV
                  </button>
                  <button type="button" className="lms-btn-primary" onClick={() => window.print()}>
                    <Printer size={15} /> {isAr ? 'طباعة التقرير' : 'Print Report'}
                  </button>
                </div>
              </div>

              <div className="lms-student-kpi-grid">
                <article className="lms-kid-kpi kpi-teal">
                  <div>
                    <strong>{gradeSummary.weightedTotal}%</strong>
                    <span>{isAr ? 'المعدل الموزون الإجمالي' : 'Weighted Total'}</span>
                    <small>{isAr ? tierLabels[studentTier].ar : tierLabels[studentTier].en}</small>
                  </div>
                </article>
                <article className="lms-kid-kpi kpi-sky">
                  <div>
                    <strong>{gradeSummary.assignmentsAvg}%</strong>
                    <span>{isAr ? 'متوسط الواجبات' : 'Assignments Avg'}</span>
                    <small>{isAr ? `الوزن ${store.gradebook.weights.assignments}%` : `Weight ${store.gradebook.weights.assignments}%`}</small>
                  </div>
                </article>
                <article className="lms-kid-kpi kpi-purple">
                  <div>
                    <strong>{gradeSummary.quizzesAvg}%</strong>
                    <span>{isAr ? 'متوسط الاختبارات' : 'Quizzes Avg'}</span>
                    <small>{isAr ? `الوزن ${store.gradebook.weights.quizzes}%` : `Weight ${store.gradebook.weights.quizzes}%`}</small>
                  </div>
                </article>
                <article className="lms-kid-kpi kpi-amber">
                  <div>
                    <strong>{gradeSummary.labsAvg}%</strong>
                    <span>{isAr ? 'متوسط المختبر' : 'Labs Avg'}</span>
                    <small>{isAr ? `المشاركة ${gradeSummary.participation}%` : `Participation ${gradeSummary.participation}%`}</small>
                  </div>
                </article>
              </div>

              <div className="lms-panel-card">
                <h3><Sparkles size={17} /> {isAr ? 'التوصية المخصصة وخطة تحسين مستواك' : 'Personalized Next-Step Recommendation'}</h3>
                <p>
                  {activeStudent && store.gradebook.recommendationsByStudent[activeStudent.id]
                    ? store.gradebook.recommendationsByStudent[activeStudent.id]
                    : gradeSummary.quizzesAvg < 75
                      ? isAr
                        ? 'ننصحك بمراجعة سجل الأخطاء والتدرّب في مختبر المعايرة قبل إعادة الاختبار.'
                        : 'Review your mistake log and practice virtual titration before retaking.'
                      : isAr
                        ? 'مستواك متقدم! أكمل تحديات الألعاب والتجارب الثلاث لتحصد وسام «عبقري الحموض والقواعد».'
                        : 'Great progress! Complete remaining labs and games to earn Acids & Bases Genius.'}
                </p>
              </div>
            </div>
          )}

          {/* SECTION 7: MISTAKE REVIEW LOG */}
          {section === 'mistakes' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'سجل الأخطاء والمراجعة' : 'Mistakes & Review Log'}</h2>
                  <p>{isAr ? 'تعلّم من الأخطاء السابقة مع التفسير العلمي ورابط مباشر للدرس المرتبط.' : 'Review missed items with scientific explanations and lesson links.'}</p>
                </div>
              </div>

              {mistakeRecords.length === 0 ? (
                <div className="lms-empty-state">
                  <CheckCircle2 size={36} />
                  <h4>{isAr ? 'سجلك نظيف! لا توجد أخطاء مسجلة حالياً.' : 'Clean record! No mistakes recorded yet.'}</h4>
                  <p>{isAr ? 'أي سؤال تجيب عنه بشكل غير صحيح في الاختبارات سيظهر هنا تلقائياً لتتمكن من مراجعته.' : 'Any missed quiz questions will appear here for review.'}</p>
                </div>
              ) : (
                <div className="lms-mistakes-list">
                  {mistakeRecords.map(m => (
                    <article key={m.id} className="lms-panel-card lms-mistake-card">
                      <div className="lms-asg-card-head">
                        <span className="lms-lesson-chip">{m.source}</span>
                        <button type="button" className="lms-btn-soft" onClick={() => onOpenLesson(m.lessonIdx, 0)}>
                          <BookOpen size={14} /> {isAr ? 'راجع الدرس المرتبط' : 'Open Lesson'}
                        </button>
                      </div>
                      <h4>{m.prompt}</h4>
                      <div className="lms-mistake-compare">
                        <span className="lms-status-pill crimson">{isAr ? 'إجابتك:' : 'Yours:'} {m.given}</span>
                        <span className="lms-status-pill green">{isAr ? 'الصحيحة:' : 'Correct:'} {m.correct}</span>
                      </div>
                      <p className="lms-mistake-explain">💡 {m.explain}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 8: ACHIEVEMENTS, BADGES & DAILY CHALLENGES */}
          {section === 'achievements' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'الإنجازات والشارات وتحديات اليوم' : 'Badges, XP & Daily Challenges'}</h2>
                  <p>{isAr ? 'اجمع الشارات الكيميائية التسع وحافظ على سلسلتك اليومية!' : 'Unlock all 9 chemistry badges and keep your daily streak!'}</p>
                </div>
              </div>

              <div className="lms-badges-grid">
                {CHEMISTRY_BADGES.map(badge => {
                  const unlocked = gamification.earnedBadgeIds.includes(badge.id);
                  return (
                    <article key={badge.id} className={`lms-badge-card ${unlocked ? 'unlocked' : 'locked'}`}>
                      <div className="lms-badge-medal" style={{ background: unlocked ? badge.accent : '#cbd5e1' }}>
                        {unlocked ? <Trophy size={22} color="#fff" /> : <Lock size={20} color="#475569" />}
                      </div>
                      <h4>{isAr ? badge.titleAr : badge.titleEn}</h4>
                      <p>{isAr ? badge.descAr : badge.descEn}</p>
                      <span className={`lms-status-pill ${unlocked ? 'green' : 'neutral'}`}>
                        {unlocked ? (isAr ? `مكتسبة ✓ (+${badge.xpBonus} XP)` : `Earned (+${badge.xpBonus} XP)`) : `+${badge.xpBonus} XP`}
                      </span>
                    </article>
                  );
                })}
              </div>

              <div className="lms-panel-card">
                <h3>⚡ {isAr ? 'تحديات اليوم السريعة (+30 XP لكل تحدٍ)' : 'Today’s Quick Chemistry Challenges (+30 XP)'}</h3>
                <div className="lms-daily-grid">
                  {DAILY_CHALLENGES.map(ch => {
                    const picked = challengePicked[ch.id];
                    const doneToday = activeStudent
                      ? gamification.dailyChallengesDone[`${getTodayIsoDate()}::${ch.id}`]
                      : false;
                    return (
                      <article key={ch.id} className="lms-daily-card">
                        <p><strong>{isAr ? ch.promptAr : ch.promptEn}</strong></p>
                        <div className="lms-daily-opts">
                          {(isAr ? ch.optionsAr : ch.optionsEn).map((opt, idx) => (
                            <button
                              key={idx}
                              type="button"
                              className={
                                picked === idx
                                  ? idx === ch.correctIndex
                                    ? 'correct'
                                    : 'wrong'
                                  : ''
                              }
                              onClick={() => handleAnswerDailyChallenge(ch.id, idx, ch.correctIndex)}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        {doneToday && (
                          <small className="lms-status-pill green">{isAr ? 'مُنجز اليوم ✓' : 'Done today ✓'}</small>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 9: CERTIFICATE */}
          {section === 'certificate' && (
            <div className="lms-section-stack">
              <Certificate
                studentName={activeStudent ? activeStudent.fullName : studentName}
                onUpdateName={onUpdateStudentName}
                lang={lang}
                onLangChange={onLangChange}
                record={currentRecord}
                lessonTitles={localizedBooks.map(b => b.title)}
                certificateCode={gamification.certificateIds['unit-acids-bases']?.certNumber}
              />
            </div>
          )}

          {/* SECTION 10: CALENDAR */}
          {section === 'calendar' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'التقويم الدراسي والمواعيد' : 'Academic Calendar'}</h2>
                  <p>{isAr ? 'تابع مواعيد تسليم الواجبات والاختبارات والحصص المعلنة من المعلم.' : 'Track assignment deadlines, quizzes, and review sessions.'}</p>
                </div>
              </div>
              <LmsCalendar events={studentCalendarEvents} lang={lang} />
            </div>
          )}

          {/* SECTION 11: MESSAGES & NOTIFICATIONS */}
          {section === 'messages' && (
            <div className="lms-section-stack">
              <div className="lms-section-header">
                <div>
                  <h2>{isAr ? 'الرسائل والإشعارات' : 'Messages & Notifications'}</h2>
                  <p>{isAr ? 'تنبيهات الواجبات والدرجات وتواصل مباشر وآمن مع المعلم عمر فرج الله.' : 'Notifications and direct messaging with Teacher Omar Farajallah.'}</p>
                </div>
              </div>

              <div className="lms-two-col-panels">
                <div className="lms-panel-card">
                  <h3><Bell size={17} /> {isAr ? 'صندوق الوارد والإعلانات' : 'Inbox & Announcements'}</h3>
                  {visibleMessages.length === 0 ? (
                    <p className="lms-muted-text">{isAr ? 'لا توجد رسائل أو إشعارات بعد.' : 'No messages yet.'}</p>
                  ) : (
                    <ul className="lms-messages-list">
                      {visibleMessages.map(m => {
                        const isUnread = activeStudent
                          ? m.senderId !== activeStudent.id && !m.readByIds.includes(activeStudent.id)
                          : false;
                        return (
                          <li key={m.id} className={`lms-msg-item ${isUnread ? 'unread' : ''}`}>
                            <div className="lms-msg-head">
                              <strong>{m.subject}</strong>
                              <small>{new Date(m.createdAt).toLocaleDateString(isAr ? 'ar-AE' : 'en-US')}</small>
                            </div>
                            <span className="lms-msg-sender">{m.senderName}</span>
                            <p>{m.body}</p>
                            {isUnread && (
                              <button
                                type="button"
                                className="lms-link-btn"
                                onClick={() => onStoreChange(markMessageRead(store, m.id))}
                              >
                                {isAr ? 'تحديد كمقروء ✓' : 'Mark as read'}
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <form className="lms-panel-card lms-msg-compose" onSubmit={handleSendPrivateMessage}>
                  <h3><Mail size={17} /> {isAr ? 'أرسل سؤالاً خاصاً للمعلم عمر فرج الله' : 'Message Teacher Omar Farajallah'}</h3>
                  {!activeStudent ? (
                    <div className="lms-empty-inline">
                      <p>{isAr ? 'سجّل دخولك كطالب لإرسال رسالة خاصة للمعلم.' : 'Sign in as a student to send a message.'}</p>
                      <button type="button" className="lms-btn-primary" onClick={() => onOpenAuthModal('student')}>
                        {isAr ? 'تسجيل الدخول' : 'Sign In'}
                      </button>
                    </div>
                  ) : (
                    <>
                      <label>
                        <span>{isAr ? 'عنوان الرسالة' : 'Subject'}</span>
                        <input
                          type="text"
                          required
                          value={msgSubject}
                          onChange={e => setMsgSubject(e.target.value)}
                          placeholder={isAr ? 'مثال: استفسار حول تجربة المعايرة' : 'e.g. Question about Titration'}
                        />
                      </label>
                      <label>
                        <span>{isAr ? 'نص الرسالة' : 'Message'}</span>
                        <textarea
                          rows={4}
                          required
                          value={msgBody}
                          onChange={e => setMsgBody(e.target.value)}
                          placeholder={isAr ? 'اكتب استفسارك للمعلم هنا...' : 'Write your question...'}
                        />
                      </label>
                      <button type="submit" className="lms-btn-primary">
                        <MessageSquare size={15} /> {isAr ? 'إرسال إلى المعلم' : 'Send to Teacher'}
                      </button>
                    </>
                  )}
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
