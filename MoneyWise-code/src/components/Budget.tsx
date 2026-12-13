import { useState } from 'react';
import type { FormEvent } from 'react';
import type { BudgetSettings, BudgetState, BudgetStatus, FieldErrors } from '../types';
import { validateBudget, hasErrors } from '../utils/validation';
import type { BudgetInput } from '../utils/validation';
import { formatINR } from '../utils/format';
import { Icon } from './ui/Icon';

interface BudgetProps {
  budget: BudgetSettings | null;
  status: BudgetStatus;
  onSave: (budget: BudgetSettings) => void;
}

const STATE_META: Record<BudgetState, { label: string; bar: string; chip: string; icon: string }> =
  {
    safe: {
      label: 'On track',
      bar: 'bg-success',
      chip: 'bg-success text-on-success',
      icon: 'check_circle',
    },
    warning: {
      label: 'Watch it',
      bar: 'bg-warning',
      chip: 'bg-warning text-on-warning',
      icon: 'running_with_errors',
    },
    exceeded: {
      label: 'Over budget',
      bar: 'bg-brand-coral',
      chip: 'bg-brand-coral text-on-brand-coral',
      icon: 'warning',
    },
    unset: { label: '', bar: '', chip: '', icon: '' },
  };

export function Budget({ budget, status, onSave }: BudgetProps): JSX.Element {
  const [editing, setEditing] = useState(!budget);
  const [input, setInput] = useState<BudgetInput>({
    monthlyLimit: budget ? String(budget.monthlyLimit) : '',
  });
  const [errors, setErrors] = useState<FieldErrors<BudgetInput>>({});

  const handleSubmit = (event: FormEvent): void => {
    event.preventDefault();
    const fieldErrors = validateBudget(input);
    setErrors(fieldErrors);
    if (hasErrors(fieldErrors)) return;
    onSave({ monthlyLimit: Number(input.monthlyLimit) });
    setEditing(false);
  };

  const meta = STATE_META[status.state];
  const width = Math.min(100, status.percent);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {status.configured && (
        <div className="flex flex-col gap-gutter-md rounded-xl bg-light-surface-container p-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Spent this month
              </span>
              <span className="font-headline text-headline-md tabular-nums text-light-on-surface">
                {formatINR(status.spentThisMonth)}
              </span>
            </div>
            <span
              className={`inline-flex items-center gap-gutter-xs rounded-full px-gutter-md py-gutter-xs font-label text-label-md ${meta.chip}`}
            >
              <Icon name={meta.icon} className="text-body-md" />
              {meta.label}
            </span>
          </div>

          <div className="h-3 rounded-full bg-light-surface-container-lowest overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-surface-enter ${meta.bar}`}
              style={{ width: `${width}%` }}
            />
          </div>

          <div className="flex items-center justify-between font-body text-body-sm text-light-on-surface-variant">
            <span className="tabular-nums">{Math.round(status.percent)}% of {formatINR(status.monthlyLimit)}</span>
            <span className="tabular-nums">
              {status.remaining >= 0
                ? `${formatINR(status.remaining)} left`
                : `${formatINR(-status.remaining)} over`}
            </span>
          </div>
        </div>
      )}

      {editing ? (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Monthly spending limit (₹)
            </span>
            <input
              type="number"
              min="0"
              step="1"
              value={input.monthlyLimit}
              onChange={(e) => {
                setInput({ monthlyLimit: e.target.value });
                setErrors({});
              }}
              placeholder="4000"
              className="rounded-md bg-light-surface-container-lowest px-gutter-lg py-gutter-md font-body text-body-md outline-none ring-1 ring-light-outline-variant focus:ring-2 focus:ring-light-primary tabular-nums"
            />
            {errors.monthlyLimit && (
              <span role="alert" className="font-body text-body-sm text-light-error">
                {errors.monthlyLimit}
              </span>
            )}
          </label>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="submit"
              className="inline-flex items-center gap-gutter-sm rounded-full bg-brand-charcoal text-on-brand-charcoal px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary"
            >
              <Icon name="check" className="text-title-md" />
              Save budget
            </button>
            {budget && (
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
          Update budget
        </button>
      )}
    </div>
  );
}
