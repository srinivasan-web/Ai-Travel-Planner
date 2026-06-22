"use client";

import * as React from "react";
import { Bot, Clock3, History, Send, Sparkles, UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { chatStarters } from "@/features/travel/travel-data";
import { cn } from "@/lib/utils";
import { useChatStore } from "@/store";

const conversationHistory = [
  "Kyoto route planning",
  "Hotel budget comparison",
  "Rain fallback options",
  "Packing list review"
];

const responseChunks = [
  "I would adjust day 2 by moving the sake district earlier, ",
  "keeping Pontocho as a flexible dinner block, ",
  "and adding a 45-minute rest window after Fushimi Inari. ",
  "That keeps the day active without turning it into a sprint."
];

export function TravelChatAssistant() {
  const messages = useChatStore((state) => state.messages);
  const addMessage = useChatStore((state) => state.addMessage);
  const updateMessage = useChatStore((state) => state.updateMessage);
  const isStreaming = useChatStore((state) => state.isStreaming);
  const setStreaming = useChatStore((state) => state.setStreaming);
  const clearConversation = useChatStore((state) => state.clearConversation);
  const [input, setInput] = React.useState("");
  const seeded = React.useRef(false);

  React.useEffect(() => {
    if (seeded.current || messages.length > 0) {
      return;
    }

    seeded.current = true;
    addMessage({
      role: "assistant",
      content:
        "I have your Kyoto itinerary, budget targets, hotel shortlist, packing progress, and risk signals in memory. What would you like to adjust?",
      status: "sent",
      tripId: "demo"
    });
  }, [addMessage, messages.length]);

  const sendMessage = async (content: string) => {
    const trimmedContent = content.trim();

    if (!trimmedContent || isStreaming) {
      return;
    }

    addMessage({
      role: "user",
      content: trimmedContent,
      status: "sent",
      tripId: "demo"
    });
    setInput("");
    setStreaming(true);

    const assistantMessage = addMessage({
      role: "assistant",
      content: "",
      status: "sending",
      tripId: "demo"
    });

    let streamedContent = "";

    for (const chunk of responseChunks) {
      await new Promise((resolve) => {
        window.setTimeout(resolve, 220);
      });
      streamedContent += chunk;
      updateMessage(assistantMessage.id, {
        content: streamedContent
      });
    }

    updateMessage(assistantMessage.id, {
      status: "sent"
    });
    setStreaming(false);
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[0.32fr_1fr]">
      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <Badge className="w-fit" variant="secondary">
              Travel AI Chat Assistant
            </Badge>
            <CardTitle>Trip Memory</CardTitle>
            <CardDescription>
              Context-aware responses from itinerary, hotels, budgets, packing, and risk.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            {[
              "Destination: Kyoto",
              "Budget tier: Mid range",
              "Pace: Balanced",
              "Priority: Food, architecture, hidden gems"
            ].map((item) => (
              <div className="rounded-md border bg-background p-3" key={item}>
                {item}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-4 w-4" aria-hidden="true" />
              Conversation History
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {conversationHistory.map((conversation) => (
              <button
                className="focus-ring rounded-md px-3 py-2 text-left text-sm hover:bg-secondary"
                key={conversation}
                type="button"
              >
                {conversation}
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="min-h-[calc(100vh-8rem)]">
        <CardHeader className="gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Kyoto planning chat</CardTitle>
            <CardDescription>Streaming travel assistant with trip-aware answers.</CardDescription>
          </div>
          <Button onClick={clearConversation} type="button" variant="outline">
            Clear
          </Button>
        </CardHeader>
        <CardContent className="flex min-h-[620px] flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto rounded-lg border bg-background p-4">
            {messages.map((message) => {
              const isAssistant = message.role === "assistant";

              return (
                <div
                  className={cn(
                    "flex gap-3",
                    !isAssistant && "justify-end"
                  )}
                  key={message.id}
                >
                  {isAssistant ? (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <Bot className="h-4 w-4" aria-hidden="true" />
                    </span>
                  ) : null}
                  <div
                    className={cn(
                      "max-w-[82%] rounded-lg px-4 py-3 text-sm leading-6",
                      isAssistant
                        ? "border bg-card"
                        : "bg-primary text-primary-foreground"
                    )}
                  >
                    {message.content || (
                      <span className="inline-flex items-center gap-2 text-muted-foreground">
                        <Clock3 className="h-4 w-4 animate-pulse" aria-hidden="true" />
                        Typing
                      </span>
                    )}
                  </div>
                  {!isAssistant ? (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-secondary">
                      <UserRound className="h-4 w-4" aria-hidden="true" />
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {chatStarters.map((starter) => (
              <Button
                key={starter}
                onClick={() => sendMessage(starter)}
                size="sm"
                type="button"
                variant="outline"
              >
                <Sparkles aria-hidden="true" />
                {starter}
              </Button>
            ))}
          </div>

          <form
            className="mt-4 flex flex-col gap-3 md:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              void sendMessage(input);
            }}
          >
            <Textarea
              aria-label="Message"
              className="min-h-12 md:min-h-10"
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask for edits, tradeoffs, hotel help, packing advice, or risk fallbacks."
              value={input}
            />
            <Button className="md:self-end" disabled={isStreaming} type="submit">
              <Send aria-hidden="true" />
              Send
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
