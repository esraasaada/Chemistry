import type { AvatarId } from './lmsAssets';
import type { LabKey } from './studentReport';

export type UserRole = 'student' | 'teacher';
export type DokLevel = 'DOK 1' | 'DOK 2' | 'DOK 3';
export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type AchievementTier = 'Emerging' | 'Developing' | 'Proficient' | 'Extending';

export interface LmsUser {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  recoveryPhraseHash?: string;
  grade?: string;
  classroomId?: string | null;
  pendingClassroomId?: string | null;
  avatarId: AvatarId;
  active: boolean;
  createdAt: string;
  lastLoginAt: string;
}

export interface Classroom {
  id: string;
  name: string;
  grade: string;
  joinCode: string;
  autoApproveJoin: boolean;
  archived: boolean;
  teacherId: string;
  createdAt: string;
}

export interface UploadedAttachment {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl?: string;
  linkUrl?: string;
}

export type AssignmentStatus =
  | 'new'
  | 'in_progress'
  | 'submitted'
  | 'late'
  | 'graded'
  | 'needs_revision';

export interface Assignment {
  id: string;
  title: string;
  instructions: string;
  lessonIndex: number;
  maxScore: number;
  createdAt: string;
  publishAt: string;
  dueDate: string;
  targetType: 'class' | 'group' | 'student';
  targetClassroomId: string | null;
  targetStudentIds: string[];
  attachments: UploadedAttachment[];
  links: { label: string; url: string }[];
  archived: boolean;
  teacherId: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  answerText: string;
  attachments: UploadedAttachment[];
  status: 'draft' | 'submitted' | 'graded' | 'needs_revision';
  score: number | null;
  teacherFeedback: string;
  updatedAt: string;
  submittedAt: string | null;
  gradedAt: string | null;
}

export type QuizQuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'fill_blank'
  | 'matching'
  | 'drag_drop'
  | 'essay'
  | 'chemical_equation'
  | 'calculation'
  | 'image_based'
  | 'critical_thinking';

export interface QuestionBankItem {
  id: string;
  source: 'platform' | 'teacher' | 'ai_approved';
  type: QuizQuestionType;
  lessonIndex: number;
  difficulty: DifficultyLevel;
  dok: DokLevel;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  correctIndex?: number;
  matchingPairs?: { left: string; right: string }[];
  explanation: string;
  imageUrl?: string;
  points: number;
  createdAt: string;
}

export interface TeacherQuiz {
  id: string;
  title: string;
  lessonIndex: number;
  questionIds: string[];
  customQuestions: QuestionBankItem[];
  totalPoints: number;
  durationMinutes: number;
  maxAttempts: number;
  startAt: string;
  endAt: string;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  showResults: boolean;
  showCorrectAnswers: boolean;
  targetClassroomId: string | null;
  targetStudentIds: string[];
  published: boolean;
  archived: boolean;
  createdAt: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  studentId: string;
  studentName: string;
  answers: Record<string, string>;
  autoScore: number;
  manualScore: number;
  finalScore: number;
  maxScore: number;
  percentage: number;
  status: 'in_progress' | 'submitted' | 'finalized';
  needsManualReview: boolean;
  teacherNotes: string;
  startedAt: string;
  submittedAt: string | null;
  finalizedAt: string | null;
}

export interface LabSubmission {
  id: string;
  mode: LabKey;
  studentId: string;
  studentName: string;
  ph: number;
  addedMl: number;
  classification: string;
  hypothesis: string;
  notes: string;
  conclusion: string;
  samplesCount: number;
  attempts: number;
  score: number | null;
  maxScore: number;
  teacherFeedback: string;
  status: 'submitted' | 'graded';
  submittedAt: string;
  gradedAt: string | null;
}

export interface DifferentiatedActivity {
  id: string;
  title: string;
  description: string;
  lessonIndex: number;
  dok: DokLevel;
  activityKind: 'support' | 'practice' | 'challenge' | 'remedial' | 'enrichment';
  targetStudentIds: string[];
  classroomId: string | null;
  completedByIds: string[];
  createdAt: string;
}

export interface GradebookConfig {
  weights: {
    assignments: number;
    quizzes: number;
    labs: number;
    participation: number;
  };
  tierThresholds: {
    extending: number;
    proficient: number;
    developing: number;
  };
  participationScores: Record<string, number>;
  publishedStudentIds: string[];
  teacherNotesByStudent: Record<string, string>;
  recommendationsByStudent: Record<string, string>;
}

export interface CalendarEvent {
  id: string;
  title: string;
  type: 'assignment' | 'quiz' | 'lab' | 'lesson' | 'review' | 'announcement' | 'task';
  date: string;
  time?: string;
  classroomId: string | null;
  notes: string;
  createdBy: string;
}

export interface LmsMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  recipientType: 'student' | 'group' | 'class' | 'teacher';
  recipientStudentIds: string[];
  classroomId: string | null;
  subject: string;
  body: string;
  kind: 'message' | 'announcement' | 'reminder' | 'encouragement' | 'feedback' | 'notification';
  allowReply: boolean;
  publishAt: string;
  readByIds: string[];
  createdAt: string;
}

export interface StudentGamification {
  xp: number;
  stars: number;
  streakDays: number;
  lastActiveDay: string;
  earnedBadgeIds: string[];
  dailyChallengesDone: Record<string, boolean>;
  history: { id: string; title: string; xp: number; date: string }[];
  certificateIds: Record<string, { certNumber: string; issuedAt: string }>;
}

export interface SyncQueueItem {
  id: string;
  kind: string;
  summary: string;
  createdAt: string;
}

export interface LmsStoreState {
  version: 2;
  users: LmsUser[];
  classrooms: Classroom[];
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  questionBank: QuestionBankItem[];
  quizzes: TeacherQuiz[];
  quizAttempts: QuizAttempt[];
  labSubmissions: LabSubmission[];
  differentiatedActivities: DifferentiatedActivity[];
  gradebook: GradebookConfig;
  calendarEvents: CalendarEvent[];
  messages: LmsMessage[];
  gamificationByStudent: Record<string, StudentGamification>;
  pendingSyncQueue: SyncQueueItem[];
  activeSessionUserId: string | null;
  lastSyncedAt: string;
}
