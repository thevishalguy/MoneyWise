import { Icon } from './ui/Icon';

interface StreakProps {
  days: number;
}

export function Streak({ days }: StreakProps): JSX.Element {
  const active = days > 0;
  return (
    <div
      className={`flex items-center gap-gutter-lg rounded-xl p-gutter-lg ${
        active ? 'bg-brand-charcoal text-on-brand-charcoal' : 'bg-brand-stone text-on-brand-stone'
      }`}
    >
      <span
        className={`inline-flex items-center justify-center w-14 h-14 rounded-full shrink-0 ${
          active ? 'bg-brand-coral text-on-brand-coral' : 'bg-light-surface-container-lowest text-light-on-surface-variant'
        }`}
      >
        <Icon name="local_fire_department" className="text-headline-md" />
      </span>
      <div className="flex flex-col">
        <span className="font-headline text-headline-md tabular-nums">
          {days} {days === 1 ? 'day' : 'days'}
        </span>
        <span className="font-body text-body-md opacity-90">
          {active
            ? 'No-spend streak — keep it going!'
            : 'Spent today. Start a no-spend streak tomorrow.'}
        </span>
      </div>
    </div>
  );
}
