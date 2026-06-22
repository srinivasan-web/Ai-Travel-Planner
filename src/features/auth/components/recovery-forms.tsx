"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNotificationStore } from "@/store";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues
} from "../auth.schemas";
import { PasswordInput } from "./password-input";

export function ForgotPasswordForm() {
  const addNotification = useNotificationStore((state) => state.addNotification);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: ""
    }
  });

  return (
    <form
      className="space-y-5"
      onSubmit={handleSubmit(async () => {
        addNotification({
          type: "info",
          title: "Reset link requested",
          description: "Password recovery API wiring can plug in here."
        });
      })}
    >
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
      <Button className="w-full" isLoading={isSubmitting} type="submit">
        Send reset link
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link className="font-medium text-primary hover:underline" href="/login">
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const addNotification = useNotificationStore((state) => state.addNotification);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: ""
    }
  });

  return (
    <form
      className="space-y-5"
      onSubmit={handleSubmit(async () => {
        addNotification({
          type: "success",
          title: "Password updated",
          description: "You can now sign in with the new password."
        });
      })}
    >
      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <PasswordInput
          autoComplete="new-password"
          id="password"
          placeholder="Create a strong password"
          {...register("password")}
        />
        {errors.password ? (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        ) : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <PasswordInput
          autoComplete="new-password"
          id="confirmPassword"
          placeholder="Re-enter your password"
          {...register("confirmPassword")}
        />
        {errors.confirmPassword ? (
          <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
        ) : null}
      </div>
      <Button className="w-full" isLoading={isSubmitting} type="submit">
        Reset password
      </Button>
    </form>
  );
}
