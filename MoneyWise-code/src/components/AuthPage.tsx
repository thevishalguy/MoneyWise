import type { UseAuth } from '../hooks/useAuth';
import { Icon } from './ui/Icon';

interface AuthPageProps {
  auth: UseAuth;
  /** Called after a profile is selected. */
  onDone?: () => void;
  /** When provided, shows a Back control to return to the current profile. */
  onCancel?: () => void;
}

export function AuthPage({ auth, onDone, onCancel }: AuthPageProps): JSX.Element {
  const handleDemo = (): void => {
    auth.demoLogin();
    onDone?.();
  };

  const handleLocal = (): void => {
    auth.useLocalProfile();
    onDone?.();
  };

  const handleDemoAlt = (): void => {
    auth.demoLoginAlt();
    onDone?.();
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col lg:flex-row">
      {/* Brand panel */}
      <aside className="lg:w-[46%] bg-brand-charcoal text-on-brand-charcoal px-page-margin-mobile lg:px-page-margin-web py-section flex flex-col justify-between gap-section">
        <div className="flex items-center gap-gutter-md">
          <img src="/logo.png" alt="" className="w-10 h-10 shrink-0" />
          <span className="font-headline text-headline-sm">MoneyWise</span>
        </div>

        <div className="flex flex-col gap-gutter-lg max-w-md">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-balance">
            Money sense, built for student life.
          </h1>
          <p className="font-body text-body-lg text-light-inverse-primary/90 text-pretty">
            Track pocket money, snacks and travel in ₹, hit your savings goal, and
            get coached on where every rupee goes.
          </p>
          <ul className="flex flex-col gap-gutter-md">
            {[
              { icon: 'receipt_long', text: 'Log money in and out in seconds' },
              { icon: 'pie_chart', text: 'See spending by category at a glance' },
              { icon: 'flag', text: 'Set a savings goal and track daily pace' },
              { icon: 'account_balance', text: 'Set a monthly budget and stay on track' },
              { icon: 'local_fire_department', text: 'Build no-spend streaks' },
              { icon: 'military_tech', text: 'Earn badges as you hit milestones' },
              { icon: 'calendar_month', text: 'Plan keep-up promises on the calendar' },
              { icon: 'notifications_active', text: 'Get smart alerts when spending drifts' },
              { icon: 'psychology', text: 'Get personalised coaching tips' },
            ].map((item) => (
              <li key={item.icon} className="flex items-center gap-gutter-md font-body text-body-md">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest/10 text-brand-lavender shrink-0">
                  <Icon name={item.icon} className="text-title-md" />
                </span>
                {item.text}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Profile panel */}
      <main className="flex-1 flex items-center justify-center px-page-margin-mobile lg:px-page-margin-web py-section">
        <div className="w-full max-w-md flex flex-col gap-gutter-xl">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-gutter-xs self-start rounded-full bg-brand-stone text-on-brand-stone px-gutter-lg py-gutter-sm font-label text-label-md transition-colors duration-state-change hover:bg-light-surface-container-high"
            >
              <Icon name="arrow_back" className="text-title-md" />
              Back to tracker
            </button>
          )}
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md">Choose a profile</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Pick how you want to start tracking.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <button
              type="button"
              onClick={handleDemo}
              className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-brand-lavender text-on-brand-lavender px-gutter-xl py-gutter-md font-label text-label-lg transition-transform duration-state-change hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-charcoal"
            >
              <Icon name="rocket_launch" className="text-title-md" />
              Continue with demo account
            </button>

            <button
              type="button"
              onClick={handleLocal}
              className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface-container-lowest text-light-on-surface px-gutter-xl py-gutter-md font-label text-label-lg ring-1 ring-light-outline-variant transition-colors duration-state-change hover:bg-light-surface-container-high"
            >
              <Icon name="person" className="text-title-md" />
              Continue without an account
            </button>

            <button
              type="button"
              onClick={handleDemoAlt}
              className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-brand-stone text-on-brand-stone px-gutter-xl py-gutter-md font-label text-label-lg transition-transform duration-state-change hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-charcoal"
            >
              <Icon name="group" className="text-title-md" />
              Continue with another demo account
            </button>
          </div>

          <p className="font-body text-body-sm text-light-on-surface-variant text-center">
            Demo accounts come pre-loaded with sample ₹ activity, a goal and a budget.
          </p>
        </div>
      </main>
    </div>
  );
}
