"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface TabsContextValue {
  value: string;
  setValue: (value: string) => void;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabsContext() {
  const context = React.useContext(TabsContext);

  if (!context) {
    throw new Error("Tabs components must be used inside Tabs.");
  }

  return context;
}

export function Tabs({
  children,
  className,
  defaultValue,
  value,
  onValueChange
}: {
  children: React.ReactNode;
  className?: string;
  defaultValue: string;
  value?: string;
  onValueChange?: (value: string) => void;
}) {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const currentValue = value ?? internalValue;

  const context = React.useMemo<TabsContextValue>(
    () => ({
      value: currentValue,
      setValue: (nextValue) => {
        setInternalValue(nextValue);
        onValueChange?.(nextValue);
      }
    }),
    [currentValue, onValueChange]
  );

  return (
    <TabsContext.Provider value={context}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({
  children,
  className,
  "aria-label": ariaLabel
}: {
  children: React.ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <div
      aria-label={ariaLabel}
      className={cn("inline-flex rounded-lg border bg-muted p-1", className)}
      role="tablist"
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  children,
  className,
  value
}: {
  children: React.ReactNode;
  className?: string;
  value: string;
}) {
  const { value: activeValue, setValue } = useTabsContext();
  const isActive = activeValue === value;

  return (
    <button
      aria-selected={isActive}
      className={cn(
        "focus-ring rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
        isActive && "bg-background text-foreground shadow-sm",
        className
      )}
      onClick={() => setValue(value)}
      role="tab"
      type="button"
    >
      {children}
    </button>
  );
}

export function TabsContent({
  children,
  className,
  value
}: {
  children: React.ReactNode;
  className?: string;
  value: string;
}) {
  const { value: activeValue } = useTabsContext();

  if (activeValue !== value) {
    return null;
  }

  return (
    <div className={cn("mt-4", className)} role="tabpanel">
      {children}
    </div>
  );
}
