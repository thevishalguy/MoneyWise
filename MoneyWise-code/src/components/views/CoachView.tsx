import type { FinanceStats } from '../../types';
import { SectionCard } from '../ui/SectionCard';
import { MoneyCoach } from '../MoneyCoach';
import { Streak } from '../Streak';

interface CoachViewProps {
  stats: FinanceStats;
}

export function CoachView({ stats }: CoachViewProps): JSX.Element {
  return (
    <div className="flex flex-col gap-gutter-xl">
      <SectionCard title="Your money coach" icon="psychology">
        <MoneyCoach stats={stats} />
      </SectionCard>

      <SectionCard title="Momentum" icon="trending_up">
        <Streak days={stats.noSpendStreak} />
      </SectionCard>
    </div>
  );
}
