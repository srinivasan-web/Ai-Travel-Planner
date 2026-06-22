"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";

import {
  authApi,
  type LoginPayload,
  type RegisterPayload
} from "@/services/api";
import { useAuthStore, useNotificationStore } from "@/store";

export function useLoginMutation() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const addNotification = useNotificationStore((state) => state.addNotification);

  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: (session) => {
      setSession(session);
      addNotification({
        type: "success",
        title: "Signed in",
        description: "Welcome back to your travel workspace."
      });
      const params =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search)
          : null;

      router.replace(params?.get("next") ?? "/dashboard");
    }
  });
}

export function useRegisterMutation() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const addNotification = useNotificationStore((state) => state.addNotification);

  return useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
    onSuccess: (session) => {
      setSession(session);
      addNotification({
        type: "success",
        title: "Account created",
        description: "Your AI travel workspace is ready."
      });
      router.replace("/dashboard");
    }
  });
}
