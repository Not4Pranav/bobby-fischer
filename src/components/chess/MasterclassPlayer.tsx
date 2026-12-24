'use client';

import { useEffect, useMemo, useState } from 'react';
import { MASTERCLASS_COURSES, courseById } from '@/data/masterclass';
import { readLocal, writeLocal } from '@/features/chess/storage';
import { DAY_MS, intervalDays } from '@/features/train/schedule';
import type { ChallengeAttempt } from './HistoricalChallenge';
import LessonBoard from './LessonBoard';

const STORAGE_KEY = 'fischer-masterclass-v1';

interface StepProgress {
  done: boolean;
  correct: boolean;
  box: number;
  due: number | null;
}

type ProgressMap = Record<string, StepProgress>;

function completedCount(courseId: string, progress: ProgressMap): number {
  const course = courseById(courseId);
  if (!course) return 0;
  return course.steps.filter((step) => progress[step.id]?.done).length;
}

export default function MasterclassPlayer() {
  const [progress, setProgress] = useState<ProgressMap>({});
  const [hydrated, setHydrated] = useState(false);
  const [courseId, setCourseId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setProgress(readLocal<ProgressMap>(STORAGE_KEY, {}));
    setHydrated(true);
  }, []);

  const course = courseId ? courseById(courseId) ?? null : null;
  const step = course ? course.steps[Math.min(stepIndex, course.steps.length - 1)] : null;

  const dueCount = useMemo(() => {
    const now = Date.now();
    return Object.values(progress).filter((entry) => entry.done && entry.due !== null && entry.due <= now).length;
  }, [progress]);

  const save = (next: ProgressMap) => {
    setProgress(next);
    writeLocal(STORAGE_KEY, next);
  };

  const openCourse = (id: string) => {
    const nextCourse = courseById(id);
    if (!nextCourse) return;
    const firstIncomplete = nextCourse.steps.findIndex((entry) => !progress[entry.id]?.done);
    setCourseId(id);
    setStepIndex(firstIncomplete >= 0 ? firstIncomplete : 0);
    setFeedback(null);
  };

  const handleAttempt = (attempt: ChallengeAttempt) => {
    if (!step) return;
    const now = Date.now();
    const previous = progress[step.id];
    const box = attempt.correct ? Math.min((previous?.box ?? 0) + 1, 2) : 0;
    const next: ProgressMap = {
      ...progress,
      [step.id]: {
        done: attempt.correct || previous?.done === true,
        correct: attempt.correct,
        box,
        due: attempt.correct ? now + intervalDays(box === 0 ? 1 : box) * DAY_MS : now,
      },
    };
    save(next);
    setFeedback(
      attempt.correct
        ? `Correct — ${attempt.san ?? 'the recorded move'} matches the score. Progress saved on this device.`
        : 'Not quite — the recorded move is shown in the answer panel above. Saved for review; the position will come back.',
    );
  };

  if (!hydrated) {
    return (
      <div className="center-state" role="status">
        Reading local progress
      </div>
    );
  }

  if (!course || !step) {
    return (
      <div>
        <div className="challenge-history" style={{ marginBottom: 20 }}>
          <span>{MASTERCLASS_COURSES.length} courses</span>
          <span>{MASTERCLASS_COURSES.reduce((total, entry) => total + entry.steps.length, 0)} steps</span>
          <span>{dueCount} review{dueCount === 1 ? '' : 's'} due</span>
          <span>Progress stored on this device only</span>
        </div>
        <div className="course-grid">
          {MASTERCLASS_COURSES.map((entry) => {
            const done = completedCount(entry.id, progress);
            const share = Math.round((done / entry.steps.length) * 100);
            return (
              <article key={entry.id} className="course-card">
                <p className="eyebrow" style={{ margin: 0 }}>
                  {entry.level}
                </p>
                <h3>{entry.title}</h3>
                <p className="small">{entry.summary}</p>
                <div className="course-progress" aria-hidden="true">
                  <span style={{ width: `${share}%` }} />
                </div>
                <p className="footnote" style={{ margin: 0 }}>
                  {done} of {entry.steps.length} steps complete ({share}%)
                </p>
                <div className="study-actions">
                  <button type="button" className="control-button is-primary" onClick={() => openCourse(entry.id)}>
                    {done > 0 ? 'Continue the course' : 'Start the course'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  const doneInCourse = completedCount(course.id, progress);
  const share = Math.round((doneInCourse / course.steps.length) * 100);

  return (
    <div className="lesson-panel">
      <div className="section-head" style={{ marginBottom: 10 }}>
        <div>
          <p className="eyebrow" style={{ margin: 0 }}>
            {course.title}
          </p>
          <h2 className="section-title small-title">{step.title}</h2>
        </div>
        <p className="small" style={{ margin: 0 }}>
          Step {stepIndex + 1} of {course.steps.length} · {doneInCourse} complete · {share}%
        </p>
      </div>
      <p className="small">{step.note}</p>
      <div className="lesson-steps" role="group" aria-label="Lesson steps">
        {course.steps.map((entry, index) => {
          const entryProgress = progress[entry.id];
          const state = index === stepIndex ? 'is-current' : entryProgress?.done ? 'is-done' : '';
          return (
            <button
              key={entry.id}
              type="button"
              className={`lesson-step-dot ${state}`}
              aria-current={index === stepIndex ? 'step' : undefined}
              aria-label={`Step ${index + 1}: ${entry.title}${entryProgress?.done ? ' (complete)' : ''}`}
              onClick={() => {
                setStepIndex(index);
                setFeedback(null);
              }}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      {feedback ? (
        <div className="train-feedback" role="status" style={{ marginBottom: 14 }}>
          {feedback}
        </div>
      ) : null}

      <LessonBoard key={`${course.id}:${step.id}`} step={step} onAttempt={handleAttempt} />

      <div className="study-actions" style={{ marginTop: 16 }}>
        <button
          type="button"
          className="control-button"
          disabled={stepIndex === 0}
          onClick={() => {
            setStepIndex((index) => Math.max(0, index - 1));
            setFeedback(null);
          }}
        >
          ← Previous step
        </button>
        <button
          type="button"
          className="control-button is-primary"
          disabled={stepIndex >= course.steps.length - 1}
          onClick={() => {
            setStepIndex((index) => Math.min(course.steps.length - 1, index + 1));
            setFeedback(null);
          }}
        >
          Next step →
        </button>
        <button
          type="button"
          className="control-button"
          onClick={() => {
            setCourseId(null);
            setFeedback(null);
          }}
        >
          All courses
        </button>
      </div>
    </div>
  );
}
