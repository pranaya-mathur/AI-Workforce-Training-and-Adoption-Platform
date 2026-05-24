"use server";

import { isDemoMode } from "@/lib/config";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { fetchLearningPaths } from "@/actions/content";
import type { DepartmentType, Profile, UserProgress } from "@/lib/types/database";

const DEPARTMENTS: DepartmentType[] = [
  "marketing",
  "sales",
  "finance",
  "operations",
  "engineering",
  "hr",
  "legal",
  "executive",
];

function calcPathProgress(
  pathModules: { id: string }[],
  progress: UserProgress[]
): number {
  const total = pathModules.length;
  if (total === 0) return 0;
  const completed = pathModules.filter((m) =>
    progress.some((p) => p.module_id === m.id && p.completed)
  ).length;
  return Math.round((completed / total) * 100);
}

/** Recompute and upsert department_adoption from live profiles + user_progress. */
export async function refreshDepartmentAdoption(): Promise<void> {
  if (isDemoMode() || !hasAdminClient()) return;

  const supabase = await createClient();
  const admin = createAdminClient();

  const { data: profiles } = (await supabase
    .from("profiles")
    .select("id, department, role, onboarding_completed")
    .eq("onboarding_completed", true)) as { data: Profile[] | null };

  const { data: allProgress } = (await supabase.from("user_progress").select("*")) as {
    data: UserProgress[] | null;
  };

  const paths = await fetchLearningPaths();
  const progressList = allProgress ?? [];
  const profileList = profiles ?? [];

  for (const department of DEPARTMENTS) {
    const deptProfiles = profileList.filter((p) => p.department === department);
    const activeLearners = deptProfiles.length;

    if (activeLearners === 0) continue;

    let totalPct = 0;
    let safetyCompleted = 0;
    let safetyTotal = 0;

    for (const profile of deptProfiles) {
      const path = paths.find((p) => p.role === profile.role);
      if (!path) continue;

      const userProg = progressList.filter((p) => p.user_id === profile.id);
      totalPct += calcPathProgress(path.modules, userProg);

      const safetyMods = path.modules.filter((m) => m.category === "safety");
      safetyTotal += safetyMods.length;
      safetyCompleted += safetyMods.filter((m) =>
        userProg.some((p) => p.module_id === m.id && p.completed)
      ).length;
    }

    const adoptionScore = Math.round(totalPct / activeLearners);
    const safeUsagePct =
      safetyTotal > 0 ? Math.round((safetyCompleted / safetyTotal) * 100) : 90;
    const productivityLift = Math.min(55, Math.round(adoptionScore * 0.45));

    await admin.from("department_adoption").upsert(
      {
        department,
        adoption_score: adoptionScore,
        safe_usage_pct: safeUsagePct,
        productivity_lift: productivityLift,
        active_learners: activeLearners,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "department" }
    );
  }
}
