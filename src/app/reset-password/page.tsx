import { AuthShell } from "@/components/auth/AuthShell";
import { ResetForm } from "@/components/auth/ResetForm";
import { pageMetadata } from "@/lib/page-meta";

export const generateMetadata = () => pageMetadata("reset");

export default function Page() {
  return (
    <AuthShell page="reset">
      <ResetForm />
    </AuthShell>
  );
}
