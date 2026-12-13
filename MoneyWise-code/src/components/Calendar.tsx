import type { PromiseStatus } from '../types';
import { buildMonthGrid, WEEKDAY_INITIALS, addMonths } from '../utils/calendar';
import { formatMonthYear } from '../utils/format';
import { Icon } from './ui/Icon';

export interface DayMarker {
  hasActivity: boolean;
  promiseStatus?: PromiseStatus;
  /** Category colour for the date's transaction activity. */
  activityColor?: string;
  /** Status colour for a promise on the date. */
  promiseColor?: string;
}

interface CalendarProps {
  month: Date;
  selectedIso: string;
  markers: Map<string, DayMarker>;
  onMonthChange: (month: Date) => void;
  onSelectDay: (iso: string) => void;
}

export function Calendar({
  month,
  selectedIso,
  markers,
  onMonthChange,
  onSelectDay,
}: CalendarProps): JSX.Element {
  const cells = buildMonthGrid(month);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between gap-gutter-md">
        <h3 className="font-headline text-headline-sm text-light-on-surface">
          {formatMonthYear(month)}
        </h3>
        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => onMonthChange(addMonths(month, -1))}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-stone text-on-brand-stone transition-colors duration-state-change hover:bg-light-surface-container-high"
          >
            <Icon name="chevron_left" className="text-title-md" />
          </button>
          <button
            type="button"
            onClick={() => onMonthChange(new Date())}
            className="rounded-full bg-brand-stone text-on-brand-stone px-gutter-md py-gutter-xs font-label text-label-md transition-colors duration-state-change hover:bg-light-surface-container-high"
          >
            Today
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => onMonthChange(addMonths(month, 1))}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-stone text-on-brand-stone transition-colors duration-state-change hover:bg-light-surface-container-high"
          >
            <Icon name="chevron_right" className="text-title-md" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-gutter-xs">
        {WEEKDAY_INITIALS.map((d, i) => (
          <span
            key={`${d}-${i}`}
            className="text-center font-label text-label-sm text-light-on-surface-variant py-gutter-xs"
          >
            {d}
          </span>
        ))}

        {cells.map((cell) => {
          const marker = markers.get(cell.iso);
          const selected = cell.iso === selectedIso;
          // The circle is filled with the transaction (category) colour when
          // there is spending/income that day, otherwise with the promise
          // colour. When a day has both, the promise shows as a ring hugging
          // the category-filled circle, so it reads as a second activity.
          const fill = marker?.activityColor ?? marker?.promiseColor;
          const promiseRing =
            marker?.activityColor && marker?.promiseColor ? marker.promiseColor : undefined;
          return (
            <button
              key={cell.iso}
              type="button"
              aria-pressed={selected}
              aria-label={cell.iso}
              onClick={() => onSelectDay(cell.iso)}
              className={`flex items-center justify-center aspect-square rounded-lg font-label text-label-md tabular-nums transition-colors duration-state-change ${
                selected
                  ? fill
                    ? 'ring-2 ring-brand-charcoal text-light-on-surface'
                    : 'bg-brand-lavender text-on-brand-lavender'
                  : cell.inCurrentMonth
                    ? 'text-light-on-surface hover:bg-brand-stone'
                    : 'text-light-on-surface-variant/40 hover:bg-brand-stone/60'
              } ${cell.isToday && !selected ? 'ring-1 ring-brand-charcoal' : ''}`}
            >
              {fill ? (
                <span
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-surface-container-lowest"
                  style={
                    promiseRing
                      ? { backgroundColor: fill, boxShadow: `0 0 0 2px ${promiseRing}` }
                      : { backgroundColor: fill }
                  }
                >
                  {cell.day}
                </span>
              ) : (
                <span>{cell.day}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-gutter-md font-body text-body-sm text-light-on-surface-variant">
        <Legend dotClass="bg-brand-lavender" label="Activity (by category)" />
        <Legend dotClass="bg-brand-charcoal" label="Promise pending" />
        <Legend dotClass="bg-success" label="Kept" />
        <Legend dotClass="bg-brand-coral" label="Broken" />
      </div>
    </div>
  );
}

function Legend({ dotClass, label }: { dotClass: string; label: string }): JSX.Element {
  return (
    <span className="inline-flex items-center gap-gutter-xs">
      <span className={`block w-2 h-2 rounded-full ${dotClass}`} />
      {label}
    </span>
  );
}
