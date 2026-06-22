"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { ApiClientError } from "@/services/api";
import { useNotificationStore } from "@/store";

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (error instanceof ApiClientError && error.status && error.status < 500) {
            return false;
          }

          return failureCount < 2;
        }
      },
      mutations: {
        retry: false,
        onError: (error) => {
          const message =
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.";

          useNotificationStore.getState().addNotification({
            type: "error",
            title: "Request failed",
            description: message
          });
        }
      }
    }
  });

export function AppQueryClientProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = React.useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
