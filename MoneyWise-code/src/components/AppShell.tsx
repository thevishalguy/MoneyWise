import { useState } from 'react';
import type { UserAccount } from '../types';
import { useFinanceData } from '../hooks/useFinanceData';
import { useFinanceStats } from '../hooks/useFinanceStats';
import { Icon } from './ui/Icon';
import { OverviewView } from './views/OverviewView';
import { TransactionsView } from './views/TransactionsView';
import { CalendarView } from './views/CalendarView';
import { GoalsView } from './views/GoalsView';
import { TargetView } from './views/TargetView';
import { CoachView } from './views/CoachView';
import { Notifications } from './Notifications';

type NavKey = 'overview' | 'transactions' | 'calendar' | 'goals' | 'target' | 'coach';

interface NavItem {
  key: NavKey;
  label: string;
  icon: string;
}

const NAV: NavItem[] = [
  { key: 'overview', label: 'Overview', icon: 'space_dashboard' },
  { key: 'transactions', label: 'Transactions', icon: 'receipt_long' },
  { key: 'calendar', label: 'Calendar', icon: 'calendar_month' },
  { key: 'goals', label: 'Goals & budget', icon: 'savings' },
  { key: 'target', label: 'Target', icon: 'track_changes' },
  { key: 'coach', label: 'Coach', icon: 'psychology' },
];

const PAGE_META: Record<NavKey, { title: string; subtitle: string }> = {
  overview: { title: 'Overview', subtitle: 'Your money at a glance' },
  transactions: { title: 'Transactions', subtitle: 'Log, edit and search your entries' },
  calendar: { title: 'Calendar', subtitle: 'Review past days and plan future promises' },
  goals: { title: 'Goals & budget', subtitle: 'Targets, limits and milestones' },
  target: { title: 'Savings target', subtitle: 'How much to save each day to reach your goal' },
  coach: { title: 'Money coach', subtitle: 'Personalised tips from your ledger' },
};

interface AppShellProps {
  user: UserAccount;
  onSwitchProfile: () => void;
}

function profileSubtitle(user: UserAccount): string {
  if (user.isDemo) return 'Demo account';
  return user.email ? 'Signed in' : 'Local profile';
}

export function AppShell({ user, onSwitchProfile }: AppShellProps): JSX.Element {
  const data = useFinanceData(user);
  const stats = useFinanceStats(data.transactions, data.goal, data.budget, data.promises);
  const [active, setActive] = useState<NavKey>('overview');
  const meta = PAGE_META[active];

  const renderView = (): JSX.Element => {
    switch (active) {
      case 'overview':
        return <OverviewView stats={stats} goal={data.goal} onSaveGoal={data.setGoal} />;
      case 'transactions':
        return (
          <TransactionsView
            transactions={data.transactions}
            onAdd={data.addTransaction}
            onUpdate={data.updateTransaction}
            onDelete={data.deleteTransaction}
            onRestore={data.restoreTransaction}
          />
        );
      case 'calendar':
        return (
          <CalendarView
            transactions={data.transactions}
            promiseResults={stats.promiseResults}
            onSavePromise={data.savePromise}
            onDeletePromise={data.deletePromise}
          />
        );
      case 'goals':
        return <GoalsView stats={stats} budget={data.budget} onSaveBudget={data.setBudget} />;
      case 'target':
        return (
          <TargetView
            stats={stats}
            target={data.target}
            onSaveTarget={data.setTarget}
            onClearTarget={data.clearTarget}
          />
        );
      case 'coach':
        return <CoachView stats={stats} />;
      default:
        return <OverviewView stats={stats} goal={data.goal} onSaveGoal={data.setGoal} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 min-h-screen bg-brand-charcoal text-on-brand-charcoal p-gutter-xl flex-col justify-between sticky top-0 h-screen">
        <div className="flex flex-col gap-gutter-2xl">
          <button
            type="button"
            onClick={() => setActive('overview')}
            aria-label="MoneyWise home — go to Overview"
            className="flex items-center gap-gutter-md px-gutter-sm -mx-gutter-sm py-gutter-xs rounded-full text-left transition-colors duration-state-change hover:bg-light-surface-container-highest/15"
          >
            <img src="/logo.png" alt="" className="w-9 h-9 shrink-0" />
            <span className="font-headline text-headline-sm">MoneyWise</span>
          </button>

          <nav aria-label="Primary" className="flex flex-col gap-gutter-sm">
            {NAV.map((item) => {
              const isActive = active === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActive(item.key)}
                  className={`flex items-center gap-gutter-md px-gutter-lg py-gutter-md rounded-full text-left transition-colors duration-state-change ${
                    isActive
                      ? 'bg-brand-lavender text-on-brand-lavender'
                      : 'text-on-brand-charcoal hover:bg-light-surface-container-highest/15'
                  }`}
                >
                  <Icon name={item.icon} className="text-headline-sm" />
                  <span className="font-label text-label-lg">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-gutter-md pt-gutter-xl border-t border-light-outline-variant/20">
          <div className="flex items-center gap-gutter-md px-gutter-sm">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-lavender text-on-brand-lavender shrink-0 font-headline text-title-md">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-lg truncate">{user.name}</span>
              <span className="font-label text-label-sm opacity-75">{profileSubtitle(user)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onSwitchProfile}
            className="inline-flex items-center gap-gutter-sm rounded-full bg-light-surface-container-highest/15 px-gutter-lg py-gutter-sm font-label text-label-md transition-colors duration-state-change hover:bg-light-surface-container-highest/25"
          >
            <Icon name="switch_account" className="text-title-md" />
            Switch profile
          </button>
        </div>
      </aside>

      {/* Main workspace */}
      <div className="flex-1 min-w-0 px-page-margin-mobile lg:px-page-margin-web py-gutter-xl lg:py-gutter-2xl pb-28 lg:pb-gutter-2xl flex flex-col gap-gutter-xl max-w-[1200px] w-full mx-auto">
        <header className="flex flex-wrap items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              {meta.title}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">{meta.subtitle}</p>
          </div>

          <div className="flex items-center gap-gutter-sm">
            {/* Notifications (smart alerts) */}
            <Notifications alerts={stats.alerts} />
            {/* Switch profile — mobile only (desktop has it in the sidebar) */}
            <button
              type="button"
              onClick={onSwitchProfile}
              aria-label="Switch profile"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-stone text-on-brand-stone transition-colors duration-state-change hover:bg-light-surface-container-high"
            >
              <Icon name="switch_account" className="text-headline-sm" />
            </button>
          </div>
        </header>

        <main>{renderView()}</main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Primary"
        className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[520px] z-30 rounded-full bg-brand-charcoal text-on-brand-charcoal p-gutter-xs grid grid-cols-6 gap-gutter-xs shadow-ambient"
      >
        {NAV.map((item) => {
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setActive(item.key)}
              className={`flex flex-col items-center justify-center min-w-0 py-gutter-sm px-0.5 rounded-full transition-colors duration-state-change ${
                isActive
                  ? 'bg-brand-lavender text-on-brand-lavender'
                  : 'text-on-brand-charcoal hover:bg-light-surface-container-highest/15'
              }`}
            >
              <Icon name={item.icon} className="text-headline-sm" />
              <span className="font-label text-[10px] leading-tight mt-0.5 w-full text-center truncate">
                {item.label.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
