import { useEffect, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Focus = 'business' | 'income' | 'value';
type Horizon = 'long' | 'near';
type Bank = { ticker: string; name: string; fullName: string; sourceUrl?: string; href?: string };
type Cell = { value: number | null; period: string; source_url: string };
type Metric = { key: string; label: string; unit: string; limitation: string; cells: Record<string, Cell> };
type Path = { companies: Record<string, string[]> };
type Benchmark = { period: string; source: string; sourceUrl: string; caveat: string; values: Record<string, number> };

const FOCUS: Record<Focus, { tab: string; heading: string; prompts: Record<Horizon, string> }> = {
  business: {
    tab: 'How strong is the business?',
    heading: 'Returns through a tough cycle',
    prompts: {
      near: 'Will profits keep growing in the next results while bad loans and loan-loss costs fall?',
      long: 'Can these banks keep earning strong returns through a tougher lending cycle?',
    },
  },
  income: {
    tab: 'Can dividends last?',
    heading: 'Dividends and profits',
    prompts: {
      near: 'Will the next ordinary dividends grow faster or slower than profits?',
      long: 'Can these banks keep paying ordinary dividends through weaker years without relying on one-off gains?',
    },
  },
  value: {
    tab: 'What might it be worth?',
    heading: 'What drives the estimates',
    prompts: {
      near: 'Will the next results show each bank earning more than the return its model assumes investors want?',
      long: 'Can each bank keep earning more than the return investors are assumed to want through a full lending cycle?',
    },
  },
};

const TAKEAWAY: Record<Focus, string> = {
  business:
    'Equity reports the highest return and lowest bad-loan ratio, but Co-op’s faster lending growth and Absa’s lower funding costs raise different questions about how profits will hold up.',
  income: 'The key difference is how much profit each bank can turn into a repeatable dividend without relying on unusual gains.',
  value:
    'Only the first three banks have scenario ranges in this comparison. They vary different inputs, so the width of a range does not show how certain it is.',
};

const REFRESH: Record<Focus, string> = {
  business: 'We’ll update the figures when the next results are available.',
  income: 'We’ll add final dividends as banks announce them.',
  value: 'We’ll update net assets per share and rerun the scenarios after the next results.',
};

const LOOK_FOR: Record<Focus, Record<Horizon, string>> = {
  business: {
    near: 'Did the bad-loan ratio and loan-loss costs fall while profits grew?',
    long: 'profits holding up even in a year when more borrowers fall behind.',
  },
  income: {
    near: 'Did each bank’s ordinary dividend grow faster or slower than its profit?',
    long: 'ordinary payouts that held up in weaker years without special dividends.',
  },
  value: {
    near: 'whether reported return on equity rose or fell relative to the model’s assumed investor return.',
    long: 'a return on equity above the model’s assumed investor return in both good and bad years.',
  },
};

/** Metric tabs, in reading order. Keys match src/data/banking-evidence.json. */
const MEASURES: { tab: string; key: string; title: string; measures: string; reading: string }[] = [
  {
    tab: 'Profitability',
    key: 'return_on_equity_pct',
    title: 'Return on equity',
    measures: 'Profit as a share of the money shareholders have in the bank, expressed as an annual rate.',
    reading: 'Higher means more profit per shilling of equity. It does not show how much risk was taken to earn it.',
  },
  {
    tab: 'Loan quality',
    key: 'gross_npl_ratio_pct',
    title: 'Bad-loan ratio',
    measures: 'The share of gross loans classified as non-performing.',
    reading: 'Lower means fewer problem loans. It does not show how well those loans are covered by provisions.',
  },
  {
    tab: 'Capital',
    key: 'capital_adequacy_total_pct',
    title: 'Total capital adequacy',
    measures: 'Regulatory capital as a share of risk-weighted assets: the cushion available to absorb losses.',
    reading: 'Higher means a bigger buffer, but excess capital can also hold back returns.',
  },
  {
    tab: 'Deposits',
    key: 'customer_deposits',
    title: 'Customer deposits',
    measures: 'Money customers hold with the bank, which funds most of its lending.',
    reading: 'A measure of size and funding base. Bigger is not the same as more profitable.',
  },
];

const compactKes = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 });

function formatValue(metric: Metric, ticker: string) {
  const v = metric.cells[ticker]?.value;
  if (v == null) return '—';
  if (metric.unit === '%') return `${metric.key === 'return_on_equity_pct' && ticker === 'COOP' ? v.toFixed(1) : v}%`;
  return `KES ${compactKes.format(v)}`;
}

const triggerClass =
  'flex-none px-0 pb-3 text-base font-semibold text-muted-foreground data-active:text-primary after:bg-primary after:h-[3px] group-data-horizontal/tabs:after:bottom-0 sm:text-[17px]';

function BankLink({ bank }: { bank: Bank }) {
  return bank.href ? (
    <a href={bank.href} className="font-serif text-lg font-normal text-foreground no-underline hover:text-primary">{bank.fullName}</a>
  ) : (
    <span className="font-serif text-lg font-normal">{bank.fullName}</span>
  );
}

function RowArrow({ bank }: { bank: Bank }) {
  return bank.href ? (
    <a href={bank.href} aria-label={`Open ${bank.fullName} research`} className="inline-block px-2 text-xl text-foreground no-underline transition hover:translate-x-1 hover:text-primary">→</a>
  ) : null;
}

function MetricTable({ banks, metric, benchmark }: { banks: Bank[]; metric: Metric; benchmark?: number }) {
  const values = banks.map((b) => metric.cells[b.ticker]?.value ?? 0);
  const max = Math.max(...values, benchmark ?? 0) * 1.1 || 1;
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table className="text-base">
        <TableHeader className="bg-paper-deep/70">
          <TableRow>
            <TableHead scope="col" className="h-12 pl-5 font-serif text-lg font-normal text-foreground">Bank</TableHead>
            <TableHead scope="col" className="font-serif text-lg font-normal text-foreground">{metric.label}</TableHead>
            <TableHead scope="col" className="hidden w-[40%] sm:table-cell"><span className="sr-only">Relative size</span></TableHead>
            <TableHead scope="col" className="w-24 text-right"><span className="sr-only">Source</span></TableHead>
            <TableHead scope="col" className="w-12"><span className="sr-only">Open research</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {banks.map((b) => {
            const cell = metric.cells[b.ticker];
            const v = cell?.value;
            return (
              <TableRow key={b.ticker} className="h-14">
                <TableHead scope="row" className="pl-5"><BankLink bank={b} /></TableHead>
                <TableCell className="font-semibold tabular-nums">{formatValue(metric, b.ticker)}</TableCell>
                <TableCell className="hidden sm:table-cell">
                  <div className="relative h-2.5 rounded-full bg-paper-deep/70">
                    {v != null && <div className="absolute inset-y-0 left-0 rounded-full bg-primary/80" style={{ width: `${(v / max) * 100}%` }} />}
                    {benchmark != null && (
                      <div className="absolute -inset-y-1.5 w-0 border-l-2 border-dashed border-gold" style={{ left: `${(benchmark / max) * 100}%` }} aria-hidden="true" />
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right text-sm">
                  {cell?.source_url && (
                    <a className="text-primary underline" href={cell.source_url} target="_blank" rel="noopener noreferrer">Source ↗</a>
                  )}
                </TableCell>
                <TableCell className="pr-3 text-right"><RowArrow bank={b} /></TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

function SidePanel({ children }: { children: React.ReactNode }) {
  return <aside className="space-y-5 rounded-xl border bg-card p-6 [&>*+*]:border-t [&>*+*]:pt-5">{children}</aside>;
}

function BenchmarkNote({ benchmark, metricKey }: { benchmark: Benchmark; metricKey: string }) {
  const value = benchmark.values[metricKey];
  return (
    <div>
      <h3 className="font-serif text-2xl">Sector benchmark</h3>
      {value != null ? (
        <>
          <p className="mt-2 flex items-center gap-3">
            <span className="font-serif text-4xl tabular-nums">{value.toFixed(1)}%</span>
            <span className="inline-block h-0 w-6 border-t-2 border-dashed border-gold" aria-hidden="true" />
          </p>
          <p className="mt-1 text-sm text-muted-foreground">Kenyan banking sector, {benchmark.period}.</p>
          <p className="mt-3 text-sm">{benchmark.caveat}</p>
          <a className="mt-2 inline-block text-sm text-primary underline" href={benchmark.sourceUrl} target="_blank" rel="noopener noreferrer">{benchmark.source} ↗</a>
        </>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">No matched sector figure is shown for this measure.</p>
      )}
    </div>
  );
}

function MetricExplorer({ banks, metrics, income, incomeSources, benchmark }: {
  banks: Bank[]; metrics: Metric[]; income: Record<string, string>; incomeSources: Record<string, string>; benchmark: Benchmark;
}) {
  const byKey = (k: string) => metrics.find((m) => m.key === k);
  const overviewKeys = ['return_on_equity_pct', 'gross_npl_ratio_pct', 'capital_adequacy_total_pct', 'customer_deposits'];
  const sectorRow = (k: string) => (benchmark.values[k] != null ? `${benchmark.values[k].toFixed(1)}%` : '—');

  return (
    <Tabs defaultValue="overview" className="gap-8">
      <div className="overflow-x-auto border-b">
        <TabsList variant="line" className="h-12 gap-8 p-0 sm:gap-12">
          <TabsTrigger value="overview" className={triggerClass}>Overview</TabsTrigger>
          {MEASURES.map((m) => (
            <TabsTrigger key={m.key} value={m.key} className={triggerClass}>{m.tab}</TabsTrigger>
          ))}
          <TabsTrigger value="dividends" className={triggerClass}>Dividends</TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="overview" className="space-y-6 text-base">
        <h2 className="font-serif text-4xl sm:text-5xl">At a glance</h2>
        <div className="grid gap-6">
          <div className="overflow-x-auto rounded-xl border bg-card">
            <Table className="text-base">
              <TableHeader className="bg-paper-deep/70">
                <TableRow>
                  <TableHead scope="col" className="h-12 pl-5 font-serif text-lg font-normal text-foreground">Bank</TableHead>
                  {overviewKeys.map((k) => (
                    <TableHead key={k} scope="col" className="text-right font-semibold text-foreground">{MEASURES.find((m) => m.key === k)?.title}</TableHead>
                  ))}
                  <TableHead scope="col" className="w-12"><span className="sr-only">Open research</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {banks.map((b) => (
                  <TableRow key={b.ticker} className="h-14">
                    <TableHead scope="row" className="pl-5"><BankLink bank={b} /></TableHead>
                    {overviewKeys.map((k) => {
                      const m = byKey(k);
                      return <TableCell key={k} className="text-right tabular-nums">{m ? formatValue(m, b.ticker) : '—'}</TableCell>;
                    })}
                    <TableCell className="pr-3 text-right"><RowArrow bank={b} /></TableCell>
                  </TableRow>
                ))}
                <TableRow className="h-12 bg-gold-soft/40 hover:bg-gold-soft/40">
                  <TableHead scope="row" className="pl-5 text-sm font-semibold text-muted-foreground">Kenyan sector ({benchmark.period})</TableHead>
                  {overviewKeys.map((k) => <TableCell key={k} className="text-right text-sm text-muted-foreground tabular-nums">{sectorRow(k)}</TableCell>)}
                  <TableCell />
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <div className="grid gap-4 rounded-xl border-l-4 border-gold bg-card p-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:gap-10">
            <div>
              <h3 className="font-serif text-2xl">The takeaway</h3>
              <p className="mt-2 leading-relaxed">{TAKEAWAY.business}</p>
            </div>
            <p className="text-sm text-muted-foreground md:pt-1">First half of 2026, company-reported group figures. A dash means the figure is not yet added, not zero. Open a tab to see what each measure means and where each figure comes from.</p>
          </div>
        </div>
      </TabsContent>

      {MEASURES.map((m) => {
        const metric = byKey(m.key);
        if (!metric) return null;
        const benchmarkValue = benchmark.values[m.key];
        return (
          <TabsContent key={m.key} value={m.key} className="space-y-6 text-base">
            <h2 className="font-serif text-4xl sm:text-5xl">{m.tab}</h2>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="space-y-3">
                <MetricTable banks={banks} metric={metric} benchmark={benchmarkValue} />
                <p className="text-sm text-muted-foreground italic">
                  {Object.values(metric.cells)[0]?.period ? `Reporting period: ${Object.values(metric.cells)[0].period}. ` : ''}
                  Company-reported group figures; each links to its source.{benchmarkValue != null && ' Dashed line: Kenyan sector figure.'}
                </p>
              </div>
              <SidePanel>
                <div>
                  <h3 className="font-serif text-2xl">What this measures</h3>
                  <p className="mt-2 leading-relaxed">{m.measures}</p>
                  <p className="mt-3 text-sm leading-relaxed"><strong>How to read it:</strong> {m.reading}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground"><strong className="text-foreground">Comparison limits:</strong> {metric.limitation}</p>
                </div>
                <BenchmarkNote benchmark={benchmark} metricKey={m.key} />
              </SidePanel>
            </div>
          </TabsContent>
        );
      })}

      <TabsContent value="dividends" className="space-y-6 text-base">
        <h2 className="font-serif text-4xl sm:text-5xl">Dividends</h2>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <ul className="divide-y overflow-hidden rounded-xl border bg-card">
            {banks.map((b) => (
              <li key={b.ticker} className="grid gap-2 p-5 sm:grid-cols-[11rem_1fr_auto] sm:gap-6">
                <BankLink bank={b} />
                <div>
                  {income[b.ticker] ? (
                    <p className="leading-relaxed">{income[b.ticker]}</p>
                  ) : (
                    <p className="text-muted-foreground">Payout review not yet added.</p>
                  )}
                  {incomeSources[b.ticker] && (
                    <a className="mt-1 inline-block text-sm text-primary underline" href={incomeSources[b.ticker]} target="_blank" rel="noopener noreferrer">Dividend source ↗</a>
                  )}
                </div>
                <RowArrow bank={b} />
              </li>
            ))}
          </ul>
          <SidePanel>
            <div>
              <h3 className="font-serif text-2xl">What this measures</h3>
              <p className="mt-2 leading-relaxed">How much of each year’s reported earnings is paid out as ordinary dividends, and whether that share is changing.</p>
              <p className="mt-3 text-sm leading-relaxed"><strong>How to read it:</strong> {TAKEAWAY.income} Special dividends are kept separate because they should not be assumed to repeat.</p>
            </div>
            <div>
              <h3 className="font-serif text-2xl">Sector benchmark</h3>
              <p className="mt-2 text-sm text-muted-foreground">No matched sector figure is shown for dividends. These observations do not rank dividend safety.</p>
            </div>
          </SidePanel>
        </div>
      </TabsContent>
    </Tabs>
  );
}

function BankCards({ banks, render }: { banks: Bank[]; render: (b: Bank) => React.ReactNode }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {banks.map((b) => (
        <Card key={b.ticker} className="bg-card">
          <CardHeader>
            <CardTitle className="font-serif text-xl font-normal">{b.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm leading-relaxed">{render(b)}</CardContent>
        </Card>
      ))}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h3 className="font-serif text-2xl">{title}</h3>
      {children}
    </section>
  );
}

const isFocus = (v: string | null): v is Focus => v === 'business' || v === 'income' || v === 'value';
const isHorizon = (v: string | null): v is Horizon => v === 'long' || v === 'near';

function QuestionReader({ banks, paths }: { banks: Bank[]; paths: Record<Focus, Path> }) {
  const [focus, setFocus] = useState<Focus>('business');
  const [horizon, setHorizon] = useState<Horizon>('long');

  // The homepage question bar links here with ?focus=…&horizon=…
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const f = params.get('focus');
    const h = params.get('horizon');
    if (isFocus(f)) setFocus(f);
    if (isHorizon(h)) setHorizon(h);
  }, []);

  const field = (f: Focus, i: number) => (b: Bank) => <p>{paths[f].companies[b.ticker]?.[i] ?? 'Not recorded'}</p>;

  return (
    <Tabs value={focus} onValueChange={(v) => setFocus(v as Focus)} className="gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <TabsList className="h-auto flex-wrap">
          {(Object.keys(FOCUS) as Focus[]).map((f) => (
            <TabsTrigger key={f} value={f} className="px-3 py-1.5">
              {FOCUS[f].tab}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="flex items-center gap-2" role="group" aria-label="Time horizon">
          {(['long', 'near'] as Horizon[]).map((h) => (
            <Button key={h} size="sm" variant={horizon === h ? 'default' : 'outline'} aria-pressed={horizon === h} onClick={() => setHorizon(h)}>
              {h === 'long' ? '3+ years' : 'Next 12 months'}
            </Button>
          ))}
        </div>
      </div>

      {(Object.keys(FOCUS) as Focus[]).map((f) => (
        <TabsContent key={f} value={f} className="space-y-12 text-base">
          <div className="panel-dark rounded-2xl p-6 sm:p-8">
            <p className="eyebrow mb-2">Your question</p>
            <h3 className="font-serif text-3xl">{FOCUS[f].heading}</h3>
            <p className="mt-3 text-lg" aria-live="polite">{FOCUS[f].prompts[horizon]}</p>
          </div>

          <Section title="What supports the case?">
            <p><strong>The takeaway:</strong> {TAKEAWAY[f]}</p>
            <BankCards banks={banks} render={field(f, 0)} />
          </Section>

          <Section title="What is the main concern?">
            <BankCards banks={banks} render={field(f, 1)} />
            <p className="text-muted-foreground">A stronger figure in one area does not settle the whole case.</p>
          </Section>

          <Section title="What could change your judgement?">
            <BankCards banks={banks} render={field(f, 2)} />
            <p className="text-muted-foreground">
              {f === 'value'
                ? 'The three models shown start with net assets per share. Look at what each model holds fixed before comparing its low and high cases.'
                : 'These gaps limit this particular judgement. They do not erase the evidence already available.'}
            </p>
          </Section>

          <Section title="What would strengthen or weaken the view?">
            <BankCards
              banks={banks}
              render={(b) => {
                const c = paths[f].companies[b.ticker] ?? [];
                return (
                  <>
                    <p><strong>Stronger case:</strong> {c[3]}</p>
                    <p><strong>Weaker case:</strong> {c[4]}</p>
                    {b.href && <a className="block font-medium text-primary underline" href={b.href}>Explore {b.ticker} →</a>}
                    {b.sourceUrl && <a className="block text-primary underline" href={b.sourceUrl} target="_blank" rel="noopener noreferrer">Reporting source ↗</a>}
                  </>
                );
              }}
            />
            <p>
              {REFRESH[f]} <strong>What to look for:</strong> {LOOK_FOR[f][horizon]}
            </p>
          </Section>
        </TabsContent>
      ))}
    </Tabs>
  );
}

export default function BankingCompare({
  banks,
  paths,
  metrics,
  income,
  incomeSources,
  benchmark,
}: {
  banks: Bank[];
  paths: Record<Focus, Path>;
  metrics: Metric[];
  income: Record<string, string>;
  incomeSources: Record<string, string>;
  benchmark: Benchmark;
}) {
  return (
    <div className="space-y-20">
      <MetricExplorer banks={banks} metrics={metrics} income={income} incomeSources={incomeSources} benchmark={benchmark} />

      <section id="questions" aria-labelledby="questions-heading" className="scroll-mt-24 space-y-8 border-t pt-14">
        <div className="max-w-3xl">
          <p className="eyebrow mb-3">Go deeper</p>
          <h2 id="questions-heading" className="font-serif text-4xl sm:text-5xl">Read the comparison by question</h2>
          <p className="mt-4 text-lg text-muted-foreground">Pick what you want to know and how far ahead you are looking. Each bank’s evidence, main concern and open checks follow.</p>
        </div>
        <QuestionReader banks={banks} paths={paths} />
      </section>
    </div>
  );
}
