import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  tripId?: string;
  createdAt: string;
  status?: "sending" | "sent" | "error";
}

interface ChatState {
  messages: ChatMessage[];
  activeConversationId: string | null;
  isStreaming: boolean;
  setActiveConversation: (conversationId: string | null) => void;
  addMessage: (message: Omit<ChatMessage, "id" | "createdAt">) => ChatMessage;
  updateMessage: (id: string, patch: Partial<ChatMessage>) => void;
  clearConversation: () => void;
  setStreaming: (isStreaming: boolean) => void;
}

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [],
      activeConversationId: null,
      isStreaming: false,
      setActiveConversation: (activeConversationId) => set({ activeConversationId }),
      addMessage: (message) => {
        const nextMessage: ChatMessage = {
          ...message,
          id: createId(),
          createdAt: new Date().toISOString()
        };

        set((state) => ({
          messages: [...state.messages, nextMessage]
        }));

        return nextMessage;
      },
      updateMessage: (id, patch) =>
        set((state) => ({
          messages: state.messages.map((message) =>
            message.id === id ? { ...message, ...patch } : message
          )
        })),
      clearConversation: () => set({ messages: [] }),
      setStreaming: (isStreaming) => set({ isStreaming })
    }),
    {
      name: "trao.chat.store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        messages: state.messages,
        activeConversationId: state.activeConversationId
      })
    }
  )
);
