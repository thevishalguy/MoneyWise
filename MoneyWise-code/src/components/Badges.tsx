import type { Badge } from '../types';
import { Icon } from './ui/Icon';

interface BadgesProps {
  badges: Badge[];
}

export function Badges({ badges }: BadgesProps): JSX.Element {
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <p className="font-body text-body-md text-light-on-surface-variant">
        <span className="font-headline text-title-md text-light-on-surface tabular-nums">
          {unlockedCount}
        </span>{' '}
        of {badges.length} badges unlocked
      </p>
      <ul className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md">
        {badges.map((badge) => (
          <li
            key={badge.id}
            className={`flex flex-col items-center text-center gap-gutter-xs rounded-xl p-gutter-lg transition-colors duration-state-change ${
              badge.unlocked
                ? 'bg-brand-lavender text-on-brand-lavender'
                : 'bg-brand-stone text-on-brand-stone opacity-60'
            }`}
            title={badge.description}
          >
            <span
              className={`inline-flex items-center justify-center w-11 h-11 rounded-full shrink-0 ${
                badge.unlocked
                  ? 'bg-brand-charcoal text-on-brand-charcoal'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant'
              }`}
            >
              <Icon name={badge.unlocked ? badge.icon : 'lock'} className="text-headline-sm" />
            </span>
            <span className="font-label text-label-md">{badge.label}</span>
            <span className="font-body text-body-sm leading-tight">{badge.description}</span>
            <div
              aria-hidden="true"
              className="mt-gutter-xs w-full h-1.5 rounded-full bg-black/10 overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-brand-charcoal transition-[width] duration-state-change"
                style={{ width: `${Math.round(Math.max(0, Math.min(1, badge.progress)) * 100)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
