import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { NAV } from './nav';

export default function MobileNav({ current }: { current: string }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="bg-background">
        <SheetHeader>
          <SheetTitle className="font-serif text-xl font-normal">Market Footnotes</SheetTitle>
        </SheetHeader>
        <nav aria-label="Mobile navigation" className="flex flex-col gap-1 px-4">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={current === item.href ? 'page' : undefined}
              className="rounded-md px-3 py-2.5 text-base font-semibold hover:bg-muted aria-[current=page]:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
