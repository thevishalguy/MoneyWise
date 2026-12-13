import type { CategoryBreakdownEntry } from '../types';
import { CATEGORY_COLORS } from '../utils/palette';
import { formatINR } from '../utils/format';
import { Icon } from './ui/Icon';

interface ChartsProps {
  breakdown: CategoryBreakdownEntry[];
  totalOut: number;
}

const SIZE = 180;
const STROKE = 28;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Donut (proportional) + horizontal bars (exact ₹) for spending by category. */
export function Charts({ breakdown, totalOut }: ChartsProps): JSX.Element {
  if (breakdown.length === 0 || totalOut <= 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-gutter-md py-section text-center">
        <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-brand-stone text-on-brand-stone">
          <Icon name="donut_large" className="text-headline-md" />
        </span>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-xs">
          No spending logged yet. Add a “Money out” entry to see your category
          breakdown here.
        </p>
      </div>
    );
  }

  // Build cumulative arc offsets for the donut.
  let offset = 0;
  const segments = breakdown.map((entry) => {
    const fraction = entry.total / totalOut;
    const dash = fraction * CIRCUMFERENCE;
    const seg = {
      entry,
      dash,
      gap: CIRCUMFERENCE - dash,
      dashOffset: -offset,
    };
    offset += dash;
    return seg;
  });

  const maxTotal = Math.max(...breakdown.map((b) => b.total));

  return (
    <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-gutter-xl items-center">
      {/* Donut */}
      <div className="relative mx-auto" style={{ width: SIZE, height: SIZE }}>
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label="Spending by category donut chart"
        >
          <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="#EEEDEA"
              strokeWidth={STROKE}
            />
            {segments.map((seg) => (
              <circle
                key={seg.entry.category}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={CATEGORY_COLORS[seg.entry.category]}
                strokeWidth={STROKE}
                strokeDasharray={`${seg.dash} ${seg.gap}`}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="butt"
              >
                <title>
                  {seg.entry.category}: {formatINR(seg.entry.total)} (
                  {Math.round(seg.entry.percent)}%)
                </title>
              </circle>
            ))}
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-label text-label-sm text-light-on-surface-variant">Spent</span>
          <span className="font-headline text-title-md tabular-nums text-light-on-surface">
            {formatINR(totalOut)}
          </span>
        </div>
      </div>

      {/* Bars with exact ₹ */}
      <ul className="flex flex-col gap-gutter-md w-full">
        {breakdown.map((entry) => (
          <li key={entry.category} className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-gutter-md">
              <span className="flex items-center gap-gutter-sm font-label text-label-md text-light-on-surface">
                <span
                  className="inline-block w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: CATEGORY_COLORS[entry.category] }}
                />
                {entry.category}
              </span>
              <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                {formatINR(entry.total)} · {Math.round(entry.percent)}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-brand-stone overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-surface-enter"
                style={{
                  width: `${maxTotal > 0 ? (entry.total / maxTotal) * 100 : 0}%`,
                  backgroundColor: CATEGORY_COLORS[entry.category],
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
