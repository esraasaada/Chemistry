import React from 'react';
import { BookOpen, Check, CheckCircle2, FlaskConical } from 'lucide-react';
import type { Lang } from './tutorScience';
import type { PathwayStage } from './pathwayState';

interface PathwayStageBarProps {
  lessonTitle?: string;
  currentStage: PathwayStage;
  completedStages?: Partial<Record<PathwayStage, boolean>>;
  lang: Lang;
  onSelectStage?: (stage: PathwayStage) => void;
}

export function PathwayStageBar({
  lessonTitle,
  currentStage,
  completedStages = {},
  lang,
  onSelectStage,
}: PathwayStageBarProps) {
  const isAr = lang === 'ar';

  const stages: {
    id: PathwayStage;
    num: string;
    labelAr: string;
    labelEn: string;
    icon: typeof BookOpen;
  }[] = [
    { id: 'learn', num: '1', labelAr: 'تعلّم', labelEn: 'Learn', icon: BookOpen },
    { id: 'try', num: '2', labelAr: 'جرّب', labelEn: 'Try', icon: FlaskConical },
    { id: 'check', num: '3', labelAr: 'تحقّق من فهمك', labelEn: 'Check Your Understanding', icon: CheckCircle2 },
  ];

  const isStageDone = (stage: PathwayStage) => {
    if (completedStages[stage]) return true;
    if (stage === 'learn' && (currentStage === 'try' || currentStage === 'check')) return true;
    if (stage === 'try' && currentStage === 'check') return true;
    return false;
  };

  return (
    <nav
      className="pathway-stage-bar"
      dir={isAr ? 'rtl' : 'ltr'}
      aria-label={isAr ? 'مراحل المسار التعليمي' : 'Learning pathway stages'}
    >
      {lessonTitle && (
        <div className="pathway-stage-context">
          <span className="pathway-stage-kicker">{isAr ? 'مسار التعلّم:' : 'Pathway:'}</span>
          <strong>{lessonTitle}</strong>
        </div>
      )}

      <ol className="pathway-stage-steps">
        {stages.map((s, idx) => {
          const isCurrent = currentStage === s.id;
          const isDone = isStageDone(s.id);
          const Icon = s.icon;
          const clickable = Boolean(onSelectStage) && !isCurrent;

          return (
            <React.Fragment key={s.id}>
              <li
                className={[
                  'pathway-stage-pill',
                  isCurrent ? 'current' : '',
                  isDone ? 'completed' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-current={isCurrent ? 'step' : undefined}
              >
                {clickable ? (
                  <button
                    type="button"
                    className="pathway-stage-btn"
                    onClick={() => onSelectStage?.(s.id)}
                  >
                    <span className="pathway-stage-badge" aria-hidden="true">
                      {isDone && !isCurrent ? <Check size={13} strokeWidth={3} /> : s.num}
                    </span>
                    <Icon size={15} aria-hidden="true" />
                    <span>{isAr ? s.labelAr : s.labelEn}</span>
                  </button>
                ) : (
                  <div className="pathway-stage-btn static">
                    <span className="pathway-stage-badge" aria-hidden="true">
                      {isDone && !isCurrent ? <Check size={13} strokeWidth={3} /> : s.num}
                    </span>
                    <Icon size={15} aria-hidden="true" />
                    <span>{isAr ? s.labelAr : s.labelEn}</span>
                  </div>
                )}
              </li>
              {idx < stages.length - 1 && (
                <li className="pathway-stage-connector" aria-hidden="true">
                  {isAr ? '←' : '→'}
                </li>
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
