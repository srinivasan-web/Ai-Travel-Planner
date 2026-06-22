"use client";

import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowUpRight, CircleDollarSign, PiggyBank, ShieldCheck, WalletCards } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { budgetBreakdown } from "@/features/travel/travel-data";
import { formatCurrency } from "@/lib/utils";

const summaryCards = [
  {
    label: "Flight Cost",
    value: budgetBreakdown.find((item) => item.id === "flights")?.actual ?? 0,
    icon: ArrowUpRight
  },
  {
    label: "Hotel Cost",
    value: budgetBreakdown.find((item) => item.id === "hotel")?.actual ?? 0,
    icon: WalletCards
  },
  {
    label: "Food Cost",
    value: budgetBreakdown.find((item) => item.id === "food")?.actual ?? 0,
    icon: CircleDollarSign
  },
  {
    label: "Emergency Buffer",
    value: budgetBreakdown.find((item) => item.id === "buffer")?.actual ?? 0,
    icon: ShieldCheck
  }
];

export function BudgetDashboard() {
  const totalActual = budgetBreakdown.reduce((sum, item) => sum + item.actual, 0);
  const totalPlanned = budgetBreakdown.reduce((sum, item) => sum + item.planned, 0);
  const remaining = totalPlanned - totalActual;
  const usedPercentage = Math.round((totalActual / totalPlanned) * 100);

  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <Badge variant="secondary">Budget Dashboard</Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal">
            Spend plan for Kyoto
          </h1>
          <p className="mt-2 text-muted-foreground">
            Track planned vs actual costs across flights, hotels, food, activities,
            and emergency buffer.
          </p>
        </div>
        <Card className="min-w-64">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground">Remaining</p>
                <p className="mt-1 text-2xl font-semibold">{formatCurrency(remaining)}</p>
              </div>
              <PiggyBank className="h-7 w-7 text-primary" aria-hidden="true" />
            </div>
            <Progress className="mt-4" value={usedPercentage} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.label}>
            <CardContent className="flex items-center justify-between gap-4 p-5">
              <div>
                <p className="text-sm text-muted-foreground">{card.label}</p>
                <p className="mt-2 text-2xl font-semibold">{formatCurrency(card.value)}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                <card.icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Budget Breakdown</CardTitle>
            <CardDescription>Actual spend by category.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer height="100%" width="100%">
                <PieChart>
                  <Pie
                    cx="50%"
                    cy="50%"
                    data={budgetBreakdown}
                    dataKey="actual"
                    innerRadius={70}
                    nameKey="label"
                    outerRadius={110}
                    paddingAngle={3}
                  >
                    {budgetBreakdown.map((entry) => (
                      <Cell fill={entry.color} key={entry.id} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Planned vs Actual</CardTitle>
            <CardDescription>Compare category pressure before the trip.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer height="100%" width="100%">
                <BarChart data={budgetBreakdown}>
                  <XAxis
                    axisLine={false}
                    dataKey="label"
                    tickLine={false}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickFormatter={(value) => `$${value}`}
                    tickLine={false}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                    width={56}
                  />
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8
                    }}
                  />
                  <Bar dataKey="planned" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="actual" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Category Controls</CardTitle>
          <CardDescription>Budget guardrails used by the AI planner.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {budgetBreakdown.map((item) => {
            const progress = Math.round((item.actual / item.planned) * 100);

            return (
              <div className="rounded-lg border bg-background p-4" key={item.id}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{item.label}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatCurrency(item.actual)} of {formatCurrency(item.planned)}
                    </p>
                  </div>
                  <Badge variant={progress > 90 ? "warning" : "secondary"}>
                    {progress}%
                  </Badge>
                </div>
                <Progress className="mt-4" value={progress} />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
