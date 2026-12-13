import { Icon } from './Icon';

type Accent = 'neutral' | 'lavender' | 'coral' | 'charcoal' | 'success';

interface StatCardProps {
  label: string;
  value: string;
  icon: string;
  accent?: Accent;
  hint?: string;
}

const ACCENT: Record<Accent, { card: string; chip: string }> = {
  neutral: {
    card: 'bg-light-surface-container-lowest text-light-on-surface',
    chip: 'bg-brand-stone text-on-brand-stone',
  },
  lavender: {
    card: 'bg-brand-lavender text-on-brand-lavender',
    chip: 'bg-brand-charcoal text-on-brand-charcoal',
  },
  coral: {
    card: 'bg-brand-coral text-on-brand-coral',
    chip: 'bg-light-surface-container-lowest text-brand-coral',
  },
  charcoal: {
    card: 'bg-brand-charcoal text-on-brand-charcoal',
    chip: 'bg-brand-lavender text-on-brand-lavender',
  },
  success: {
    card: 'bg-success text-on-success',
    chip: 'bg-light-surface-container-lowest text-success',
  },
};

export function StatCard({
  label,
  value,
  icon,
  accent = 'neutral',
  hint,
}: StatCardProps): JSX.Element {
  const style = ACCENT[accent];
  return (
    <div className={`rounded-xl p-gutter-xl flex flex-col gap-gutter-md ${style.card}`}>
      <div className="flex items-center justify-between gap-gutter-md">
        <span className="font-label text-label-md opacity-90">{label}</span>
        <span className={`inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0 ${style.chip}`}>
          <Icon name={icon} className="text-title-md" />
        </span>
      </div>
      <span className="font-headline text-display-lg-mobile tabular-nums">{value}</span>
      {hint && <span className="font-body text-body-sm opacity-90">{hint}</span>}
    </div>
  );
}
