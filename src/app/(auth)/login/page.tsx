import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <AuthShell
      description="Sign in to continue building AI-powered trip plans."
      title="Welcome back"
    >
      <LoginForm />
    </AuthShell>
  );
}
