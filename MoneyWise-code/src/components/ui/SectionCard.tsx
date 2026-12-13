import type { ReactNode } from 'react';
import { Icon } from './Icon';

interface SectionCardProps {
  title: string;
  icon?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Warm-stone surface card with a titled header. */
export function SectionCard({
  title,
  icon,
  action,
  children,
  className,
}: SectionCardProps): JSX.Element {
  return (
    <section
      className={`rounded-xl bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg ${className ?? ''}`}
    >
      <header className="flex items-center justify-between gap-gutter-md">
        <h2 className="flex items-center gap-gutter-sm font-headline text-headline-sm text-light-on-surface">
          {icon && (
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-brand-stone text-on-brand-stone shrink-0">
              <Icon name={icon} className="text-title-md" />
            </span>
          )}
          {title}
        </h2>
        {action}
      </header>
      {children}
    </section>
  );
}
