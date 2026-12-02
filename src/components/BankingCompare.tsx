import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Focus = 'business' | 'income' | 'value';
type Horizon = 'long' | 'near';
type Bank = { ticker: string; name: string; sourceUrl?: string; href?: string };
type Cell = { value: number | null; period: string; source_url: string };
type Metric = { key: string; label: string; unit: string; limitation: string; cells: Record<string, Cell> };
type Path = { companies: Record<string, string[]> };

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

const compactKes = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 });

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

export default function BankingCompare({
  banks,
  paths,
  metrics,
}: {
  banks: Bank[];
  paths: Record<Focus, Path>;
  metrics: Metric[];
}) {
  const [focus, setFocus] = useState<Focus>('business');
  const [horizon, setHorizon] = useState<Horizon>('long');
  const [metricKey, setMetricKey] = useState(metrics[0]?.key);
  const metric = metrics.find((m) => m.key === metricKey) ?? metrics[0];

  const pct = (key: string, ticker: string) => {
    const v = metrics.find((m) => m.key === key)?.cells[ticker]?.value;
    if (v == null) return '—';
    return `${key === 'return_on_equity_pct' && ticker === 'COOP' ? v.toFixed(1) : v}%`;
  };
  const field = (f: Focus, i: number) => (b: Bank) => <p>{paths[f].companies[b.ticker]?.[i] ?? 'Not recorded'}</p>;

  return (
    <div className="space-y-12">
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
          <TabsContent key={f} value={f} className="space-y-12">
            <div className="rounded-2xl border bg-card p-6">
              <p className="eyebrow mb-2">Your question</p>
              <h2 className="font-serif text-3xl">{FOCUS[f].heading}</h2>
              <p className="mt-3 text-lg" aria-live="polite">{FOCUS[f].prompts[horizon]}</p>
            </div>

            <Section title="What supports the case?">
              <p><strong>The takeaway:</strong> {TAKEAWAY[f]}</p>
              <BankCards banks={banks} render={field(f, 0)} />
              {f === 'business' && (
                <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
                  <div className="rounded-xl border bg-card p-4">
                    <p className="mb-3 text-sm font-semibold">First-half 2026 figures</p>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead scope="col">Bank</TableHead>
                          <TableHead scope="col">Return on equity</TableHead>
                          <TableHead scope="col">Bad loans</TableHead>
                          <TableHead scope="col">Capital adequacy</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {banks.map((b) => (
                          <TableRow key={b.ticker}>
                            <TableHead scope="row" className="font-semibold">{b.name}</TableHead>
                            {['return_on_equity_pct', 'gross_npl_ratio_pct', 'capital_adequacy_total_pct'].map((k) => (
                              <TableCell key={k} className="tabular-nums">{pct(k, b.ticker)}</TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="rounded-xl border border-teal/25 bg-teal-soft/50 p-4 text-sm leading-relaxed">
                    <p className="mb-2 font-semibold">Kenyan sector context · June 2026</p>
                    <p>CBK reports 14.8% bad loans and 20.0% total capital adequacy. Absa’s bank-only capital ratio is not included in this group table. These are Kenyan sector figures; the banks shown here report group results, including regional operations.</p>
                    <a className="mt-2 inline-block font-medium text-primary underline" target="_blank" rel="noopener noreferrer" href="https://www.centralbank.go.ke/uploads/banking_sector_reports/307972431_Credit%20Survey%20Report%20for%20the%20Quarter%20ended%20September%202026.pdf">CBK report · section 1.3 ↗</a>
                  </div>
                </div>
              )}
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

      {metric && (
        <section className="space-y-4 rounded-2xl border bg-card p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow mb-2">Compare individual figures</p>
              <p>One metric at a time. Missing information is not zero.</p>
            </div>
            <label className="grid gap-1.5 text-sm font-semibold sm:w-72">
              Metric
              <Select value={metric.key} onValueChange={setMetricKey}>
                <SelectTrigger className="w-full bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {metrics.map((m) => (
                    <SelectItem key={m.key} value={m.key}>{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
          </div>
          <BankCards
            banks={banks}
            render={(b) => {
              const c = metric.cells[b.ticker];
              if (!c) return <p>Not yet added</p>;
              const v = c.value === null ? 'Not yet added' : metric.unit === '%' ? `${c.value}%` : `KES ${compactKes.format(c.value)}`;
              return (
                <>
                  <strong className="block font-serif text-2xl font-normal tabular-nums">{v}</strong>
                  <p className="text-muted-foreground">{c.period} · {c.value === null ? 'Not yet available' : 'Reported figure · see comparison limits'}</p>
                  <a className="text-primary underline" href={c.source_url} target="_blank" rel="noopener noreferrer">Source ↗</a>
                </>
              );
            }}
          />
          <p>{metric.limitation}</p>
          <small className="text-muted-foreground">Company figures retain their stated reporting dates. Missing information is not zero.</small>
        </section>
      )}
    </div>
  );
}
