import AuthShell from "@/components/auth/AuthShell";

// Sign-in, registration and password pages for the CMS.
export default function CmsAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthShell
      headline="Where Buraaq Times stories are written, edited and published."
      text="Sign in to draft, edit and publish. New writers can ask to join, and an admin approves each account."
    >
      {children}
    </AuthShell>
  );
}
