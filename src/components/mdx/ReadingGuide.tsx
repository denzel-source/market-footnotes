import { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

type Focus = 'business' | 'income' | 'value';
type Horizon = 'long' | 'near';
type Guide = { title?: string; question: string; note?: string };
export type ReadingQuestions = Record<Focus, Record<Horizon, string | Guide>>;

const FOCUS_LABELS: Record<Focus, string> = {
  business: 'How strong is the business?',
  income: 'Can dividends last?',
  value: 'What might it be worth?',
};
const HORIZON_LABELS: Record<Horizon, string> = { long: '3+ years', near: 'Next 12 months' };

/**
 * "Read it your way": the reader picks a focus and horizon and gets the matching question.
 * Use in MDX with client:visible and a `questions` object (see existing posts for examples).
 */
export default function ReadingGuide({ questions, heading = 'Your next question' }: { questions: ReadingQuestions; heading?: string }) {
  const [focus, setFocus] = useState<Focus>('business');
  const [horizon, setHorizon] = useState<Horizon>('long');
  const raw = questions[focus][horizon];
  const guide: Guide = typeof raw === 'string' ? { question: raw } : raw;

  return (
    <div className="not-prose my-8 rounded-xl border bg-card p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold">
          Focus
          <Select value={focus} onValueChange={(v) => setFocus(v as Focus)}>
            <SelectTrigger className="w-full bg-background"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(FOCUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Horizon
          <Select value={horizon} onValueChange={(v) => setHorizon(v as Horizon)}>
            <SelectTrigger className="w-full bg-background"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(HORIZON_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
      </div>
      <div aria-live="polite" className="mt-5 border-t pt-5">
        <p className="eyebrow mb-2">{guide.title ?? heading}</p>
        <p className="font-serif text-xl leading-snug">{guide.question}</p>
        {guide.note && <p className="mt-3 text-[15px]"><strong>Keep in mind:</strong> {guide.note}</p>}
      </div>
      <div className="mt-4 flex items-center justify-between gap-4">
        <small className="text-muted-foreground">These choices guide your reading, not a recommendation. Nothing is stored.</small>
        <Button variant="ghost" size="sm" onClick={() => { setFocus('business'); setHorizon('long'); }}>Reset</Button>
      </div>
    </div>
  );
}
