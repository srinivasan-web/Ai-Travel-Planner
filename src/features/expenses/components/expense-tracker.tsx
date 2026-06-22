"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, BarChart3, CircleDollarSign, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { z } from "zod";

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
import { expenseSeed } from "@/features/travel/travel-data";
import { formatCurrency } from "@/lib/utils";
import { useNotificationStore } from "@/store";
import type { ExpenseItem } from "@/types/travel";

const expenseSchema = z.object({
  day: z.string().min(1, "Choose a day"),
  category: z.enum(["Flights", "Hotels", "Food", "Activities", "Transport", "Shopping"]),
  merchant: z.string().trim().min(2, "Merchant is required"),
  amount: z
    .number({ invalid_type_error: "Amount is required" })
    .positive("Amount must be greater than zero"),
  note: z.string().max(120, "Note cannot exceed 120 characters").optional()
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

const categoryColors: Record<ExpenseItem["category"], string> = {
  Flights: "#2563eb",
  Hotels: "#4f46e5",
  Food: "#0f766e",
  Activities: "#f59e0b",
  Transport: "#64748b",
  Shopping: "#db2777"
};

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function ExpenseTracker() {
  const addNotification = useNotificationStore((state) => state.addNotification);
  const [expenses, setExpenses] = React.useState(expenseSeed);
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      day: "Day 3",
      category: "Food",
      merchant: "",
      amount: 24,
      note: ""
    }
  });

  const totalSpend = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const dailyBudget = 180;
  const categoryData = React.useMemo(() => {
    const totals = expenses.reduce<Record<string, number>>((acc, expense) => {
      acc[expense.category] = (acc[expense.category] ?? 0) + expense.amount;
      return acc;
    }, {});

    return Object.entries(totals).map(([category, amount]) => ({
      category,
      amount,
      color: categoryColors[category as ExpenseItem["category"]]
    }));
  }, [expenses]);

  const dailyData = React.useMemo(() => {
    const totals = expenses.reduce<Record<string, number>>((acc, expense) => {
      acc[expense.day] = (acc[expense.day] ?? 0) + expense.amount;
      return acc;
    }, {});

    return Object.entries(totals).map(([day, amount]) => ({ day, amount }));
  }, [expenses]);

  const highSpendDays = dailyData.filter((day) => day.amount > dailyBudget);

  const onSubmit = (values: ExpenseFormValues) => {
    setExpenses((currentExpenses) => [
      {
        id: createId(),
        day: values.day,
        category: values.category,
        merchant: values.merchant,
        amount: values.amount,
        note: values.note ?? ""
      },
      ...currentExpenses
    ]);
    reset({
      day: values.day,
      category: values.category,
      merchant: "",
      amount: 24,
      note: ""
    });
    addNotification({
      type: "success",
      title: "Expense added",
      description: `${formatCurrency(values.amount)} was added to ${values.day}.`
    });
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <div>
        <Badge variant="secondary">Expense Tracker</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal">
          Daily and trip spending
        </h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Add expenses, monitor categories, compare daily spend, and surface alerts.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-sm text-muted-foreground">Trip Expenses</p>
              <p className="mt-2 text-3xl font-semibold">{formatCurrency(totalSpend)}</p>
            </div>
            <CircleDollarSign className="h-8 w-8 text-primary" aria-hidden="true" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-sm text-muted-foreground">Daily Budget</p>
              <p className="mt-2 text-3xl font-semibold">{formatCurrency(dailyBudget)}</p>
            </div>
            <BarChart3 className="h-8 w-8 text-accent" aria-hidden="true" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-sm text-muted-foreground">Spending Alerts</p>
              <p className="mt-2 text-3xl font-semibold">{highSpendDays.length}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-warning" aria-hidden="true" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.45fr_0.55fr]">
        <Card>
          <CardHeader>
            <CardTitle>Add Expense</CardTitle>
            <CardDescription>Validated expense entry with category tracking.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="day">Day</Label>
                  <Select id="day" {...register("day")}>
                    <option value="Day 1">Day 1</option>
                    <option value="Day 2">Day 2</option>
                    <option value="Day 3">Day 3</option>
                    <option value="Day 4">Day 4</option>
                    <option value="Day 5">Day 5</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Expense Categories</Label>
                  <Select id="category" {...register("category")}>
                    {Object.keys(categoryColors).map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="merchant">Merchant</Label>
                <Input id="merchant" placeholder="Cafe, ticket office, hotel" {...register("merchant")} />
                {errors.merchant ? (
                  <p className="text-sm text-destructive">{errors.merchant.message}</p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  min={1}
                  step="0.01"
                  type="number"
                  {...register("amount", { valueAsNumber: true })}
                />
                {errors.amount ? (
                  <p className="text-sm text-destructive">{errors.amount.message}</p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="note">Note</Label>
                <Input id="note" placeholder="Optional detail" {...register("note")} />
              </div>
              <Button type="submit">
                <Plus aria-hidden="true" />
                Add Expense
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Analytics</CardTitle>
            <CardDescription>Daily expenses and category mix.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 lg:grid-cols-2">
            <div className="h-72">
              <ResponsiveContainer height="100%" width="100%">
                <BarChart data={dailyData}>
                  <XAxis dataKey="day" tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                  <YAxis tickFormatter={(value) => `$${value}`} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} width={54} />
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8
                    }}
                  />
                  <Bar dataKey="amount" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="h-72">
              <ResponsiveContainer height="100%" width="100%">
                <PieChart>
                  <Pie data={categoryData} dataKey="amount" innerRadius={58} nameKey="category" outerRadius={92}>
                    {categoryData.map((entry) => (
                      <Cell fill={entry.color} key={entry.category} />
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
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_0.45fr]">
        <Card>
          <CardHeader>
            <CardTitle>Daily Expenses</CardTitle>
            <CardDescription>Latest expenses synced to the current trip.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {expenses.map((expense) => (
              <div
                className="grid gap-3 rounded-md border bg-background p-3 md:grid-cols-[0.7fr_1fr_auto_auto] md:items-center"
                key={expense.id}
              >
                <div>
                  <p className="font-medium">{expense.merchant}</p>
                  <p className="text-sm text-muted-foreground">{expense.note}</p>
                </div>
                <Badge className="w-fit" variant="secondary">
                  {expense.category}
                </Badge>
                <span className="text-sm text-muted-foreground">{expense.day}</span>
                <span className="font-medium">{formatCurrency(expense.amount)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Spending Alerts</CardTitle>
            <CardDescription>Days over the current daily budget.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {highSpendDays.length > 0 ? (
              highSpendDays.map((day) => (
                <div className="rounded-md border bg-warning/10 p-3" key={day.day}>
                  <p className="font-medium text-warning">{day.day}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatCurrency(day.amount)} spent against {formatCurrency(dailyBudget)}.
                  </p>
                </div>
              ))
            ) : (
              <div className="rounded-md border bg-background p-4 text-sm text-muted-foreground">
                No daily overspend alerts yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
