import type { FinanceStats } from '../types';
import { Icon } from './ui/Icon';
import { useAiCoach } from '../hooks/useAiCoach';

interface MoneyCoachProps {
  stats: FinanceStats;
}

export function MoneyCoach({ stats }: MoneyCoachProps): JSX.Element {
  const coach = useAiCoach();
  const { resolved } = coach;
  const tips = stats.coachTips;

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* AI coach */}
      <div className="rounded-2xl bg-brand-lavender/30 ring-1 ring-brand-lavender/40 p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-charcoal text-on-brand-charcoal shrink-0">
            <Icon name="auto_awesome" className="text-title-md" />
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-lg">money coach</span>
          </div>
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Sends your spending totals and category breakdown (no names) to the coach for concrete
          ways to cut back.
        </p>

        {/* Generate + results */}
        <div className="flex flex-wrap items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => void coach.generate(stats)}
            disabled={!resolved.hasKey || coach.status === 'loading'}
            className="inline-flex items-center gap-gutter-sm rounded-full bg-brand-charcoal text-on-brand-charcoal px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Icon
              name={coach.status === 'loading' ? 'progress_activity' : 'insights'}
              className={`text-title-md ${coach.status === 'loading' ? 'animate-spin' : ''}`}
            />
            {coach.status === 'loading' ? 'Analysing…' : 'Analyse my spending'}
          </button>
          {!resolved.hasKey && (
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Paste a key into <span className="font-mono">apikey.env.txt</span> and reload.
            </span>
          )}
        </div>

        {coach.status === 'error' && coach.error && (
          <p
            role="alert"
            className="font-body text-body-sm text-light-on-error-container bg-light-error-container rounded-lg px-gutter-md py-gutter-sm"
          >
            {coach.error}
          </p>
        )}

        {coach.status === 'done' && coach.tips.length > 0 && (
          <ul className="flex flex-col gap-gutter-sm">
            {coach.tips.map((tip, i) => (
              <li
                key={`${tip.title}-${i}`}
                className="flex items-start gap-gutter-md rounded-xl bg-light-surface-container-lowest p-gutter-md"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-brand-lavender text-on-brand-lavender shrink-0">
                  <Icon name="lightbulb" className="text-title-md" />
                </span>
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-label text-label-md">{tip.title}</span>
                  <span className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {tip.message}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Built-in, offline tips */}
      <div className="flex flex-col gap-gutter-md">
        <h3 className="font-label text-label-lg text-light-on-surface">Quick tips</h3>
        {tips.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant">
            Log a few spends and your coach will share tailored tips here — no API key needed.
          </p>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {tips.map((tip) => (
              <li
                key={tip.id}
                className="flex items-start gap-gutter-md rounded-xl bg-brand-stone text-on-brand-stone p-gutter-lg"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-charcoal text-on-brand-charcoal shrink-0">
                  <Icon name={tip.icon} className="text-title-md" />
                </span>
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-label text-label-lg">{tip.title}</span>
                  <span className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {tip.message}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
