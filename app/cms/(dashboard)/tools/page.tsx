import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import ToolsAdmin from "@/components/cms/ToolsAdmin";

export const dynamic = "force-dynamic";

export default async function CmsToolsPage() {
  const me = await getCurrentUser();
  if (!me) redirect("/cms/login");
  if (me.role !== "ADMIN") return <p className="text-sm text-ink/60 dark:text-white/60">Only admins can manage Buraaq Tools.</p>;
  return <ToolsAdmin />;
}
