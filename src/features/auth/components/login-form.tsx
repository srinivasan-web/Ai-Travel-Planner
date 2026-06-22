"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLoginMutation } from "@/hooks";
import { loginSchema, type LoginFormValues } from "../auth.schemas";
import { PasswordInput } from "./password-input";

export function LoginForm() {
  const loginMutation = useLoginMutation();
  const {
    formState: { errors },
    handleSubmit,
    register
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  return (
    <form className="space-y-5" onSubmit={handleSubmit((values) => loginMutation.mutate(values))}>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          autoComplete="email"
          id="email"
          inputMode="email"
          placeholder="you@company.com"
          {...register("email")}
        />
        {errors.email ? (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        ) : null}
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="password">Password</Label>
          <Link
            className="text-sm font-medium text-primary hover:underline"
            href="/forgot-password"
          >
            Forgot password
          </Link>
        </div>
        <PasswordInput
          autoComplete="current-password"
          id="password"
          placeholder="Enter your password"
          {...register("password")}
        />
        {errors.password ? (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        ) : null}
      </div>
      <Button className="w-full" isLoading={loginMutation.isPending} type="submit">
        Sign in
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        New to Trao AI?{" "}
        <Link className="font-medium text-primary hover:underline" href="/register">
          Create account
        </Link>
      </p>
    </form>
  );
}
