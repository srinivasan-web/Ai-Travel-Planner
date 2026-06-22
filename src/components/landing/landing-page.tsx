"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  CalendarDays,
  CircleDollarSign,
  Luggage,
  Map,
  ShieldCheck,
  Sparkles,
  Star
} from "lucide-react";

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

const features = [
  {
    title: "Adaptive itineraries",
    description: "AI-generated day plans with morning, afternoon, and evening flow.",
    icon: CalendarDays
  },
  {
    title: "Budget intelligence",
    description: "Live budget categories, buffers, and overspend signals.",
    icon: CircleDollarSign
  },
  {
    title: "Travel risk radar",
    description: "Weather, crowd, safety, and budget risk scores in one workspace.",
    icon: ShieldCheck
  },
  {
    title: "Packing memory",
    description: "Trip-aware checklists that keep progress synced.",
    icon: Luggage
  }
];

const agents = [
  "Trip planner",
  "Hotel matcher",
  "Budget analyst",
  "Packing assistant",
  "Risk advisor"
];

const testimonials = [
  {
    quote:
      "The itinerary read like a local had planned it, but the budget controls felt enterprise-grade.",
    name: "Maya R.",
    role: "Product Manager"
  },
  {
    quote:
      "The risk view and packing assistant made the trip feel calm before we even left.",
    name: "Arjun S.",
    role: "Founder"
  },
  {
    quote:
      "I liked that it did not just generate ideas. It helped us compare, edit, and commit.",
    name: "Priya K.",
    role: "Design Lead"
  }
];

export function LandingPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="relative min-h-[92vh] overflow-hidden">
        <Image
          alt="A coastal city at sunset for AI travel planning"
          className="object-cover"
          fill
          priority
          sizes="100vw"
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2400&q=85"
        />
        <div className="absolute inset-0 bg-slate-950/55" />
        <div className="relative z-10 mx-auto flex min-h-[92vh] max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between">
            <Link className="flex items-center gap-2 text-white" href="/">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white text-slate-950">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-lg font-semibold">Trao AI</span>
            </Link>
            <div className="flex items-center gap-2">
              <Button asChild className="hidden bg-white text-slate-950 hover:bg-white/90 sm:inline-flex" variant="secondary">
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Start planning</Link>
              </Button>
            </div>
          </nav>

          <div className="grid flex-1 items-center gap-10 py-16 lg:grid-cols-[1.05fr_0.95fr]">
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="max-w-3xl text-white"
              initial={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <Badge className="mb-5 border-white/20 bg-white/15 text-white backdrop-blur">
                AI travel workspace
              </Badge>
              <h1 className="text-balance text-5xl font-semibold tracking-normal sm:text-6xl lg:text-7xl">
                Trao AI
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-100">
                Plan trips with agentic itinerary generation, hotel reasoning,
                risk signals, packing memory, budgets, and travel chat in one
                clean workspace.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/trips/new">
                    Generate a trip
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild className="border-white/30 bg-white/10 text-white hover:bg-white/20" size="lg" variant="outline">
                  <Link href="/dashboard">View dashboard</Link>
                </Button>
              </div>
            </motion.div>

            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg border border-white/20 bg-white/90 p-3 shadow-2xl backdrop-blur dark:bg-slate-950/85"
              initial={{ opacity: 0, y: 32 }}
              transition={{ delay: 0.1, duration: 0.7, ease: "easeOut" }}
            >
              <div className="rounded-md border bg-card p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium">Plan your next route</p>
                    <p className="text-xs text-muted-foreground">
                      AI draft in under a minute
                    </p>
                  </div>
                  <Badge variant="success">Live</Badge>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                  <Input aria-label="Destination" defaultValue="Kyoto, Japan" />
                  <Button type="button" variant="secondary">
                    <Map aria-hidden="true" />
                    7 days
                  </Button>
                  <Button type="button">
                    <Bot aria-hidden="true" />
                    Generate
                  </Button>
                </div>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {["Budget fit", "Risk score", "Packing"].map((label, index) => (
                  <div className="rounded-md border bg-card p-4" key={label}>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="mt-2 text-2xl font-semibold">
                      {index === 0 ? "92%" : index === 1 ? "Low" : "34"}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <Badge variant="secondary">Product system</Badge>
          <h2 className="mt-4 text-3xl font-semibold tracking-normal">
            Built for planning, changing, and actually taking the trip
          </h2>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardHeader>
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <feature.icon aria-hidden="true" className="h-5 w-5" />
                </div>
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y bg-secondary/50">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div>
            <Badge variant="outline">AI agent stack</Badge>
            <h2 className="mt-4 text-3xl font-semibold tracking-normal">
              Specialized agents with shared trip memory
            </h2>
            <p className="mt-4 text-muted-foreground">
              Each agent focuses on one decision surface, while the workspace
              keeps destination, budget, interests, and constraints consistent.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {agents.map((agent) => (
              <Card className="bg-card/80" key={agent}>
                <CardContent className="flex items-center gap-3 p-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-accent-foreground">
                    <Bot className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-medium">{agent}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.name}>
              <CardContent className="p-6">
                <div className="flex text-warning">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star className="h-4 w-4 fill-current" key={index} />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-6">{testimonial.quote}</p>
                <p className="mt-5 font-medium">{testimonial.name}</p>
                <p className="text-sm text-muted-foreground">{testimonial.role}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-lg bg-slate-950 p-8 text-white md:p-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-semibold tracking-normal">
                Build the trip workspace your users remember
              </h2>
              <p className="mt-3 max-w-2xl text-slate-300">
                Start with itinerary generation, then layer budgets, risk,
                hotels, packing, chat, and expenses without changing the core
                architecture.
              </p>
            </div>
            <Button asChild className="bg-white text-slate-950 hover:bg-white/90" size="lg">
              <Link href="/register">
                Create account
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
