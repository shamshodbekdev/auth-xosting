import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotForm } from "@/components/auth/ForgotForm";
import { pageMetadata } from "@/lib/page-meta";

export const generateMetadata = () => pageMetadata("forgot");

export default function Page() {
  return (
    <AuthShell page="forgot">
      <ForgotForm />
    </AuthShell>
  );
}
