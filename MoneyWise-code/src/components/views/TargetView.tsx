import type { FinanceStats, SavingsTarget } from '../../types';
import { SectionCard } from '../ui/SectionCard';
import { StatCard } from '../ui/StatCard';
import { Charts } from '../Charts';
import { TargetPlanner } from '../TargetPlanner';
import { EmptyState } from '../TransactionHistory';
import { formatINR } from '../../utils/format';

interface TargetViewProps {
  stats: FinanceStats;
  target: SavingsTarget | null;
  onSaveTarget: (target: SavingsTarget) => void;
  onClearTarget: () => void;
}

export function TargetView({
  stats,
  target,
  onSaveTarget,
  onClearTarget,
}: TargetViewProps): JSX.Element {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-gutter-xl items-start">
      <SectionCard title="Daily savings plan" icon="savings">
        <TargetPlanner
          target={target}
          balance={stats.currentBalance}
          onSave={onSaveTarget}
          onClear={onClearTarget}
        />
      </SectionCard>

      <div className="flex flex-col gap-gutter-xl">
        <StatCard
          label="Current balance"
          value={formatINR(stats.currentBalance)}
          icon="account_balance_wallet"
          accent="charcoal"
          hint="What you've saved so far"
        />

        <SectionCard title="Spending by category" icon="donut_large">
          {stats.totalOut > 0 ? (
            <Charts breakdown={stats.categoryBreakdown} totalOut={stats.totalOut} />
          ) : (
            <EmptyState
              icon="donut_large"
              title="No spending yet"
              message="Log an expense to see where your money goes — every ₹ you don't spend goes toward your target."
            />
          )}
        </SectionCard>
      </div>
    </div>
  );
}
