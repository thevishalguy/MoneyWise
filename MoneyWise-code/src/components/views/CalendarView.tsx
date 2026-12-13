import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { FieldErrors, PromiseResult, PromiseStatus, Transaction, TransactionCategory } from '../../types';
import { SectionCard } from '../ui/SectionCard';
import { Calendar } from '../Calendar';
import type { DayMarker } from '../Calendar';
import { Charts } from '../Charts';
import { Icon } from '../ui/Icon';
import { EmptyState } from '../TransactionHistory';
import { CATEGORY_COLORS } from '../../utils/palette';
import { categoryBreakdown, transactionsOnDate } from '../../utils/stats';
import { validatePromise, hasErrors } from '../../utils/validation';
import { formatINR, formatLongDate, todayISO } from '../../utils/format';
import { isFutureISO } from '../../utils/calendar';

/** Promise-status → design-token hex, for days with a promise but no activity. */
const PROMISE_HEX: Record<PromiseStatus, string> = {
  pending: '#232323', // brand-charcoal
  kept: '#1F7A4C', // success
  broken: '#F24646', // brand-coral
};

interface CalendarViewProps {
  transactions: Transaction[];
  promiseResults: PromiseResult[];
  onSavePromise: (date: string, limit: number) => void;
  onDeletePromise: (id: string) => void;
}

export function CalendarView({
  transactions,
  promiseResults,
  onSavePromise,
  onDeletePromise,
}: CalendarViewProps): JSX.Element {
  const [month, setMonth] = useState<Date>(() => new Date());
  const [selectedIso, setSelectedIso] = useState<string>(() => todayISO());

  const markers = useMemo(() => {
    // Per-date category totals, so each active day can be coloured by its
    // dominant category.
    const totals = new Map<string, Map<TransactionCategory, number>>();
    for (const t of transactions) {
      const perDay = totals.get(t.date) ?? new Map<TransactionCategory, number>();
      perDay.set(t.category, (perDay.get(t.category) ?? 0) + t.amount);
      totals.set(t.date, perDay);
    }

    const map = new Map<string, DayMarker>();
    for (const t of transactions) {
      const existing = map.get(t.date);
      if (existing) existing.hasActivity = true;
      else map.set(t.date, { hasActivity: true });
    }
    for (const r of promiseResults) {
      const existing = map.get(r.promise.date);
      if (existing) existing.promiseStatus = r.status;
      else map.set(r.promise.date, { hasActivity: false, promiseStatus: r.status });
    }

    // Assign each date's colours. Transaction activity is coloured by its
    // dominant category; a promise is a separate activity coloured by its
    // status. A day can carry both.
    for (const [date, marker] of map) {
      const perDay = totals.get(date);
      if (perDay && perDay.size > 0) {
        let best: TransactionCategory | null = null;
        let bestAmount = -1;
        for (const [category, amount] of perDay) {
          if (amount > bestAmount) {
            bestAmount = amount;
            best = category;
          }
        }
        if (best) marker.activityColor = CATEGORY_COLORS[best];
      }
      if (marker.promiseStatus) {
        marker.promiseColor = PROMISE_HEX[marker.promiseStatus];
      }
    }
    return map;
  }, [transactions, promiseResults]);

  const dayTxns = useMemo(
    () =>
      transactionsOnDate(transactions, selectedIso).sort((a, b) => b.createdAt - a.createdAt),
    [transactions, selectedIso],
  );
  const dayIn = dayTxns.reduce((s, t) => (t.type === 'in' ? s + t.amount : s), 0);
  const dayOut = dayTxns.reduce((s, t) => (t.type === 'out' ? s + t.amount : s), 0);
  const dayBreakdown = useMemo(() => categoryBreakdown(dayTxns), [dayTxns]);

  const dayPromise = promiseResults.find((r) => r.promise.date === selectedIso) ?? null;
  const isFuture = isFutureISO(selectedIso);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-gutter-xl items-start">
      <SectionCard title="Calendar" icon="calendar_month">
        <Calendar
          month={month}
          selectedIso={selectedIso}
          markers={markers}
          onMonthChange={setMonth}
          onSelectDay={setSelectedIso}
        />
      </SectionCard>

      <SectionCard title={formatLongDate(selectedIso)} icon={isFuture ? 'event_upcoming' : 'history'}>
        {isFuture ? (
          <PromiseEditor
            key={selectedIso}
            selectedIso={selectedIso}
            result={dayPromise}
            onSave={onSavePromise}
            onDelete={onDeletePromise}
          />
        ) : (
          <DayDetail
            dayTxns={dayTxns}
            dayIn={dayIn}
            dayOut={dayOut}
            breakdown={dayBreakdown}
            result={dayPromise}
          />
        )}
      </SectionCard>
    </div>
  );
}

// ── Future day: keep-up promise ─────────────────────────────────────────────

interface PromiseEditorProps {
  selectedIso: string;
  result: PromiseResult | null;
  onSave: (date: string, limit: number) => void;
  onDelete: (id: string) => void;
}

function PromiseEditor({ selectedIso, result, onSave, onDelete }: PromiseEditorProps): JSX.Element {
  const [limit, setLimit] = useState<string>(result ? String(result.promise.limit) : '');
  const [errors, setErrors] = useState<FieldErrors<{ limit: string }>>({});
  const [justSaved, setJustSaved] = useState(false);

  const handleSubmit = (event: FormEvent): void => {
    event.preventDefault();
    const fieldErrors = validatePromise({ limit });
    setErrors(fieldErrors);
    if (hasErrors(fieldErrors)) return;
    onSave(selectedIso, Number(limit));
    setJustSaved(true);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex items-start gap-gutter-md rounded-xl bg-brand-lavender/35 p-gutter-lg">
        <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-charcoal text-on-brand-charcoal shrink-0">
          <Icon name="handshake" className="text-title-md" />
        </span>
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-light-on-surface">Make a keep-up promise</span>
          <span className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Plan a spending limit for this day. Keep it and you earn the Promise keeper badge — go
            over and you'll get a gentle nudge.
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            I'll spend at most (₹)
          </span>
          <div className="flex items-center rounded-md bg-light-surface-container-lowest ring-1 ring-light-outline-variant focus-within:ring-2 focus-within:ring-light-primary transition-colors duration-state-change">
            <span className="pl-gutter-lg font-headline text-title-md text-light-on-surface-variant">₹</span>
            <input
              type="number"
              min="0"
              step="1"
              value={limit}
              onChange={(e) => {
                setLimit(e.target.value);
                setErrors({});
                setJustSaved(false);
              }}
              placeholder="1000"
              className="w-full bg-transparent px-gutter-sm py-gutter-md font-body text-body-md text-light-on-surface outline-none tabular-nums"
            />
          </div>
          {errors.limit && (
            <span role="alert" className="font-body text-body-sm text-light-error">
              {errors.limit}
            </span>
          )}
        </label>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="submit"
            className="inline-flex items-center gap-gutter-sm rounded-full bg-brand-charcoal text-on-brand-charcoal px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary"
          >
            <Icon name="check" className="text-title-md" />
            {result ? 'Update promise' : 'Make promise'}
          </button>
          {result && (
            <button
              type="button"
              onClick={() => onDelete(result.promise.id)}
              className="inline-flex items-center gap-gutter-sm rounded-full bg-light-error-container text-light-on-error-container px-gutter-lg py-gutter-md font-label text-label-md transition-colors duration-state-change hover:brightness-95"
            >
              <Icon name="delete" className="text-title-md" />
              Remove
            </button>
          )}
        </div>

        {justSaved && (
          <p className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-success">
            <Icon name="check_circle" className="text-title-md" />
            Promise saved. We'll check in after this day.
          </p>
        )}
      </form>
    </div>
  );
}

// ── Past / today: history + charts + promise outcome ────────────────────────

interface DayDetailProps {
  dayTxns: Transaction[];
  dayIn: number;
  dayOut: number;
  breakdown: ReturnType<typeof categoryBreakdown>;
  result: PromiseResult | null;
}

function DayDetail({ dayTxns, dayIn, dayOut, breakdown, result }: DayDetailProps): JSX.Element {
  return (
    <div className="flex flex-col gap-gutter-lg">
      {result && result.status !== 'pending' && (
        <div
          className={`flex items-start gap-gutter-md rounded-xl p-gutter-lg ${
            result.status === 'kept'
              ? 'bg-success text-on-success'
              : 'bg-brand-coral text-on-brand-coral'
          }`}
        >
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest/20 shrink-0">
            <Icon name={result.status === 'kept' ? 'verified' : 'heart_broken'} className="text-title-md" />
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg">
              {result.status === 'kept' ? 'Promise kept 🎉' : 'Promise broken'}
            </span>
            <span className="font-body text-body-md text-pretty">
              Planned under {formatINR(result.promise.limit)} · spent {formatINR(result.actualSpent)}
              {result.status === 'kept' ? ' — badge earned.' : '.'}
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-gutter-md">
        <div className="rounded-xl bg-success text-on-success p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md opacity-90">Received</span>
          <span className="font-headline text-headline-sm tabular-nums">{formatINR(dayIn)}</span>
        </div>
        <div className="rounded-xl bg-brand-coral text-on-brand-coral p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md opacity-90">Spent</span>
          <span className="font-headline text-headline-sm tabular-nums">{formatINR(dayOut)}</span>
        </div>
      </div>

      {dayTxns.length === 0 ? (
        <EmptyState
          icon="event_available"
          title="Nothing logged"
          message="No money came in or went out on this day."
        />
      ) : (
        <>
          {dayOut > 0 && (
            <div className="rounded-xl bg-light-surface-container p-gutter-lg">
              <Charts breakdown={breakdown} totalOut={dayOut} />
            </div>
          )}

          <ul className="flex flex-col gap-gutter-sm">
            {dayTxns.map((t) => {
              const incoming = t.type === 'in';
              return (
                <li
                  key={t.id}
                  className="flex items-center gap-gutter-md rounded-xl bg-light-surface-container-lowest p-gutter-md"
                >
                  <span
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0 text-light-surface-container-lowest"
                    style={{ backgroundColor: CATEGORY_COLORS[t.category] }}
                    aria-hidden="true"
                  >
                    <Icon name={incoming ? 'south_west' : 'north_east'} className="text-title-md" />
                  </span>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="font-label text-label-md text-light-on-surface truncate">
                      {t.note && t.note.length > 0 ? t.note : t.category}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {t.category}
                    </span>
                  </div>
                  <span
                    className={`font-headline text-title-md tabular-nums shrink-0 ${
                      incoming ? 'text-success' : 'text-light-on-surface'
                    }`}
                  >
                    {incoming ? '+' : '−'}
                    {formatINR(t.amount)}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
