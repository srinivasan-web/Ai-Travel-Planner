"use client";

import * as React from "react";
import { Database, Moon, ShieldCheck, Sparkles, Webhook } from "lucide-react";
import { useTheme } from "next-themes";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNotificationStore } from "@/store";

export function SettingsPanel() {
  const { resolvedTheme, setTheme } = useTheme();
  const addNotification = useNotificationStore((state) => state.addNotification);
  const [settings, setSettings] = React.useState({
    aiMemory: true,
    autosave: true,
    betaAgents: false,
    spendWarnings: true
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings((current) => ({
      ...current,
      [key]: !current[key]
    }));
  };

  const saveSettings = () => {
    addNotification({
      type: "success",
      title: "Settings saved",
      description: "Workspace preferences are ready."
    });
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <div>
        <Badge variant="secondary">Settings</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal">
          Workspace settings
        </h1>
        <p className="mt-2 text-muted-foreground">
          Configure AI memory, notifications, integrations, security, and defaults.
        </p>
      </div>

      <Tabs defaultValue="workspace">
        <TabsList aria-label="Settings sections" className="flex flex-wrap">
          <TabsTrigger value="workspace">Workspace</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="workspace">
          <div className="grid gap-6 xl:grid-cols-[0.7fr_0.3fr]">
            <Card>
              <CardHeader>
                <CardTitle>Planning Preferences</CardTitle>
                <CardDescription>Defaults for generation and trip memory.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                {[
                  {
                    key: "aiMemory",
                    label: "Trip Memory",
                    description: "Let agents remember itinerary, budget, hotel, risk, and packing context."
                  },
                  {
                    key: "autosave",
                    label: "Auto Save",
                    description: "Save itinerary edits and checklist changes automatically."
                  },
                  {
                    key: "betaAgents",
                    label: "Beta Agents",
                    description: "Enable experimental restaurant and local transit advisors."
                  },
                  {
                    key: "spendWarnings",
                    label: "Spending Alerts",
                    description: "Warn when daily expenses exceed the trip budget model."
                  }
                ].map((item) => (
                  <div
                    className="flex items-center justify-between gap-4 rounded-md border bg-background p-4"
                    key={item.key}
                  >
                    <div className="flex items-start gap-3">
                      <Sparkles className="mt-0.5 h-4 w-4 text-primary" aria-hidden="true" />
                      <div>
                        <p className="font-medium">{item.label}</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={settings[item.key as keyof typeof settings]}
                      onClick={() => toggleSetting(item.key as keyof typeof settings)}
                    />
                  </div>
                ))}
                <Button className="w-fit" onClick={saveSettings} type="button">
                  Save Settings
                </Button>
              </CardContent>
            </Card>

            <Card className="h-fit">
              <CardHeader>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>Dark mode support for the dashboard shell.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-4 rounded-md border bg-background p-4">
                  <div className="flex items-center gap-3">
                    <Moon className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span className="font-medium">Dark mode</span>
                  </div>
                  <Switch
                    checked={resolvedTheme === "dark"}
                    onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="density">Interface density</Label>
                  <Select id="density" defaultValue="comfortable">
                    <option value="comfortable">Comfortable</option>
                    <option value="compact">Compact</option>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="integrations">
          <div className="grid gap-4 lg:grid-cols-3">
            {[
              {
                icon: Database,
                title: "Travel API",
                description: "Backend trip, itinerary, and auth endpoints.",
                status: "Connected"
              },
              {
                icon: Webhook,
                title: "Webhook Events",
                description: "Emit trip generated, expense added, and risk changed events.",
                status: "Ready"
              },
              {
                icon: Sparkles,
                title: "AI Provider",
                description: "Agent generation, packing list, and chat streaming adapter.",
                status: "Sandbox"
              }
            ].map((integration) => (
              <Card key={integration.title}>
                <CardHeader>
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <integration.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <CardTitle>{integration.title}</CardTitle>
                  <CardDescription>{integration.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Badge variant="success">{integration.status}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security</CardTitle>
              <CardDescription>Session and data protection controls.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="rounded-md border bg-background p-4">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-success" aria-hidden="true" />
                  <p className="font-medium">Session protection</p>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  API client clears invalid sessions and redirects users through auth.
                </p>
              </div>
              <div className="rounded-md border bg-background p-4">
                <Label htmlFor="session-timeout">Session timeout</Label>
                <Input className="mt-2" defaultValue="7 days" id="session-timeout" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
