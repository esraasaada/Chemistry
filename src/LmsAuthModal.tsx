import React, { useState } from 'react';
import {
  CheckCircle2,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { STUDENT_AVATARS, type AvatarId } from './lmsAssets';
import {
  claimOrUpdateTeacherPassword,
  DEFAULT_TEACHER_EMAIL,
  DEFAULT_TEACHER_NAME,
  loginWithEmailAndPassword,
  recoverStudentPassword,
  registerStudentAccount,
  teacherNeedsPasscodeClaim,
  updateStudentProfile,
} from './lmsStore';
import type { LmsStoreState, LmsUser } from './lmsTypes';
import type { Lang } from './tutorScience';

export type AuthModalIntent = 'student' | 'teacher' | 'edit-profile';

interface Props {
  open: boolean;
  intent: AuthModalIntent;
  lang: Lang;
  store: LmsStoreState;
  activeUser: LmsUser | null;
  onClose: () => void;
  onSuccess: (nextStore: LmsStoreState, user: LmsUser, infoMessage?: string) => void;
}

type StudentTab = 'login' | 'register' | 'recover';

export function LmsAuthModal({
  open,
  intent,
  lang,
  store,
  activeUser,
  onClose,
  onSuccess,
}: Props) {
  const isAr = lang === 'ar';
  const [studentTab, setStudentTab] = useState<StudentTab>('login');
  const [fullName, setFullName] = useState(
    intent === 'edit-profile' && activeUser ? activeUser.fullName : '',
  );
  const [email, setEmail] = useState(
    intent === 'teacher' ? DEFAULT_TEACHER_EMAIL : activeUser?.email || '',
  );
  const [password, setPassword] = useState('');
  const [recoveryPhrase, setRecoveryPhrase] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [grade, setGrade] = useState(activeUser?.grade || (isAr ? 'الصف العاشر' : 'Grade 10'));
  const [joinCode, setJoinCode] = useState('');
  const [avatarId, setAvatarId] = useState<AvatarId>(activeUser?.avatarId || 'av1');
  const [teacherName, setTeacherName] = useState(DEFAULT_TEACHER_NAME);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const needsClaim = intent === 'teacher' && teacherNeedsPasscodeClaim(store);

  async function handleStudentSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      if (studentTab === 'login') {
        const res = await loginWithEmailAndPassword(store, {
          email,
          password,
          expectedRole: 'student',
        });
        if (!res.ok) {
          setError(res.error);
        } else {
          onSuccess(res.store, res.user, isAr ? `مرحباً بعودتك يا ${res.user.fullName}!` : `Welcome back, ${res.user.fullName}!`);
        }
      } else if (studentTab === 'register') {
        const res = await registerStudentAccount(store, {
          fullName,
          email,
          password,
          recoveryPhrase,
          grade,
          joinCode,
          avatarId,
        });
        if (!res.ok) {
          setError(res.error);
        } else {
          const msg = res.pendingApproval
            ? isAr
              ? 'تم إنشاء حسابك! طلب انضمامك للصف بانتظار موافقة المعلم.'
              : 'Account created! Your class join request is awaiting teacher approval.'
            : isAr
              ? `تم إنشاء حسابك بنجاح يا ${res.user.fullName}!`
              : `Welcome, ${res.user.fullName}!`;
          onSuccess(res.store, res.user, msg);
        }
      } else {
        const res = await recoverStudentPassword(store, {
          email,
          recoveryPhrase,
          newPassword,
        });
        if (!res.ok) {
          setError(res.error);
        } else {
          setNotice(isAr ? 'تم تحديث كلمة المرور! يمكنك تسجيل الدخول الآن.' : 'Password updated! You can sign in now.');
          setStudentTab('login');
          setPassword('');
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleTeacherSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      if (needsClaim) {
        const res = await claimOrUpdateTeacherPassword(store, {
          fullName: teacherName,
          email,
          password,
        });
        if (!res.ok) {
          setError(res.error);
        } else {
          onSuccess(res.store, res.user, isAr ? 'تم تفعيل حساب المعلم بنجاح.' : 'Teacher account activated.');
        }
      } else {
        const res = await loginWithEmailAndPassword(store, {
          email,
          password,
          expectedRole: 'teacher',
        });
        if (!res.ok) {
          setError(res.error);
        } else {
          onSuccess(res.store, res.user, isAr ? 'مرحباً بك، المعلم عمر فرج الله.' : 'Welcome, Teacher Omar Farajallah.');
        }
      }
    } finally {
      setBusy(false);
    }
  }

  function handleProfileEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const res = updateStudentProfile(store, {
      fullName,
      grade,
      avatarId,
      joinCode,
    });
    if (!res.ok) {
      setError(res.error);
    } else if (activeUser) {
      const updatedUser = res.store.users.find(u => u.id === activeUser.id) || activeUser;
      onSuccess(res.store, updatedUser, res.info);
    }
  }

  return (
    <div className="lms-modal-backdrop" role="dialog" aria-modal="true" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="lms-auth-modal">
        <div className="lms-auth-head">
          <div className="lms-auth-title-row">
            <span className="lms-auth-icon">
              {intent === 'teacher' ? <ShieldCheck size={22} /> : <GraduationCap size={22} />}
            </span>
            <div>
              <h2>
                {intent === 'teacher'
                  ? needsClaim
                    ? isAr
                      ? 'تفعيل بوابة المعلم لأول مرة'
                      : 'First-Time Teacher Setup'
                    : isAr
                      ? 'دخول بوابة المعلم عمر فرج الله'
                      : 'Teacher Portal Sign In'
                  : intent === 'edit-profile'
                    ? isAr
                      ? 'تعديل ملف الطالب الشخصي'
                      : 'Edit Student Profile'
                    : isAr
                      ? 'بوابة حساب الطالب — عالم الحموض والقواعد'
                      : 'Student Portal — Acids & Bases'}
              </h2>
              <small>
                {intent === 'teacher'
                  ? isAr
                    ? 'إعداد المعلم: عمر فرج الله · صلاحيات إدارة الصفوف والاختبارات والدرجات'
                    : 'Prepared by Teacher Omar Farajallah · Class & Gradebook Administration'
                  : isAr
                    ? 'حساب آمن ومستقل يحفظ واجباتك ونتائجك وشاراتك العلمية'
                    : 'Secure personal account saving your assignments, quizzes, and badges'}
              </small>
            </div>
          </div>
          <button type="button" className="lms-icon-close" onClick={onClose} aria-label={isAr ? 'إغلاق' : 'Close'}>
            <X size={18} />
          </button>
        </div>

        <div className="lms-local-notice-pill">
          <Sparkles size={14} />
          <span>
            {isAr
              ? 'الوضع التجريبي المحلي (Local Browser Sync): يتم تشفير كلمات المرور محلياً بـ SHA-256، مع دعم تصدير واستيراد حزم المزامنة بين الأجهزة.'
              : 'Local Browser Sync Mode: Passwords are SHA-256 salted locally, with JSON sync packages for multi-device transfer.'}
          </span>
        </div>

        {error && (
          <div className="lms-alert error" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="lms-alert success" role="status">
            <CheckCircle2 size={16} />
            <span>{notice}</span>
          </div>
        )}

        {intent === 'teacher' && (
          <form className="lms-auth-form" onSubmit={handleTeacherSubmit}>
            {needsClaim && (
              <p className="lms-helper-box">
                {isAr
                  ? 'لا يتم تخزين كلمات مرور افتراضية ثابتة. أنشئ الآن كلمة المرور الخاصة بحساب المعلم للوصول الحصري إلى لوحة المعلم.'
                  : 'No hardcoded password is stored. Create your personal teacher password to secure exclusive Teacher Dashboard access.'}
              </p>
            )}
            {needsClaim && (
              <label>
                <span>{isAr ? 'اسم المعلم المعتمد' : 'Teacher Name'}</span>
                <input
                  type="text"
                  required
                  value={teacherName}
                  onChange={e => setTeacherName(e.target.value)}
                />
              </label>
            )}
            <label>
              <span>
                <Mail size={14} /> {isAr ? 'البريد الإلكتروني للمعلم' : 'Teacher Email'}
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="teacher@school.edu"
              />
            </label>
            <label>
              <span>
                <Lock size={14} /> {needsClaim ? (isAr ? 'أنشئ كلمة مرور المعلم (6 أحرف+)' : 'Create Teacher Password (6+ chars)') : isAr ? 'كلمة المرور' : 'Password'}
              </span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </label>
            <div className="lms-auth-actions">
              <button type="submit" className="lms-btn-primary" disabled={busy}>
                <ShieldCheck size={16} />
                {needsClaim
                  ? isAr
                    ? 'تفعيل حساب المعلم والدخول'
                    : 'Activate & Sign In'
                  : isAr
                    ? 'دخول لوحة المعلم'
                    : 'Enter Teacher Dashboard'}
              </button>
            </div>
          </form>
        )}

        {intent === 'edit-profile' && (
          <form className="lms-auth-form" onSubmit={handleProfileEditSubmit}>
            <label>
              <span>{isAr ? 'الاسم الكامل' : 'Full Name'}</span>
              <input
                type="text"
                required
                minLength={3}
                value={fullName}
                onChange={e => setFullName(e.target.value)}
              />
            </label>
            <div className="lms-two-cols">
              <label>
                <span>{isAr ? 'الصف الدراسي' : 'Grade'}</span>
                <input type="text" value={grade} onChange={e => setGrade(e.target.value)} />
              </label>
              <label>
                <span>{isAr ? 'تحديث رمز الصف (اختياري)' : 'Join New Class Code (optional)'}</span>
                <input
                  type="text"
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="CHM-101A"
                />
              </label>
            </div>
            <div className="lms-avatar-picker-block">
              <span>{isAr ? 'اختر صورتك الكرتونية' : 'Choose your 3D Cartoon Avatar'}</span>
              <div className="lms-avatar-grid">
                {STUDENT_AVATARS.map(av => (
                  <button
                    key={av.id}
                    type="button"
                    className={`lms-avatar-option ${avatarId === av.id ? 'selected' : ''}`}
                    onClick={() => setAvatarId(av.id)}
                  >
                    <img src={av.src} alt={isAr ? av.labelAr : av.labelEn} />
                    <span>{isAr ? av.labelAr : av.labelEn}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="lms-auth-actions">
              <button type="submit" className="lms-btn-primary">
                <UserCheck size={16} />
                {isAr ? 'حفظ التعديلات' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}

        {intent === 'student' && (
          <>
            <div className="lms-auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={studentTab === 'login'}
                className={studentTab === 'login' ? 'active' : ''}
                onClick={() => {
                  setStudentTab('login');
                  setError('');
                }}
              >
                <UserCheck size={15} />
                {isAr ? 'تسجيل الدخول' : 'Sign In'}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={studentTab === 'register'}
                className={studentTab === 'register' ? 'active' : ''}
                onClick={() => {
                  setStudentTab('register');
                  setError('');
                }}
              >
                <UserPlus size={15} />
                {isAr ? 'حساب طالب جديد' : 'New Student'}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={studentTab === 'recover'}
                className={studentTab === 'recover' ? 'active' : ''}
                onClick={() => {
                  setStudentTab('recover');
                  setError('');
                }}
              >
                <KeyRound size={15} />
                {isAr ? 'استعادة كلمة المرور' : 'Recover Password'}
              </button>
            </div>

            <form className="lms-auth-form" onSubmit={handleStudentSubmit}>
              {studentTab === 'register' && (
                <>
                  <label>
                    <span>{isAr ? 'اسم الطالب الثلاثي' : 'Student Full Name'}</span>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      placeholder={isAr ? 'مثال: سارة أحمد المنصوري' : 'Full Name'}
                    />
                  </label>
                  <div className="lms-two-cols">
                    <label>
                      <span>{isAr ? 'الصف الدراسي' : 'Grade'}</span>
                      <input
                        type="text"
                        required
                        value={grade}
                        onChange={e => setGrade(e.target.value)}
                      />
                    </label>
                    <label>
                      <span>{isAr ? 'رمز الصف (اختياري — الافتراضي CHM-101A)' : 'Class Join Code'}</span>
                      <input
                        type="text"
                        value={joinCode}
                        onChange={e => setJoinCode(e.target.value.toUpperCase())}
                        placeholder="CHM-101A"
                      />
                    </label>
                  </div>
                </>
              )}

              <label>
                <span>
                  <Mail size={14} /> {isAr ? 'البريد الإلكتروني' : 'Email Address'}
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="student@school.edu"
                />
              </label>

              {studentTab !== 'recover' && (
                <label>
                  <span>
                    <Lock size={14} /> {isAr ? 'كلمة المرور (6 أحرف فأكثر)' : 'Password (6+ chars)'}
                  </span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </label>
              )}

              {(studentTab === 'register' || studentTab === 'recover') && (
                <label>
                  <span>
                    <KeyRound size={14} />{' '}
                    {isAr
                      ? 'عبارة استعادة سرية (تُستخدم عند نسيان كلمة المرور)'
                      : 'Secret Recovery Phrase'}
                  </span>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={recoveryPhrase}
                    onChange={e => setRecoveryPhrase(e.target.value)}
                    placeholder={isAr ? 'مثال: اسم مدرستي أو لوني المفضل' : 'e.g. favorite color or pet'}
                  />
                </label>
              )}

              {studentTab === 'recover' && (
                <label>
                  <span>
                    <Lock size={14} /> {isAr ? 'كلمة المرور الجديدة' : 'New Password'}
                  </span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </label>
              )}

              {studentTab === 'register' && (
                <div className="lms-avatar-picker-block">
                  <span>{isAr ? 'اختر شخصيتك الكرتونية' : 'Choose your 3D Cartoon Avatar'}</span>
                  <div className="lms-avatar-grid">
                    {STUDENT_AVATARS.map(av => (
                      <button
                        key={av.id}
                        type="button"
                        className={`lms-avatar-option ${avatarId === av.id ? 'selected' : ''}`}
                        onClick={() => setAvatarId(av.id)}
                      >
                        <img src={av.src} alt={isAr ? av.labelAr : av.labelEn} />
                        <span>{isAr ? av.labelAr : av.labelEn}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="lms-auth-actions">
                <button type="submit" className="lms-btn-primary" disabled={busy}>
                  {studentTab === 'login'
                    ? isAr
                      ? 'دخول إلى لوحتي'
                      : 'Sign In to Dashboard'
                    : studentTab === 'register'
                      ? isAr
                        ? 'إنشاء الحساب والبدء'
                        : 'Create Account & Start'
                      : isAr
                        ? 'تحديث كلمة المرور'
                        : 'Reset Password'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
