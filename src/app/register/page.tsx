import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { pageMetadata } from "@/lib/page-meta";

export const generateMetadata = () => pageMetadata("register");

export default function Page() {
  return (
    <AuthShell page="register">
      <RegisterForm />
    </AuthShell>
  );
}
