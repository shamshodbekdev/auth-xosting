import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { pageMetadata } from "@/lib/page-meta";

export const generateMetadata = () => pageMetadata("login");

export default function Page() {
  return (
    <AuthShell page="login">
      <LoginForm />
    </AuthShell>
  );
}
