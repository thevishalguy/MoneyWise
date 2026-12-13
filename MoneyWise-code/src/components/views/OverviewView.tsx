import type { FinanceStats, SavingsGoal } from '../../types';
import { StatCard } from '../ui/StatCard';
import { SectionCard } from '../ui/SectionCard';
import { Charts } from '../Charts';
import { GoalTracker } from '../GoalTracker';
import { Streak } from '../Streak';
import { formatINR } from '../../utils/format';

interface OverviewViewProps {
  stats: FinanceStats;
  goal: SavingsGoal | null;
  onSaveGoal: (goal: SavingsGoal) => void;
}

export function OverviewView({ stats, goal, onSaveGoal }: OverviewViewProps): JSX.Element {
  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Summary metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg">
        <StatCard
          label="Current balance"
          value={formatINR(stats.currentBalance)}
          icon="account_balance_wallet"
          accent="charcoal"
          hint={`${stats.transactionCount} entries logged`}
        />
        <StatCard
          label="Money received"
          value={formatINR(stats.totalIn)}
          icon="south_west"
          accent="success"
        />
        <StatCard
          label="Money spent"
          value={formatINR(stats.totalOut)}
          icon="north_east"
          accent="coral"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-gutter-xl items-start">
        <SectionCard title="Spending by category" icon="donut_large">
          <Charts breakdown={stats.categoryBreakdown} totalOut={stats.totalOut} />
        </SectionCard>

        <SectionCard title="Savings goal" icon="savings">
          <GoalTracker goal={goal} progress={stats.goal} onSave={onSaveGoal} />
        </SectionCard>
      </div>

      <SectionCard title="No-spend streak" icon="local_fire_department">
        <Streak days={stats.noSpendStreak} />
      </SectionCard>
    </div>
  );
}
