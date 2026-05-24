import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/config";
import { runPlatformSeed } from "@/actions/content";
import { getCurrentProfile, getCurrentUserId } from "@/actions/auth";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { ProgressSync } from "@/components/progress/progress-sync";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isDemoMode()) {
    await runPlatformSeed();
  }

  const profile = await getCurrentProfile();

  if (!profile) {
    const userId = await getCurrentUserId();
    if (userId) {
      redirect("/onboarding");
    }
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-background">
      {isDemoMode() && <ProgressSync />}
      <AppSidebar profile={profile} />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
