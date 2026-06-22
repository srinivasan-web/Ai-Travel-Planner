"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNotificationStore, type NotificationType } from "@/store";

const icons: Record<NotificationType, React.ComponentType<{ className?: string }>> = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: TriangleAlert,
  info: Info
};

const toneClasses: Record<NotificationType, string> = {
  success: "border-success/30 bg-success/10 text-success",
  error: "border-destructive/30 bg-destructive/10 text-destructive",
  warning: "border-warning/30 bg-warning/10 text-warning",
  info: "border-primary/30 bg-primary/10 text-primary"
};

export function NotificationToaster() {
  const { notifications, removeNotification } = useNotificationStore();

  React.useEffect(() => {
    notifications.forEach((notification) => {
      const timeoutId = window.setTimeout(() => {
        removeNotification(notification.id);
      }, notification.durationMs);

      return () => window.clearTimeout(timeoutId);
    });
  }, [notifications, removeNotification]);

  return (
    <div
      aria-live="polite"
      className="fixed right-4 top-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3"
      role="status"
    >
      <AnimatePresence initial={false}>
        {notifications.map((notification) => {
          const Icon = icons[notification.type];

          return (
            <motion.div
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="rounded-lg border bg-card p-4 text-card-foreground shadow-lg"
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              key={notification.id}
              layout
            >
              <div className="flex gap-3">
                <span
                  className={cn(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border",
                    toneClasses[notification.type]
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{notification.title}</p>
                  {notification.description ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {notification.description}
                    </p>
                  ) : null}
                </div>
                <Button
                  aria-label="Dismiss notification"
                  className="-mr-2 -mt-2"
                  onClick={() => removeNotification(notification.id)}
                  size="icon"
                  type="button"
                  variant="ghost"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
