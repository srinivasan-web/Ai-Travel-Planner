import * as React from "react";

import { cn } from "@/lib/utils";

export function Tooltip({
  children,
  content,
  className
}: {
  children: React.ReactNode;
  content: string;
  className?: string;
}) {
  return (
    <span className={cn("group relative inline-flex", className)}>
      {children}
      <span
        className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md border bg-popover px-2 py-1 text-xs text-popover-foreground shadow-sm group-hover:block group-focus-within:block"
        role="tooltip"
      >
        {content}
      </span>
    </span>
  );
}
