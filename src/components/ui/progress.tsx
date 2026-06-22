import * as React from "react";

import { cn } from "@/lib/utils";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value, max = 100, ...props }, ref) => {
    const normalizedValue = Math.min(Math.max(value, 0), max);
    const width = max > 0 ? (normalizedValue / max) * 100 : 0;

    return (
      <div
        aria-valuemax={max}
        aria-valuemin={0}
        aria-valuenow={normalizedValue}
        className={cn("h-2 w-full overflow-hidden rounded-md bg-muted", className)}
        ref={ref}
        role="progressbar"
        {...props}
      >
        <div
          className="h-full rounded-md bg-primary transition-all duration-500"
          style={{ width: `${width}%` }}
        />
      </div>
    );
  }
);
Progress.displayName = "Progress";

export { Progress };
