import type { ReactNode } from 'react';
import { TRANSACTION_CATEGORIES } from '../types';
import type { CategoryFilter, TransactionFilters, TypeFilter } from '../types';
import { Icon } from './ui/Icon';

interface FiltersProps {
  filters: TransactionFilters;
  onChange: (filters: TransactionFilters) => void;
  onReset: () => void;
  active: boolean;
}

export function Filters({ filters, onChange, onReset, active }: FiltersProps): JSX.Element {
  const set = <K extends keyof TransactionFilters>(
    key: K,
    value: TransactionFilters[K],
  ): void => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Search */}
      <div className="flex items-center rounded-full bg-light-surface-container-lowest ring-1 ring-light-outline-variant focus-within:ring-2 focus-within:ring-light-primary transition-colors duration-state-change">
        <span className="pl-gutter-lg text-light-on-surface-variant">
          <Icon name="search" className="text-title-md" />
        </span>
        <input
          type="search"
          value={filters.search}
          onChange={(e) => set('search', e.target.value)}
          placeholder="Search notes and categories"
          aria-label="Search transactions"
          className="w-full bg-transparent px-gutter-md py-gutter-md font-body text-body-md text-light-on-surface outline-none"
        />
      </div>

      {/* Type chips */}
      <div className="flex flex-wrap items-center gap-gutter-sm">
        {(
          [
            { value: 'all', label: 'All' },
            { value: 'in', label: 'Money in' },
            { value: 'out', label: 'Money out' },
          ] as { value: TypeFilter; label: string }[]
        ).map((chip) => {
          const activeChip = filters.type === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              aria-pressed={activeChip}
              onClick={() => set('type', chip.value)}
              className={`inline-flex items-center rounded-full px-gutter-lg py-gutter-sm font-label text-label-md transition-colors duration-state-change ${
                activeChip
                  ? 'bg-brand-charcoal text-on-brand-charcoal'
                  : 'bg-brand-stone text-on-brand-stone hover:bg-light-surface-container-high'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <LabeledControl label="Category">
          <select
            value={filters.category}
            onChange={(e) => set('category', e.target.value as CategoryFilter)}
            aria-label="Filter by category"
            className="w-full rounded-md bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface outline-none ring-1 ring-light-outline-variant focus:ring-2 focus:ring-light-primary"
          >
            <option value="All">All categories</option>
            {TRANSACTION_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </LabeledControl>

        <LabeledControl label="From">
          <input
            type="date"
            value={filters.fromDate}
            onChange={(e) => set('fromDate', e.target.value)}
            aria-label="From date"
            className="w-full rounded-md bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface outline-none ring-1 ring-light-outline-variant focus:ring-2 focus:ring-light-primary"
          />
        </LabeledControl>

        <LabeledControl label="To">
          <input
            type="date"
            value={filters.toDate}
            onChange={(e) => set('toDate', e.target.value)}
            aria-label="To date"
            className="w-full rounded-md bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface outline-none ring-1 ring-light-outline-variant focus:ring-2 focus:ring-light-primary"
          />
        </LabeledControl>
      </div>

      <div>
        <button
          type="button"
          onClick={onReset}
          disabled={!active}
          className="inline-flex items-center gap-gutter-sm rounded-full px-gutter-lg py-gutter-sm font-label text-label-md transition-colors duration-state-change disabled:opacity-40 bg-brand-stone text-on-brand-stone hover:bg-light-surface-container-high disabled:hover:bg-brand-stone"
        >
          <Icon name="filter_alt_off" className="text-title-md" />
          Reset filters
        </button>
      </div>
    </div>
  );
}

function LabeledControl({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <label className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-sm text-light-on-surface-variant">{label}</span>
      {children}
    </label>
  );
}
