import { create } from "zustand";

export type NotificationType = "success" | "error" | "warning" | "info";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  description?: string;
  durationMs?: number;
}

interface NotificationState {
  notifications: AppNotification[];
  addNotification: (
    notification: Omit<AppNotification, "id">
  ) => AppNotification;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const useNotificationStore = create<NotificationState>()((set) => ({
  notifications: [],
  addNotification: (notification) => {
    const nextNotification: AppNotification = {
      ...notification,
      id: createId(),
      durationMs: notification.durationMs ?? 5_000
    };

    set((state) => ({
      notifications: [...state.notifications, nextNotification]
    }));

    return nextNotification;
  },
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((notification) => notification.id !== id)
    })),
  clearNotifications: () => set({ notifications: [] })
}));
