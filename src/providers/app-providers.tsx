"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";

import { AUTH_EXPIRED_EVENT } from "@/services/api";
import { useAuthStore, useNotificationStore } from "@/store";
import { AppQueryClientProvider } from "./query-client-provider";
import { NotificationToaster } from "./notification-toaster";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const clearSession = useAuthStore((state) => state.clearSession);
  const addNotification = useNotificationStore((state) => state.addNotification);

  React.useEffect(() => {
    const handleExpiredSession = () => {
      clearSession();
      addNotification({
        type: "warning",
        title: "Session expired",
        description: "Please sign in again to continue planning."
      });
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpiredSession);

    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpiredSession);
    };
  }, [addNotification, clearSession]);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      disableTransitionOnChange
      enableSystem
    >
      <AppQueryClientProvider>
        {children}
        <NotificationToaster />
      </AppQueryClientProvider>
    </ThemeProvider>
  );
}
