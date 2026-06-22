"use client";

import * as React from "react";
import { CheckCircle2, Cloud, Luggage, RotateCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { packingGroups } from "@/features/travel/travel-data";
import { useNotificationStore } from "@/store";

export function PackingAssistant() {
  const addNotification = useNotificationStore((state) => state.addNotification);
  const [groups, setGroups] = React.useState(packingGroups);
  const [syncing, setSyncing] = React.useState(false);

  const allItems = groups.flatMap((group) => group.items);
  const completedItems = allItems.filter((item) => item.done).length;
  const completionPercentage = Math.round((completedItems / allItems.length) * 100);
  const essentialRemaining = allItems.filter(
    (item) => item.essential && !item.done
  ).length;

  const toggleItem = (groupId: string, itemId: string) => {
    setGroups((currentGroups) =>
      currentGroups.map((group) =>
        group.id === groupId
          ? {
              ...group,
              items: group.items.map((item) =>
                item.id === itemId ? { ...item, done: !item.done } : item
              )
            }
          : group
      )
    );
  };

  const syncChecklist = async () => {
    setSyncing(true);

    await new Promise((resolve) => {
      window.setTimeout(resolve, 700);
    });

    setSyncing(false);
    addNotification({
      type: "success",
      title: "Packing checklist synced",
      description: "Completion state was saved to trip memory."
    });
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <Badge variant="secondary">AI Packing Assistant</Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal">
            Kyoto packing checklist
          </h1>
          <p className="mt-2 text-muted-foreground">
            Trip-aware categories with completion tracking and database sync state.
          </p>
        </div>
        <Button isLoading={syncing} onClick={syncChecklist} type="button">
          <Cloud aria-hidden="true" />
          Sync Checklist
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-sm text-muted-foreground">Completion</p>
              <p className="mt-2 text-3xl font-semibold">{completionPercentage}%</p>
            </div>
            <CheckCircle2 className="h-8 w-8 text-success" aria-hidden="true" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-sm text-muted-foreground">Packed items</p>
              <p className="mt-2 text-3xl font-semibold">
                {completedItems}/{allItems.length}
              </p>
            </div>
            <Luggage className="h-8 w-8 text-primary" aria-hidden="true" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-sm text-muted-foreground">Essentials left</p>
              <p className="mt-2 text-3xl font-semibold">{essentialRemaining}</p>
            </div>
            <RotateCw className="h-8 w-8 text-warning" aria-hidden="true" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Progress Tracking</CardTitle>
          <CardDescription>Completion percentage across all categories.</CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={completionPercentage} />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        {groups.map((group) => {
          const completeCount = group.items.filter((item) => item.done).length;

          return (
            <Card key={group.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle>{group.title}</CardTitle>
                    <CardDescription className="mt-2">{group.description}</CardDescription>
                  </div>
                  <Badge variant="secondary">
                    {completeCount}/{group.items.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="grid gap-3">
                {group.items.map((item) => (
                  <label
                    className="flex cursor-pointer items-start gap-3 rounded-md border bg-background p-3 hover:bg-secondary/60"
                    key={item.id}
                  >
                    <Checkbox
                      checked={item.done}
                      onChange={() => toggleItem(group.id, item.id)}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{item.label}</span>
                      {item.essential ? (
                        <span className="mt-1 block text-xs text-muted-foreground">
                          Essential
                        </span>
                      ) : null}
                    </span>
                  </label>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
