import AuthShell from "@/components/auth/AuthShell";

// Sign-in and registration pages for the proofreading desk.
export default function ProofreadAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthShell
      headline="Every story is checked here before it goes live."
      text="Sign in to the proofreading desk to review and approve news and articles. New proofreaders can request access, and an admin approves each account."
    >
      {children}
    </AuthShell>
  );
}
