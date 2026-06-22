"use client";

import {
  Bar,
  BarChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { CloudRain, ShieldAlert, UsersRound, WalletCards } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { riskSignals } from "@/features/travel/travel-data";
import { cn } from "@/lib/utils";

const riskIcons = {
  weather: CloudRain,
  safety: ShieldAlert,
  crowds: UsersRound,
  budget: WalletCards
};

const toneClasses = {
  low: "bg-success/10 text-success",
  medium: "bg-warning/10 text-warning",
  high: "bg-destructive/10 text-destructive"
};

export function RiskDashboard() {
  const averageRisk = Math.round(
    riskSignals.reduce((sum, signal) => sum + signal.score, 0) / riskSignals.length
  );
  const chartData = riskSignals.map((signal) => ({
    label: signal.label.replace(" Risk", ""),
    score: signal.score
  }));

  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <Badge variant="secondary">Travel Risk Dashboard</Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal">
            Risk posture for Kyoto
          </h1>
          <p className="mt-2 text-muted-foreground">
            Weather, safety, crowd, and budget risks with AI recommendations.
          </p>
        </div>
        <Card className="min-w-64">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Risk Score</p>
            <div className="mt-2 flex items-end justify-between gap-3">
              <p className="text-4xl font-semibold">{averageRisk}</p>
              <Badge variant={averageRisk > 70 ? "destructive" : averageRisk > 40 ? "warning" : "success"}>
                Medium-low
              </Badge>
            </div>
            <Progress className="mt-4" value={averageRisk} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {riskSignals.map((signal) => {
          const Icon = riskIcons[signal.id as keyof typeof riskIcons];

          return (
            <Card key={signal.id}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-md",
                      toneClasses[signal.tone]
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <Badge variant={signal.tone === "low" ? "success" : signal.tone === "medium" ? "warning" : "destructive"}>
                    {signal.score}/100
                  </Badge>
                </div>
                <p className="mt-4 font-medium">{signal.label}</p>
                <Progress className="mt-3" value={signal.score} />
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {signal.recommendation}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Risk Radar</CardTitle>
            <CardDescription>Relative risk levels by travel surface.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer height="100%" width="100%">
                <RadarChart data={chartData}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis
                    dataKey="label"
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  />
                  <Radar
                    dataKey="score"
                    fill="#2563eb"
                    fillOpacity={0.28}
                    stroke="#2563eb"
                    strokeWidth={2}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Risk Breakdown</CardTitle>
            <CardDescription>Score comparison for trip operations.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer height="100%" width="100%">
                <BarChart data={chartData} layout="vertical">
                  <XAxis
                    axisLine={false}
                    domain={[0, 100]}
                    tickLine={false}
                    type="number"
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    dataKey="label"
                    tickLine={false}
                    type="category"
                    width={78}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8
                    }}
                  />
                  <Bar dataKey="score" fill="#4f46e5" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recommendations</CardTitle>
          <CardDescription>Actions the AI risk advisor would keep in trip memory.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {riskSignals.map((signal) => (
            <div className="rounded-lg border bg-background p-4" key={signal.id}>
              <p className="font-medium">{signal.label}</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {signal.recommendation}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
