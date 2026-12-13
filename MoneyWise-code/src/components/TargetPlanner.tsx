import { useState } from 'react';
import type { FormEvent } from 'react';
import type { FieldErrors, SavingsTarget } from '../types';
import { computeGoalProgress } from '../utils/stats';
import { validateGoal, hasErrors } from '../utils/validation';
import type { GoalInput } from '../utils/validation';
import { formatDate, formatINR, todayISO } from '../utils/format';
import { Icon } from './ui/Icon';

interface TargetPlannerProps {
  target: SavingsTarget | null;
  /** Current balance — what the student has saved toward the target. */
  balance: number;
  onSave: (target: SavingsTarget) => void;
  onClear: () => void;
}

interface TargetForm {
  label: string;
  amount: string;
  date: string;
}

export function TargetPlanner({ target, balance, onSave, onClear }: TargetPlannerProps): JSX.Element {
  const [editing, setEditing] = useState(!target);
  const [form, setForm] = useState<TargetForm>({
    label: target?.label ?? '',
    amount: target ? String(target.amount) : '',
    date: target?.targetDate ?? '',
  });
  const [errors, setErrors] = useState<FieldErrors<GoalInput>>({});

  // Reuse the goal-progress maths: the "daily needed" figure is exactly what
  // this planner is about.
  const plan = target
    ? computeGoalProgress({ targetAmount: target.amount, targetDate: target.targetDate }, balance)
    : null;
  const weeklyNeeded = plan ? plan.dailyNeeded * 7 : 0;

  const handleSubmit = (event: FormEvent): void => {
    event.preventDefault();
    const fieldErrors = validateGoal({ targetAmount: form.amount, targetDate: form.date });
    setErrors(fieldErrors);
    if (hasErrors(fieldErrors)) return;
    onSave({
      label: form.label.trim() || 'My target',
      amount: Number(form.amount),
      targetDate: form.date,
    });
    setEditing(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {plan && target && !editing && (
        <>
          {/* Hero — the daily savings figure */}
          <div className="rounded-2xl bg-brand-charcoal text-on-brand-charcoal p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-md">
              <span className="font-label text-label-md opacity-80">
                {plan.reached ? 'Target reached' : `Saving for ${target.label}`}
              </span>
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-lavender text-on-brand-lavender shrink-0">
                <Icon name={plan.reached ? 'check' : 'savings'} className="text-title-md" />
              </span>
            </div>

            {plan.reached ? (
              <>
                <span className="font-headline text-headline-md">
                  You've saved enough for {target.label}! 🎉
                </span>
                <span className="font-body text-body-md opacity-90 tabular-nums">
                  {formatINR(plan.currentBalance)} saved · target {formatINR(plan.targetAmount)}.
                </span>
              </>
            ) : plan.overdue ? (
              <>
                <span className="font-headline text-headline-md tabular-nums">
                  {formatINR(plan.remaining)} to go
                </span>
                <span className="font-body text-body-md opacity-90">
                  The {formatDate(plan.targetDate)} deadline has passed — set a new date to get a
                  fresh daily plan.
                </span>
              </>
            ) : plan.daysRemaining <= 0 ? (
              <>
                <span className="font-headline text-headline-lg tabular-nums leading-none">
                  {formatINR(plan.remaining)}
                </span>
                <span className="font-body text-body-md opacity-90">
                  Target date is today — {formatINR(plan.remaining)} still to go.
                </span>
              </>
            ) : (
              <>
                <div className="flex items-end gap-gutter-sm">
                  <span className="font-headline text-display-lg-mobile tabular-nums leading-none">
                    {formatINR(plan.dailyNeeded)}
                  </span>
                  <span className="font-label text-title-md opacity-80 pb-1">/ day</span>
                </div>
                <span className="font-body text-body-md opacity-90">
                  to reach {target.label} ({formatINR(plan.targetAmount)}) by{' '}
                  {formatDate(plan.targetDate)} — {plan.daysRemaining}{' '}
                  {plan.daysRemaining === 1 ? 'day' : 'days'} left.
                </span>
                <div className="flex flex-wrap gap-gutter-sm pt-gutter-xs">
                  <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-highest/15 px-gutter-md py-gutter-xs font-label text-label-sm tabular-nums">
                    <Icon name="calendar_view_week" className="text-title-md" />≈ {formatINR(weeklyNeeded)} / week
                  </span>
                  <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-highest/15 px-gutter-md py-gutter-xs font-label text-label-sm tabular-nums">
                    <Icon name="account_balance_wallet" className="text-title-md" />
                    {formatINR(plan.currentBalance)} saved
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Progress toward the target */}
          <div className="flex flex-col gap-gutter-md rounded-xl bg-brand-lavender/35 p-gutter-lg">
            <div className="flex items-end justify-between gap-gutter-md">
              <div className="flex flex-col">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Saved so far
                </span>
                <span className="font-headline text-headline-md tabular-nums text-light-on-surface">
                  {formatINR(plan.currentBalance)}
                </span>
              </div>
              <div className="flex flex-col items-end">
                <span className="font-label text-label-md text-light-on-surface-variant">Target</span>
                <span className="font-headline text-title-md tabular-nums text-light-on-surface">
                  {formatINR(plan.targetAmount)}
                </span>
              </div>
            </div>

            <div
              className="h-3 rounded-full bg-light-surface-container-lowest overflow-hidden"
              role="progressbar"
              aria-valuenow={Math.round(plan.percent)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full rounded-full transition-all duration-surface-enter ${
                  plan.reached ? 'bg-success' : 'bg-brand-charcoal'
                }`}
                style={{ width: `${plan.percent}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm font-body text-body-sm text-light-on-surface-variant">
              <span className="tabular-nums font-label text-label-md text-light-on-surface">
                {Math.round(plan.percent)}% there
              </span>
              {plan.reached ? (
                <span className="inline-flex items-center gap-gutter-xs text-success font-label text-label-md">
                  <Icon name="check_circle" className="text-title-md" /> Complete
                </span>
              ) : (
                <span className="tabular-nums">{formatINR(plan.remaining)} to go</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-gutter-sm rounded-full bg-brand-stone text-on-brand-stone px-gutter-lg py-gutter-sm font-label text-label-md transition-colors duration-state-change hover:bg-light-surface-container-high"
            >
              <Icon name="edit" className="text-title-md" />
              Edit target
            </button>
            <button
              type="button"
              onClick={() => {
                onClear();
                setForm({ label: '', amount: '', date: '' });
                setEditing(true);
              }}
              className="inline-flex items-center gap-gutter-sm rounded-full bg-light-error-container text-light-on-error-container px-gutter-lg py-gutter-sm font-label text-label-md transition-colors duration-state-change hover:brightness-95"
            >
              <Icon name="delete" className="text-title-md" />
              Remove
            </button>
          </div>
        </>
      )}

      {editing && (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">
              What are you saving for?
            </span>
            <input
              type="text"
              value={form.label}
              onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
              placeholder="Headphones"
              maxLength={40}
              className="rounded-md bg-light-surface-container-lowest px-gutter-lg py-gutter-md font-body text-body-md outline-none ring-1 ring-light-outline-variant focus:ring-2 focus:ring-light-primary"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Target amount (₹)
              </span>
              <input
                type="number"
                min="0"
                step="1"
                value={form.amount}
                onChange={(e) => {
                  setForm((p) => ({ ...p, amount: e.target.value }));
                  setErrors((p) => ({ ...p, targetAmount: undefined }));
                }}
                placeholder="2000"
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
                Reach it by
              </span>
              <input
                type="date"
                min={todayISO()}
                value={form.date}
                onChange={(e) => {
                  setForm((p) => ({ ...p, date: e.target.value }));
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
              <Icon name="savings" className="text-title-md" />
              {target ? 'Update target' : 'Set target'}
            </button>
            {target && (
              <button
                type="button"
                onClick={() => {
                  setForm({
                    label: target.label,
                    amount: String(target.amount),
                    date: target.targetDate,
                  });
                  setErrors({});
                  setEditing(false);
                }}
                className="rounded-full bg-brand-stone text-on-brand-stone px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-container-high"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
