import evidence from '@/data/banking-evidence.json';
import { assembleBankMetrics } from './bank-metrics.mjs';
import NCBA from '@/content/companies/NCBA.json';
import EQTY from '@/content/companies/EQTY.json';
import KCB from '@/content/companies/KCB.json';
import COOP from '@/content/companies/COOP.json';
import ABSA from '@/content/companies/ABSA.json';

/** Order and display names for the banking comparison. Figures come from company records; comparison definitions and narrative remain in banking-evidence.json. */
export const BANKS = [
  { ticker: 'NCBA', name: 'NCBA', fullName: 'NCBA Group' },
  { ticker: 'EQTY', name: 'Equity', fullName: 'Equity Group' },
  { ticker: 'KCB', name: 'KCB', fullName: 'KCB Group' },
  { ticker: 'COOP', name: 'Co-op', fullName: 'Co-op Bank' },
  { ticker: 'ABSA', name: 'Absa', fullName: 'Absa Bank Kenya' },
];

/**
 * Kenyan banking-sector figures published by the Central Bank of Kenya.
 * These are sector (Kenya-only) figures; the banks compared report group results including regional operations.
 */
export const SECTOR_BENCHMARK = {
  period: 'June 2026',
  source: 'CBK Credit Survey Report, quarter ended September 2026 · section 1.3',
  sourceUrl:
    'https://www.centralbank.go.ke/uploads/banking_sector_reports/307972431_Credit%20Survey%20Report%20for%20the%20Quarter%20ended%20September%202026.pdf',
  values: { gross_npl_ratio_pct: 14.8, capital_adequacy_total_pct: 20.0 } as Record<string, number>,
  caveat:
    'Kenyan sector figure. The banks shown report group results, including regional operations, so treat this as context rather than a like-for-like benchmark.',
};

export type MetricCell = { value: number | null; period: string; source_url: string };
export type BankMetric = { key: string; label: string; unit: string; limitation: string; cells: Record<string, MetricCell> };

export const bankMetrics = assembleBankMetrics(evidence.metrics, {NCBA, EQTY, KCB, COOP, ABSA}, BANKS.map(b => b.ticker)) as BankMetric[];
export const bankEvidenceAsOf = evidence.as_of;
export const bankEvidenceBasis = evidence.basis;
export const bankIncome = evidence.income as Record<string, string>;
export const bankIncomeSources = evidence.income_sources as Record<string, string>;

export const isComparedBank = (ticker: string) => BANKS.some((b) => b.ticker === ticker);

export function bankFigure(key: string, ticker: string) {
  return bankMetrics.find((m) => m.key === key)?.cells[ticker];
}

/**
 * Percentages keep the precision the bank reported. JSON drops trailing zeros, so Co-op's
 * reported 22.0% return on equity is restored explicitly.
 */
export function formatBankValue(key: string, value: number | null | undefined, ticker?: string) {
  if (value == null) return '—';
  const metric = bankMetrics.find((m) => m.key === key);
  if (metric?.unit === '%') return `${key === 'return_on_equity_pct' && ticker === 'COOP' ? value.toFixed(1) : value}%`;
  return `KES ${new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 }).format(value)}`;
}
