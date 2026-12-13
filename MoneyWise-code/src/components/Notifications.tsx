import { useState } from 'react';
import type { SmartAlert } from '../types';
import { Icon } from './ui/Icon';
import { SmartAlerts } from './SmartAlerts';

interface NotificationsProps {
  alerts: SmartAlert[];
}

export function Notifications({ alerts }: NotificationsProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const count = alerts.length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={count > 0 ? `Notifications (${count})` : 'Notifications'}
        aria-expanded={open}
        className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-stone text-on-brand-stone transition-colors duration-state-change hover:bg-light-surface-container-high"
      >
        <Icon name="notifications" className="text-headline-sm" />
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center rounded-full bg-brand-coral text-on-brand-coral font-label text-[11px] leading-none tabular-nums">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-label="Notifications"
            className="absolute right-0 mt-gutter-sm z-50 w-[min(92vw,380px)] max-h-[70vh] overflow-y-auto rounded-2xl bg-light-surface-container ring-1 ring-light-outline-variant shadow-ambient p-gutter-lg"
          >
            <div className="flex items-center gap-gutter-sm mb-gutter-md">
              <Icon name="notifications_active" className="text-title-md text-light-on-surface" />
              <span className="font-label text-label-lg text-light-on-surface">Notifications</span>
            </div>
            <SmartAlerts alerts={alerts} />
          </div>
        </>
      )}
    </div>
  );
}
