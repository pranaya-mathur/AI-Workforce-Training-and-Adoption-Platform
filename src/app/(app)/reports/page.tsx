import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/actions/auth";
import { getReportsData } from "@/actions/reports";
import { ReportsDashboard } from "@/components/reports/reports-dashboard";

export default async function ReportsPage() {
  const profile = await getCurrentProfile();

  if (!profile?.is_manager && !profile?.is_admin) {
    redirect("/");
  }

  const { adoption, team } = await getReportsData();

  return (
    <div className="min-h-full bg-gradient-to-b from-muted/30 via-background to-background">
      <div className="mx-auto max-w-[1400px] space-y-6 p-4 lg:p-8">
        <ReportsDashboard adoption={adoption} team={team} />
      </div>
    </div>
  );
}
