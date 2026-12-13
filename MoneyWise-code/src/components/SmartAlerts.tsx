import type { AlertTone, SmartAlert } from '../types';
import { Icon } from './ui/Icon';
import { EmptyState } from './TransactionHistory';

interface SmartAlertsProps {
  alerts: SmartAlert[];
}

const TONE_CLASSES: Record<AlertTone, string> = {
  info: 'bg-brand-stone text-on-brand-stone',
  success: 'bg-success text-on-success',
  warning: 'bg-warning text-on-warning',
  urgent: 'bg-brand-coral text-on-brand-coral',
};

const ICON_CHIP: Record<AlertTone, string> = {
  info: 'bg-light-surface-container-lowest text-light-primary',
  success: 'bg-light-surface-container-lowest/20 text-on-success',
  warning: 'bg-light-surface-container-lowest/20 text-on-warning',
  urgent: 'bg-light-surface-container-lowest text-brand-coral',
};

export function SmartAlerts({ alerts }: SmartAlertsProps): JSX.Element {
  if (alerts.length === 0) {
    return (
      <EmptyState
        icon="notifications_off"
        title="All clear"
        message="No alerts right now. Keep logging and we'll flag anything worth a look."
      />
    );
  }

  return (
    <ul className="flex flex-col gap-gutter-md">
      {alerts.map((alert) => (
        <li
          key={alert.id}
          className={`flex items-start gap-gutter-md rounded-xl p-gutter-lg ${TONE_CLASSES[alert.tone]}`}
        >
          <span
            className={`inline-flex items-center justify-center w-10 h-10 rounded-full shrink-0 ${ICON_CHIP[alert.tone]}`}
          >
            <Icon name={alert.icon} className="text-title-md" />
          </span>
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <span className="font-label text-label-lg">{alert.title}</span>
            <span className="font-body text-body-md text-pretty">{alert.message}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
