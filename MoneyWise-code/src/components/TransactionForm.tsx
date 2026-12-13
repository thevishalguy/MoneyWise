import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { categoriesForType } from '../types';
import type { FieldErrors, TransactionCategory, TransactionDraft, TransactionType } from '../types';
import { validateTransaction, hasErrors } from '../utils/validation';
import { dmyToISO, isoToDMY, todayISO } from '../utils/format';
import { Icon } from './ui/Icon';

interface TransactionFormProps {
  initial?: TransactionDraft;
  submitLabel: string;
  onSubmit: (draft: TransactionDraft) => void;
  onCancel?: () => void;
}

export function emptyDraft(): TransactionDraft {
  return { date: todayISO(), type: 'out', category: 'Food', amount: '', note: '' };
}

export function TransactionForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: TransactionFormProps): JSX.Element {
  const [draft, setDraft] = useState<TransactionDraft>(initial ?? emptyDraft());
  const [errors, setErrors] = useState<FieldErrors<TransactionDraft>>({});

  const set = <K extends keyof TransactionDraft>(field: K, value: TransactionDraft[K]): void => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // Switching money in/out swaps the available categories; snap to the first
  // valid one if the current category doesn't belong to the new type.
  const changeType = (type: TransactionType): void => {
    const allowed = categoriesForType(type);
    setDraft((prev) => ({
      ...prev,
      type,
      category: (allowed as readonly string[]).includes(prev.category) ? prev.category : allowed[0],
    }));
    setErrors((prev) => ({ ...prev, type: undefined, category: undefined }));
  };

  const handleSubmit = (event: FormEvent): void => {
    event.preventDefault();
    const fieldErrors = validateTransaction(draft);
    setErrors(fieldErrors);
    if (hasErrors(fieldErrors)) return;
    onSubmit(draft);
    if (!initial) setDraft(emptyDraft());
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-lg">
      {/* Type toggle */}
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-md text-light-on-surface-variant">Money in / out</span>
        <div className="grid grid-cols-2 gap-gutter-xs rounded-full bg-brand-charcoal p-gutter-xs">
          {(
            [
              { value: 'in', label: 'Received', icon: 'south_west' },
              { value: 'out', label: 'Spent', icon: 'north_east' },
            ] as { value: TransactionType; label: string; icon: string }[]
          ).map((option) => {
            const active = draft.type === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => changeType(option.value)}
                className={`inline-flex items-center justify-center gap-gutter-sm rounded-full py-gutter-sm font-label text-label-lg transition-colors duration-state-change ${
                  active
                    ? option.value === 'in'
                      ? 'bg-success text-on-success'
                      : 'bg-brand-coral text-on-brand-coral'
                    : 'text-on-brand-charcoal hover:bg-light-surface-container-highest/20'
                }`}
              >
                <Icon name={option.icon} className="text-title-md" />
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
        {/* Amount */}
        <Field label="Amount (₹)" error={errors.amount} htmlFor="txn-amount">
          <div className="flex items-center rounded-md bg-light-surface-container-lowest ring-1 ring-light-outline-variant focus-within:ring-2 focus-within:ring-light-primary transition-colors duration-state-change">
            <span className="pl-gutter-lg font-headline text-title-md text-light-on-surface-variant">₹</span>
            <input
              id="txn-amount"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={draft.amount}
              onChange={(e) => set('amount', e.target.value)}
              aria-invalid={Boolean(errors.amount)}
              placeholder="0"
              className="w-full bg-transparent px-gutter-sm py-gutter-md font-body text-body-md text-light-on-surface outline-none tabular-nums"
            />
          </div>
        </Field>

        {/* Date (dd/mm/yyyy) */}
        <Field label="Date (dd/mm/yyyy)" error={errors.date} htmlFor="txn-date">
          <DateField
            id="txn-date"
            valueISO={draft.date}
            invalid={Boolean(errors.date)}
            onChangeISO={(iso) => set('date', iso)}
          />
        </Field>
      </div>

      {/* Category */}
      <Field label="Category" error={errors.category} htmlFor="txn-category">
        <select
          id="txn-category"
          value={draft.category}
          onChange={(e) => set('category', e.target.value as TransactionCategory)}
          className="w-full rounded-md bg-light-surface-container-lowest px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface outline-none ring-1 ring-light-outline-variant focus:ring-2 focus:ring-light-primary transition-colors duration-state-change"
        >
          {categoriesForType(draft.type).map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </Field>

      {/* Note */}
      <Field label="Note (optional)" htmlFor="txn-note">
        <input
          id="txn-note"
          type="text"
          value={draft.note}
          maxLength={120}
          onChange={(e) => set('note', e.target.value)}
          placeholder="e.g. Canteen lunch"
          className="w-full rounded-md bg-light-surface-container-lowest px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface outline-none ring-1 ring-light-outline-variant focus:ring-2 focus:ring-light-primary transition-colors duration-state-change"
        />
      </Field>

      <div className="flex items-center gap-gutter-md">
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-brand-charcoal text-on-brand-charcoal px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <Icon name="check" className="text-title-md" />
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-full bg-brand-stone text-on-brand-stone px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-container-high"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
}

function Field({ label, htmlFor, error, children }: FieldProps): JSX.Element {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={htmlFor} className="font-label text-label-md text-light-on-surface-variant">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="font-body text-body-sm text-light-error">
          {error}
        </p>
      )}
    </div>
  );
}

interface DateFieldProps {
  id: string;
  valueISO: string;
  invalid: boolean;
  onChangeISO: (iso: string) => void;
}

/**
 * dd/mm/yyyy date entry. Keeps the model value in ISO (yyyy-mm-dd) while the
 * user sees and types dd/mm/yyyy; a calendar button opens the native picker.
 */
function DateField({ id, valueISO, invalid, onChangeISO }: DateFieldProps): JSX.Element {
  const [text, setText] = useState<string>(() => isoToDMY(valueISO));
  const focused = useRef(false);
  const nativeRef = useRef<HTMLInputElement>(null);

  // Reflect external changes (reset after add, or loading a row to edit) unless
  // the user is actively typing.
  useEffect(() => {
    if (!focused.current) setText(isoToDMY(valueISO));
  }, [valueISO]);

  const handleText = (raw: string): void => {
    const digits = raw.replace(/\D/g, '').slice(0, 8);
    let formatted = digits;
    if (digits.length > 4) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    } else if (digits.length > 2) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    setText(formatted);
    onChangeISO(dmyToISO(formatted) ?? '');
  };

  const openPicker = (): void => {
    const el = nativeRef.current;
    if (!el) return;
    try {
      el.showPicker();
    } catch {
      el.focus();
    }
  };

  return (
    <div
      className={`relative flex items-center rounded-md bg-light-surface-container-lowest ring-1 focus-within:ring-2 focus-within:ring-light-primary transition-colors duration-state-change ${
        invalid ? 'ring-light-error' : 'ring-light-outline-variant'
      }`}
    >
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={text}
        placeholder="dd/mm/yyyy"
        maxLength={10}
        aria-invalid={invalid}
        onFocus={() => {
          focused.current = true;
        }}
        onBlur={() => {
          focused.current = false;
        }}
        onChange={(e) => handleText(e.target.value)}
        className="w-full bg-transparent px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface outline-none tabular-nums"
      />
      <button
        type="button"
        onClick={openPicker}
        aria-label="Open calendar"
        className="shrink-0 inline-flex items-center justify-center w-10 h-10 mr-gutter-xs rounded-full text-light-on-surface-variant transition-colors duration-state-change hover:bg-brand-stone"
      >
        <Icon name="calendar_today" className="text-title-md" />
      </button>
      {/* Hidden native picker, driven by the calendar button. */}
      <input
        ref={nativeRef}
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        value={valueISO}
        onChange={(e) => {
          onChangeISO(e.target.value);
          setText(isoToDMY(e.target.value));
        }}
        className="sr-only absolute right-2 bottom-0"
      />
    </div>
  );
}
