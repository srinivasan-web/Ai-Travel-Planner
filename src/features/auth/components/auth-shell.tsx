import Link from "next/link";
import { Sparkles } from "lucide-react";

export function AuthShell({
  children,
  title,
  description
}: {
  children: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[0.95fr_1.05fr]">
      <section className="hidden min-h-screen bg-slate-950 p-8 text-white lg:block">
        <div className="flex h-full flex-col justify-between rounded-lg bg-[url('https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&w=1800&q=85')] bg-cover bg-center p-8">
          <Link className="flex items-center gap-2" href="/">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white text-slate-950">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold">Trao AI</span>
          </Link>
          <div className="max-w-xl">
            <p className="text-4xl font-semibold tracking-normal">
              Plan with context, confidence, and momentum.
            </p>
            <p className="mt-4 text-slate-100">
              Bring itinerary generation, hotel reasoning, budget tracking, and
              travel risk into one focused workspace.
            </p>
          </div>
        </div>
      </section>
      <section className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <Link className="mb-8 flex items-center gap-2 lg:hidden" href="/">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-lg font-semibold">Trao AI</span>
            </Link>
            <h1 className="text-3xl font-semibold tracking-normal">{title}</h1>
            <p className="mt-2 text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
