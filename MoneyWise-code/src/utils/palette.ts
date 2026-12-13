import type { TransactionCategory } from '../types';

/** Category → brand-palette colour. Every value is a design-system token. */
export const CATEGORY_COLORS: Record<TransactionCategory, string> = {
  // Income categories (shown on history rows only)
  'Pocket Money': '#714CA0', // light-primary
  'Part Time Work': '#1F7A4C', // success
  // Expense categories (drive the donut + bars)
  Food: '#F24646', // brand-coral
  Travel: '#B48DE6', // brand-lavender
  Stationery: '#B25E09', // warning
  Entertainment: '#714CA0', // light-primary
  Other: '#232323', // brand-charcoal
};
