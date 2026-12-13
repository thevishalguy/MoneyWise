import { useState } from 'react';
import type { FormEvent } from 'react';
import type { FieldErrors, GoalProgress, SavingsGoal } from '../types';
import { validateGoal, hasErrors } from '../utils/validation';
import type { GoalInput } from '../utils/validation';
import { formatDate, formatINR, todayISO } from '../utils/format';
import { Icon } from './ui/Icon';

interface GoalTrackerProps {
  goal: SavingsGoal | null;
  progress: GoalProgress;
  onSave: (goal: SavingsGoal) => void;
}

export function GoalTracker({ goal, progress, onSave }: GoalTrackerProps): JSX.Element {
  const [editing, setEditing] = useState(!goal);
  const [input, setInput] = useState<GoalInput>({
    targetAmount: goal ? String(goal.targetAmount) : '',
    targetDate: goal ? goal.targetDate : '',
  });
  const [errors, setErrors] = useState<FieldErrors<GoalInput>>({});

  const handleSubmit = (event: FormEvent): void => {
    event.preventDefault();
    const fieldErrors = validateGoal(input);
    setErrors(fieldErrors);
    if (hasErrors(fieldErrors)) return;
    onSave({ targetAmount: Number(input.targetAmount), targetDate: input.targetDate });
    setEditing(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {progress.configured && (
        <div className="flex flex-col gap-gutter-md rounded-xl bg-brand-lavender/35 p-gutter-lg">
          <div className="flex items-end justify-between gap-gutter-md">
            <div className="flex flex-col">
              <span className="font-label text-label-md text-light-on-surface-variant">
                {progress.reached ? 'Goal reached' : 'Saved so far'}
              </span>
              <span className="font-headline text-headline-md tabular-nums text-light-on-surface">
                {formatINR(progress.currentBalance)}
              </span>
            </div>
            <div className="flex flex-col items-end">
              <span className="font-label text-label-md text-light-on-surface-variant">Target</span>
              <span className="font-headline text-title-md tabular-nums text-light-on-surface">
                {formatINR(progress.targetAmount)}
              </span>
            </div>
          </div>

          <div
            className="h-3 rounded-full bg-light-surface-container-lowest overflow-hidden"
            role="progressbar"
            aria-valuenow={Math.round(progress.percent)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`h-full rounded-full transition-all duration-surface-enter ${
                progress.reached ? 'bg-success' : 'bg-brand-charcoal'
              }`}
              style={{ width: `${progress.percent}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-sm font-body text-body-sm text-light-on-surface-variant">
            <span className="tabular-nums font-label text-label-md text-light-on-surface">
              {Math.round(progress.percent)}% there
            </span>
            {progress.reached ? (
              <span className="inline-flex items-center gap-gutter-xs text-success font-label text-label-md">
                <Icon name="check_circle" className="text-title-md" /> Complete
              </span>
            ) : (
              <span className="tabular-nums">{formatINR(progress.remaining)} to go</span>
            )}
          </div>

          {!progress.reached && (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {progress.overdue ? (
                <>Target date {formatDate(progress.targetDate)} has passed.</>
              ) : progress.daysRemaining > 0 ? (
                <>
                  Save{' '}
                  <span className="font-label text-label-md text-light-on-surface tabular-nums">
                    {formatINR(progress.dailyNeeded)}/day
                  </span>{' '}
                  to reach it by {formatDate(progress.targetDate)} ({progress.daysRemaining}{' '}
                  {progress.daysRemaining === 1 ? 'day' : 'days'} left).
                </>
              ) : (
                <>Target date is today — {formatINR(progress.remaining)} to go.</>
              )}
            </p>
          )}
        </div>
      )}

      {editing ? (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Target amount (₹)
              </span>
              <input
                type="number"
                min="0"
                step="1"
                value={input.targetAmount}
                onChange={(e) => {
                  setInput((p) => ({ ...p, targetAmount: e.target.value }));
                  setErrors((p) => ({ ...p, targetAmount: undefined }));
                }}
                placeholder="10000"
                className="rounded-md bg-light-surface-container-lowest px-gutter-lg py-gutter-md font-body text-body-md outline-none ring-1 ring-light-outline-variant focus:ring-2 focus:ring-light-primary tabular-nums"
              />
              {errors.targetAmount && (
                <span role="alert" className="font-body text-body-sm text-light-error">
                  {errors.targetAmount}
                </span>
              )}
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Target date
              </span>
              <input
                type="date"
                min={todayISO()}
                value={input.targetDate}
                onChange={(e) => {
                  setInput((p) => ({ ...p, targetDate: e.target.value }));
                  setErrors((p) => ({ ...p, targetDate: undefined }));
                }}
                className="rounded-md bg-light-surface-container-lowest px-gutter-lg py-gutter-md font-body text-body-md outline-none ring-1 ring-light-outline-variant focus:ring-2 focus:ring-light-primary"
              />
              {errors.targetDate && (
                <span role="alert" className="font-body text-body-sm text-light-error">
                  {errors.targetDate}
                </span>
              )}
            </label>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="submit"
              className="inline-flex items-center gap-gutter-sm rounded-full bg-brand-charcoal text-on-brand-charcoal px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary"
            >
              <Icon name="check" className="text-title-md" />
              Save goal
            </button>
            {goal && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-full bg-brand-stone text-on-brand-stone px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-container-high"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="inline-flex items-center gap-gutter-sm self-start rounded-full bg-brand-stone text-on-brand-stone px-gutter-lg py-gutter-sm font-label text-label-md transition-colors duration-state-change hover:bg-light-surface-container-high"
        >
          <Icon name="edit" className="text-title-md" />
          Update goal
        </button>
      )}
    </div>
  );
}
