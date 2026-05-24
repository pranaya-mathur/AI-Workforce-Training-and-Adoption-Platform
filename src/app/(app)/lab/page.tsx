import { AppHeader } from "@/components/layout/app-header";
import { PromptLab } from "@/components/lab/prompt-lab";
import { getCurrentProfile } from "@/actions/auth";
import { fetchPromptExamplesByRole } from "@/actions/content";

export default async function LabPage() {
  const profile = await getCurrentProfile();
  const role = profile?.role ?? "marketing_manager";
  const promptExamples = await fetchPromptExamplesByRole(role);

  return (
    <>
      <AppHeader
        title="Prompt Practice Lab"
        description="Interactive split-screen prompt evaluation with safety and effectiveness scoring"
        profile={profile}
      />
      <div className="p-4 lg:p-8">
        <PromptLab
          defaultRole={role}
          defaultDepartment={profile?.department ?? "marketing"}
          promptExamples={promptExamples}
        />
      </div>
    </>
  );
}
