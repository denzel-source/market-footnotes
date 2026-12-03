// Formatting helpers carried over from the original app.js so figures render identically.

export const money = new Intl.NumberFormat('en-KE', { maximumFractionDigits: 2 });
export const compact = new Intl.NumberFormat('en-KE', { notation: 'compact', maximumFractionDigits: 1 });

const LABELS: Record<string, string> = {
  operating_income: 'Total operating income',
  customer_loans: 'Net customer loans and advances',
  gross_npl: 'Gross non-performing loans',
  npl_coverage_pct: 'NPL coverage',
  return_on_equity_pct: 'Return on equity',
  revenue_growth_pct: 'Revenue growth',
  earnings_growth_pct: 'Earnings growth',
  net_margin_pct: 'Net margin',
  gross_margin_pct: 'Gross margin',
  cash_conversion_pct: 'PAT / operating cash flow (legacy inverse)',
  operating_cash_flow_to_net_income_pct: 'Operating cash flow / net income',
  book_value_per_share: 'Book value per share',
  tangible_book_value_per_share: 'Tangible book value per share',
  earnings_per_share: 'Earnings per share',
  dividend_per_share: 'Dividend per share',
  fy_total_dividend_per_share: 'Full-year dividend per share',
  net_debt_to_ebitda: 'Net debt to EBITDA',
  net_debt_to_operating_cash_flow_proxy: 'Net debt to operating cash flow (proxy)',
  net_debt_to_operating_profit_proxy: 'Net debt to operating profit (proxy)',
};

export const metricLabel = (key: string) =>
  LABELS[key] ??
  key
    .replace(/_pct$/, '')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

const PER_SHARE = new Set([
  'book_value_per_share',
  'tangible_book_value_per_share',
  'earnings_per_share',
  'dividend_per_share',
  'fy_total_dividend_per_share',
]);
const MULTIPLES = new Set([
  'net_debt_to_ebitda',
  'net_debt_to_operating_cash_flow_proxy',
  'net_debt_to_operating_profit_proxy',
]);
const AMOUNTS = new Set([
  'revenue', 'operating_income', 'net_interest_income', 'profit_before_tax', 'profit_after_tax',
  'profit_attributable', 'profit_attributable_to_owners', 'common_equity', 'operating_cash_flow',
  'prior_period_operating_cash_flow', 'gross_npl', 'gross_loans_and_advances', 'capital_expenditure',
  'cash_after_capex', 'cash_or_investable_funds', 'net_debt', 'customer_loans', 'customer_deposits',
  'total_assets', 'interest_expense', 'operating_expenses', 'impairment_charges',
]);

export function formatMetric(key: string, value: number | null | undefined, currency = 'KES') {
  if (value === null || value === undefined) return 'Not available';
  if (key.includes('pct')) return `${money.format(value)}%`;
  if (PER_SHARE.has(key)) return `${currency} ${money.format(value)}/share`;
  if (MULTIPLES.has(key)) return `${money.format(value)}×${key.endsWith('_proxy') ? ' (proxy)' : ''}`;
  if (AMOUNTS.has(key)) return `${currency} ${compact.format(value)}`;
  return money.format(value);
}

export function formatDate(value?: string | Date | null) {
  if (!value) return 'Date not stated';
  const date = value instanceof Date ? value : /^\d{4}-\d{2}-\d{2}/.test(value) ? new Date(`${value.slice(0, 10)}T00:00:00Z`) : null;
  if (!date || Number.isNaN(date.getTime())) return 'Date not stated';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
}

export const humanize = (value?: string | null) => String(value ?? '').replaceAll('_', ' ');

export const publicationLabel = (state: string) =>
  ({ publish: 'Published', publish_with_warning: 'Published · open checks', withhold: 'Withheld', blocked: 'Blocked' })[state] ??
  humanize(state || 'Status pending');

export const isSafeUrl = (url?: string | null): url is string => !!url && /^https?:\/\//i.test(url);
