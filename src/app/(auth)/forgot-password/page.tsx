import { AuthShell } from "@/features/auth/components/auth-shell";
import { ForgotPasswordForm } from "@/features/auth/components/recovery-forms";

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      description="Enter your email and we will send recovery instructions."
      title="Recover access"
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
