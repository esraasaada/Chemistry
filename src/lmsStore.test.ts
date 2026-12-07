import { describe, expect, it, beforeEach } from 'vitest';
import {
  addCalendarEventByTeacher,
  addOrUpdateQuestionBankItem,
  claimOrUpdateTeacherPassword,
  computeStudentGradeSummary,
  createClassroom,
  createDifferentiatedActivity,
  createInitialLmsStore,
  createOrUpdateAssignment,
  gradeAssignmentSubmission,
  gradeLabSubmission,
  importLmsSyncPackage,
  isAssignmentVisibleToStudent,
  loginWithEmailAndPassword,
  manageStudentEnrollment,
  recoverStudentPassword,
  registerStudentAccount,
  reviewAndFinalizeQuizAttempt,
  saveOrSubmitAssignmentWork,
  saveTeacherQuiz,
  sendLmsMessage,
  submitLabReportToTeacher,
  submitQuizAttempt,
  updateGradebookByTeacher,
  updateStudentProfile,
} from './lmsStore';
import { CHEMISTRY_BADGES, reconcileGamification } from './lmsBadges';
import { classifyAchievementTier, sanitizeExternalUrl } from './lmsSecurity';

// Minimal localStorage shim if running in pure node test environment
beforeEach(() => {
  const mem: Record<string, string> = {};
  if (typeof globalThis.localStorage === 'undefined') {
    (globalThis as unknown as { localStorage: Storage }).localStorage = {
      getItem: (k: string) => (k in mem ? mem[k] : null),
      setItem: (k: string, v: string) => {
        mem[k] = String(v);
      },
      removeItem: (k: string) => {
        delete mem[k];
      },
      clear: () => {
        for (const k of Object.keys(mem)) delete mem[k];
      },
      key: (i: number) => Object.keys(mem)[i] ?? null,
      get length() {
        return Object.keys(mem).length;
      },
    };
  } else {
    globalThis.localStorage.clear();
  }
});

describe('Chemistry LMS Security, RBAC & Workflows', () => {
  it('claims teacher passcode once, blocks student from teacher login & teacher mutations', async () => {
    let store = createInitialLmsStore();

    const claimRes = await claimOrUpdateTeacherPassword(store, {
      fullName: 'المعلم عمر فرج الله',
      email: 'omar@chem.edu',
      password: 'TeacherStrongPassword!',
    });
    expect(claimRes.ok).toBe(true);
    if (!claimRes.ok) return;
    store = claimRes.store;

    // Attempting to re-claim teacher account fails
    const secondClaim = await claimOrUpdateTeacherPassword(store, {
      fullName: 'Hacker',
      email: 'hacker@chem.edu',
      password: 'password123',
    });
    expect(secondClaim.ok).toBe(false);

    // Register student — role is strictly student
    const stuRes = await registerStudentAccount(store, {
      fullName: 'سارة المنصوري',
      email: 'sara@student.edu',
      password: 'studentPass123',
      recoveryPhrase: 'أزرق',
      grade: 'الصف العاشر',
      joinCode: 'CHM-101A',
      avatarId: 'av2',
    });
    expect(stuRes.ok).toBe(true);
    if (!stuRes.ok) return;
    store = stuRes.store;
    expect(stuRes.user.role).toBe('student');

    // Student cannot log in via expectedRole: 'teacher'
    const escalatedLogin = await loginWithEmailAndPassword(store, {
      email: 'sara@student.edu',
      password: 'studentPass123',
      expectedRole: 'teacher',
    });
    expect(escalatedLogin.ok).toBe(false);

    // Student cannot execute teacher-only store actions
    expect(() =>
      createClassroom(store, { name: 'صف غير مصرح', grade: '10', autoApproveJoin: true }),
    ).toThrow();
    expect(() =>
      updateGradebookByTeacher(store, { participationScores: { [stuRes.user.id]: 100 } }),
    ).toThrow();
    expect(() =>
      sendLmsMessage(store, {
        recipientType: 'class',
        recipientStudentIds: [],
        classroomId: null,
        subject: 'Fake Broadcast',
        body: 'Should fail',
        kind: 'announcement',
        allowReply: true,
      }),
    ).toThrow();
  });

  it('recovers student password via recovery phrase and preserves role/classroom on profile edit', async () => {
    let store = createInitialLmsStore();
    const stu = await registerStudentAccount(store, {
      fullName: 'خالد علي',
      email: 'khaled@student.edu',
      password: 'oldPassword9',
      recoveryPhrase: 'مختبر العلوم',
      grade: 'الصف العاشر',
      joinCode: 'CHM-101A',
      avatarId: 'av1',
    });
    expect(stu.ok).toBe(true);
    if (!stu.ok) return;
    store = stu.store;

    const wrongPhrase = await recoverStudentPassword(store, {
      email: 'khaled@student.edu',
      recoveryPhrase: 'كلمة خاطئة',
      newPassword: 'newPassword9',
    });
    expect(wrongPhrase.ok).toBe(false);

    const okRecover = await recoverStudentPassword(store, {
      email: 'khaled@student.edu',
      recoveryPhrase: 'مختبر العلوم',
      newPassword: 'newPassword9',
    });
    expect(okRecover.ok).toBe(true);
    if (!okRecover.ok) return;
    store = okRecover.store;

    const loginNew = await loginWithEmailAndPassword(store, {
      email: 'khaled@student.edu',
      password: 'newPassword9',
      expectedRole: 'student',
    });
    expect(loginNew.ok).toBe(true);
    if (!loginNew.ok) return;
    store = loginNew.store;

    const prof = updateStudentProfile(store, { fullName: 'خالد علي محمد', avatarId: 'av3' });
    expect(prof.ok).toBe(true);
    if (!prof.ok) return;
    const savedUser = prof.store.users.find(u => u.id === stu.user.id);
    expect(savedUser?.role).toBe('student');
    expect(savedUser?.fullName).toBe('خالد علي محمد');
  });

  it('supports manual classroom approval, assignment lifecycle, needs_revision, and grading', async () => {
    let store = createInitialLmsStore();
    const tLogin = await claimOrUpdateTeacherPassword(store, {
      fullName: 'المعلم عمر فرج الله',
      email: 'omar@chem.edu',
      password: 'passTeacher9',
    });
    if (!tLogin.ok) throw new Error('teacher claim failed');
    store = tLogin.store;

    // Create class requiring manual approval
    store = createClassroom(store, {
      name: 'الصف العاشر متقدم',
      grade: 'الصف العاشر',
      autoApproveJoin: false,
    });
    const manualClass = store.classrooms.find(c => c.name === 'الصف العاشر متقدم')!;
    expect(manualClass.joinCode).toMatch(/^CHM-/);

    // Create assignment for that class
    store = createOrUpdateAssignment(store, {
      title: 'واجب حساب الرقم الهيدروجيني',
      instructions: 'فسّر لماذا يقل pH عند زيادة [H₃O⁺].',
      lessonIndex: 2,
      maxScore: 20,
      publishAt: new Date(Date.now() - 1000).toISOString(),
      dueDate: new Date(Date.now() + 86400000).toISOString(),
      targetType: 'class',
      targetClassroomId: manualClass.id,
      targetStudentIds: [],
      attachments: [],
      links: [],
    });
    const assignment = store.assignments[0];

    // Student registers with manual join code -> pending approval -> cannot see assignment yet
    const sRes = await registerStudentAccount(store, {
      fullName: 'مريم سالم',
      email: 'mariam@student.edu',
      password: 'password12',
      recoveryPhrase: 'الكيمياء',
      grade: 'الصف العاشر',
      joinCode: manualClass.joinCode,
      avatarId: 'av4',
    });
    if (!sRes.ok) throw new Error('student register failed');
    store = sRes.store;
    expect(sRes.pendingApproval).toBe(true);
    expect(isAssignmentVisibleToStudent(assignment, sRes.user)).toBe(false);

    // Teacher logs in and approves join
    const reTeacher = await loginWithEmailAndPassword(store, {
      email: 'omar@chem.edu',
      password: 'passTeacher9',
      expectedRole: 'teacher',
    });
    if (!reTeacher.ok) throw new Error('teacher login failed');
    store = manageStudentEnrollment(reTeacher.store, sRes.user.id, { type: 'approve_join' });
    const approvedStudent = store.users.find(u => u.id === sRes.user.id)!;
    expect(approvedStudent.classroomId).toBe(manualClass.id);
    expect(isAssignmentVisibleToStudent(assignment, approvedStudent)).toBe(true);

    // Student submits work
    const reStudent = await loginWithEmailAndPassword(store, {
      email: 'mariam@student.edu',
      password: 'password12',
      expectedRole: 'student',
    });
    if (!reStudent.ok) throw new Error('student login failed');
    store = saveOrSubmitAssignmentWork(reStudent.store, {
      assignmentId: assignment.id,
      answerText: 'لأن pH = -log[H3O+]',
      attachments: [],
      submit: true,
    });
    const submission = store.submissions[0];
    expect(submission.status).toBe('submitted');

    // Teacher returns for revision -> student can resubmit -> teacher grades
    const reTeacher2 = await loginWithEmailAndPassword(store, {
      email: 'omar@chem.edu',
      password: 'passTeacher9',
      expectedRole: 'teacher',
    });
    if (!reTeacher2.ok) throw new Error('teacher login failed');
    store = gradeAssignmentSubmission(reTeacher2.store, {
      submissionId: submission.id,
      score: null,
      feedback: 'أضيفي مثالاً عددياً',
      returnForRevision: true,
    });
    expect(store.submissions[0].status).toBe('needs_revision');

    const reStudent2 = await loginWithEmailAndPassword(store, {
      email: 'mariam@student.edu',
      password: 'password12',
      expectedRole: 'student',
    });
    if (!reStudent2.ok) throw new Error('student login failed');
    store = saveOrSubmitAssignmentWork(reStudent2.store, {
      assignmentId: assignment.id,
      answerText: 'عند [H3O+]=0.01 فإن pH=2',
      attachments: [],
      submit: true,
    });

    const reTeacher3 = await loginWithEmailAndPassword(store, {
      email: 'omar@chem.edu',
      password: 'passTeacher9',
      expectedRole: 'teacher',
    });
    if (!reTeacher3.ok) throw new Error('teacher login failed');
    store = gradeAssignmentSubmission(reTeacher3.store, {
      submissionId: store.submissions[0].id,
      score: 18,
      feedback: 'ممتاز!',
    });
    expect(store.submissions[0].status).toBe('graded');
    expect(store.submissions[0].score).toBe(18);
  });

  it('auto-grades objective questions, flags essay review, grades lab & computes weighted gradebook', async () => {
    let store = createInitialLmsStore();
    const t = await claimOrUpdateTeacherPassword(store, {
      fullName: 'المعلم عمر فرج الله',
      email: 'omar@chem.edu',
      password: 'passTeacher9',
    });
    if (!t.ok) throw new Error('fail');
    store = t.store;

    // Add an essay question to Question Bank
    store = addOrUpdateQuestionBankItem(store, {
      source: 'teacher',
      type: 'essay',
      lessonIndex: 6,
      difficulty: 'hard',
      dok: 'DOK 3',
      prompt: 'اشرح كيف نحدد نقطة التكافؤ في المعايرة.',
      correctAnswer: 'تساوي عدد مولات H+ و OH-',
      explanation: 'عند نقطة التكافؤ تتعادل المولات.',
      points: 4,
    });
    const essayQ = store.questionBank[0];
    const objQ = store.questionBank[1];

    store = saveTeacherQuiz(store, {
      title: 'اختبار المعايرة',
      lessonIndex: 6,
      questionIds: [objQ.id, essayQ.id],
      customQuestions: [],
      totalPoints: (objQ.points || 2) + 4,
      durationMinutes: 15,
      maxAttempts: 1,
      startAt: new Date(Date.now() - 1000).toISOString(),
      endAt: new Date(Date.now() + 86400000).toISOString(),
      shuffleQuestions: false,
      shuffleOptions: false,
      showResults: true,
      showCorrectAnswers: true,
      targetClassroomId: null,
      targetStudentIds: [],
      published: true,
    });
    const quiz = store.quizzes[0];

    const stu = await registerStudentAccount(store, {
      fullName: 'يوسف حسن',
      email: 'youssef@student.edu',
      password: 'password12',
      recoveryPhrase: 'الماء',
      grade: 'الصف العاشر',
      joinCode: 'CHM-101A',
      avatarId: 'av1',
    });
    if (!stu.ok) throw new Error('fail');
    store = stu.store;

    const { store: afterQuiz, attempt } = submitQuizAttempt(store, {
      quizId: quiz.id,
      answers: {
        [objQ.id]: objQ.correctAnswer,
        [essayQ.id]: 'عند تغير لون الكاشف وتساوي المولات',
      },
      startedAt: new Date().toISOString(),
    });
    expect(attempt.needsManualReview).toBe(true);
    expect(attempt.autoScore).toBe(objQ.points);

    // Student submits lab report
    store = submitLabReportToTeacher(afterQuiz, {
      mode: 'titrate',
      ph: 7.01,
      addedMl: 25,
      classification: 'متعادل',
      hypothesis: 'نقطة التكافؤ عند 25 مل',
      notes: 'تغير لون الفينولفثالين للوردي الباهت',
      conclusion: 'M1V1 = M2V2',
      samplesCount: 1,
    });

    // Teacher finalizes essay & grades lab & sets participation
    const reT = await loginWithEmailAndPassword(store, {
      email: 'omar@chem.edu',
      password: 'passTeacher9',
      expectedRole: 'teacher',
    });
    if (!reT.ok) throw new Error('fail');
    store = reviewAndFinalizeQuizAttempt(reT.store, {
      attemptId: attempt.id,
      manualScore: 4,
      teacherNotes: 'إجابة دقيقة',
    });
    expect(store.quizAttempts[0].finalScore).toBe(6);
    expect(store.quizAttempts[0].percentage).toBe(100);

    store = gradeLabSubmission(store, {
      labSubmissionId: store.labSubmissions[0].id,
      score: 27,
      feedback: 'تقرير متميز',
    });
    store = updateGradebookByTeacher(store, {
      participationScores: { [stu.user.id]: 100 },
    });

    const summary = computeStudentGradeSummary(store, stu.user.id);
    // Quizzes 100% * 0.35 + Labs 90% * 0.25 + Participation 100% * 0.15 + Assignments 0 * 0.25 = 72.5 -> 73
    expect(summary.quizzesAvg).toBe(100);
    expect(summary.labsAvg).toBe(90);
    expect(summary.weightedTotal).toBe(73);
    expect(classifyAchievementTier(summary.weightedTotal, store.gradebook.tierThresholds)).toBe('Developing');
  });

  it('reconciles all 9 chemistry badges idempotently without duplicating XP, validates sync packages, and sanitizes URLs', async () => {
    const first = reconcileGamification({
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
      lessonsDone: [0, 1, 2, 3, 4, 5, 6, 7],
      completedLabs: ['measure', 'neutral', 'titrate'],
      quizScore: 92,
      gamePoints: 180,
      assignmentsSubmitted: 2,
      labReportsSubmitted: 1,
      tutorAnswered: 3,
      hasActivityToday: true,
    });
    expect(first.next.earnedBadgeIds).toHaveLength(CHEMISTRY_BADGES.length);

    // Repeating reconcile with same state gives 0 newly unlocked badges and identical XP
    const second = reconcileGamification({
      prev: first.next,
      lessonsDone: [0, 1, 2, 3, 4, 5, 6, 7],
      completedLabs: ['measure', 'neutral', 'titrate'],
      quizScore: 92,
      gamePoints: 180,
      assignmentsSubmitted: 2,
      labReportsSubmitted: 1,
      tutorAnswered: 3,
      hasActivityToday: true,
    });
    expect(second.newlyUnlockedBadges).toHaveLength(0);
    expect(second.next.xp).toBe(first.next.xp);
    expect(second.next.streakDays).toBe(1);

    // URL sanitization rejects javascript: protocol
    expect(sanitizeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeExternalUrl('https://phet.colorado.edu/')).toBe('https://phet.colorado.edu/');

    // Invalid sync JSON returns clean error without throwing
    const base = createInitialLmsStore();
    expect(importLmsSyncPackage(base, '{invalid-json').ok).toBe(false);
    expect(importLmsSyncPackage(base, JSON.stringify({ packageVersion: 99 })).ok).toBe(false);

    // Differentiated activity & calendar event helpers work cleanly for teacher
    const t = await claimOrUpdateTeacherPassword(base, {
      fullName: 'المعلم عمر فرج الله',
      email: 'omar@chem.edu',
      password: 'passTeacher9',
    });
    if (!t.ok) throw new Error('fail');
    let nextStore = createDifferentiatedActivity(t.store, {
      title: 'مراجعة تركيز الحمض',
      description: 'أكمل جدول المقارنة',
      lessonIndex: 3,
      dok: 'DOK 1',
      activityKind: 'support',
      targetStudentIds: ['stu-1'],
      classroomId: null,
    });
    nextStore = addCalendarEventByTeacher(nextStore, {
      title: 'حصة مراجعة عامة',
      type: 'review',
      date: '2026-12-15',
      time: '11:00',
      classroomId: null,
      notes: 'تجهيز أسئلة الوحدة',
    });
    expect(nextStore.differentiatedActivities).toHaveLength(1);
    expect(nextStore.calendarEvents).toHaveLength(1);
  });
});
