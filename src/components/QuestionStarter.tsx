import { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { buttonVariants } from '@/components/ui/button';

type Focus = 'business' | 'income' | 'value';
type Horizon = 'long' | 'near';

const FOCUS_LABELS: Record<Focus, string> = {
  business: 'How strong is the business?',
  income: 'Can dividends last?',
  value: 'What might it be worth?',
};
const HORIZON_LABELS: Record<Horizon, string> = { long: 'Longer term · 3+ years', near: 'Near term · next 12 months' };

/**
 * Homepage entry point: the reader picks a focus and horizon, sees the question to carry
 * into their reading, and can open the bank comparison already set to that question.
 */
export default function QuestionStarter({ questions }: { questions: Record<Focus, Record<Horizon, string>> }) {
  const [focus, setFocus] = useState<Focus>('business');
  const [horizon, setHorizon] = useState<Horizon>('long');

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
      <label className="grid gap-1.5 text-sm font-semibold">
        Research focus
        <Select value={focus} onValueChange={(v) => setFocus(v as Focus)}>
          <SelectTrigger className="h-11 w-full bg-card text-base"><SelectValue /></SelectTrigger>
          <SelectContent>
            {Object.entries(FOCUS_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Time horizon
        <Select value={horizon} onValueChange={(v) => setHorizon(v as Horizon)}>
          <SelectTrigger className="h-11 w-full bg-card text-base"><SelectValue /></SelectTrigger>
          <SelectContent>
            {Object.entries(HORIZON_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
      <div className="flex flex-wrap gap-3 lg:border-l lg:pl-6">
        <a
          href={`/sectors/banking?focus=${focus}&horizon=${horizon}#questions`}
          className={buttonVariants({ size: 'lg', className: 'h-11 px-5 text-base' })}
        >
          Compare the banks →
        </a>
        <a href="#coverage-heading" className={buttonVariants({ variant: 'outline', size: 'lg', className: 'h-11 border-primary/50 px-5 text-base' })}>
          Choose a company ↓
        </a>
      </div>
      <div aria-live="polite" className="rounded-xl border-l-4 border-gold bg-gold-soft/50 px-5 py-4 lg:col-span-3">
        <p className="eyebrow mb-1">Take this question with you</p>
        <p className="font-serif text-xl leading-snug sm:text-2xl">{questions[focus][horizon]}</p>
        <p className="mt-2 text-sm text-muted-foreground">These choices guide your reading, not a recommendation. Nothing is stored.</p>
      </div>
    </div>
  );
}
