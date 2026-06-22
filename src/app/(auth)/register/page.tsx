import { AuthShell } from "@/features/auth/components/auth-shell";
import { RegisterForm } from "@/features/auth/components/register-form";

export default function RegisterPage() {
  return (
    <AuthShell
      description="Create your workspace for itineraries, budgets, hotels, packing, and risk."
      title="Create your account"
    >
      <RegisterForm />
    </AuthShell>
  );
}
