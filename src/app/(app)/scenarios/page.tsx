import { AppHeader } from "@/components/layout/app-header";
import { ScenarioGrid } from "@/components/scenarios/scenario-grid";
import { getCurrentProfile } from "@/actions/auth";
import { getUserProgress } from "@/actions/progress";
import { fetchScenariosByRole } from "@/actions/content";

export default async function ScenariosPage() {
  const profile = await getCurrentProfile();
  const progress = await getUserProgress();
  const role = profile?.role ?? "marketing_manager";
  const scenarios = await fetchScenariosByRole(role);

  return (
    <>
      <AppHeader
        title="Scenario Exercises"
        description="Real-world AI dilemmas with context, tasks, and ideal approach guidance"
        profile={profile}
      />
      <div className="p-4 lg:p-8">
        <ScenarioGrid
          defaultRole={role}
          initialScenarios={scenarios}
          progress={progress}
        />
      </div>
    </>
  );
}
