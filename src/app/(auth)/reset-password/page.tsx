import { AuthShell } from "@/features/auth/components/auth-shell";
import { ResetPasswordForm } from "@/features/auth/components/recovery-forms";

export default function ResetPasswordPage() {
  return (
    <AuthShell
      description="Choose a new password for your travel workspace."
      title="Reset password"
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
