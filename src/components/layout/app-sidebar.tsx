"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { dashboardNavigation } from "@/config/navigation";
import { cn } from "@/lib/utils";

export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-72 flex-col border-r bg-card">
      <div className="flex h-16 items-center gap-3 px-4">
        <Link className="flex min-w-0 items-center gap-2" href="/dashboard">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="truncate text-lg font-semibold">Trao AI</span>
        </Link>
      </div>
      <div className="px-4">
        <Button asChild className="w-full justify-start" size="sm">
          <Link href="/trips/new" onClick={onNavigate}>
            <Sparkles aria-hidden="true" />
            Generate trip
          </Link>
        </Button>
      </div>
      <Separator className="my-4" />
      <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3">
        {dashboardNavigation.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              className={cn(
                "focus-ring flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                isActive && "bg-secondary text-foreground"
              )}
              href={item.href}
              key={item.href}
              onClick={onNavigate}
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4">
        <div className="rounded-lg border bg-secondary/50 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium">AI agents</p>
            <Badge variant="success">5 active</Badge>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Planner, hotel, budget, packing, and risk agents share trip context.
          </p>
        </div>
      </div>
    </aside>
  );
}
