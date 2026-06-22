"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { quickActions } from "@/config/navigation";
import { useUiStore } from "@/store";

export function CommandPalette() {
  const router = useRouter();
  const open = useUiStore((state) => state.commandPaletteOpen);
  const setOpen = useUiStore((state) => state.setCommandPaletteOpen);
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(!open);
      }

      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, setOpen]);

  if (!open) {
    return null;
  }

  const filteredActions = quickActions.filter((action) =>
    action.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-background/80 p-4 backdrop-blur-sm">
      <div className="mx-auto mt-20 max-w-xl rounded-lg border bg-card shadow-2xl">
        <div className="flex items-center gap-3 border-b p-4">
          <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input
            aria-label="Search actions"
            autoFocus
            className="border-0 px-0 shadow-none focus-visible:ring-0"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search trips, agents, and actions"
            value={query}
          />
          <Button
            aria-label="Close command palette"
            onClick={() => setOpen(false)}
            size="icon"
            type="button"
            variant="ghost"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="p-2">
          {filteredActions.length > 0 ? (
            filteredActions.map((action) => (
              <Link
                className="focus-ring flex items-center gap-3 rounded-md px-3 py-3 text-sm hover:bg-secondary"
                href={action.href}
                key={action.href}
                onClick={() => setOpen(false)}
              >
                <action.icon className="h-4 w-4 text-primary" aria-hidden="true" />
                {action.label}
              </Link>
            ))
          ) : (
            <button
              className="focus-ring w-full rounded-md px-3 py-3 text-left text-sm text-muted-foreground hover:bg-secondary"
              onClick={() => {
                router.push(`/trips/new?destination=${encodeURIComponent(query)}`);
                setOpen(false);
              }}
              type="button"
            >
              Generate a trip for "{query}"
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
