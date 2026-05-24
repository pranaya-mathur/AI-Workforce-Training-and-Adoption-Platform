"use server";

import { isDemoMode } from "@/lib/config";
import { DEPARTMENT_ADOPTION, TEAM_PROGRESS } from "@/lib/demo-data";
import { refreshDepartmentAdoption } from "@/actions/adoption";
import { fetchLearningPaths } from "@/actions/content";
import { createClient } from "@/lib/supabase/server";
import type {
  DepartmentAdoption,
  DepartmentType,
  Profile,
  TeamMemberProgress,
  UserProgress,
} from "@/lib/types/database";

function getDepartmentMetrics(
  department: DepartmentType | null,
  adoption: DepartmentAdoption[]
): { safe_usage_pct: number; productivity_lift: number } {
  if (!department) return { safe_usage_pct: 0, productivity_lift: 0 };
  const row = adoption.find((d) => d.department === department);
  return {
    safe_usage_pct: row?.safe_usage_pct ?? 0,
    productivity_lift: row?.productivity_lift ?? 0,
  };
}

function buildTeamProgress(
  profiles: Profile[],
  allProgress: UserProgress[],
  paths: Awaited<ReturnType<typeof fetchLearningPaths>>,
  adoption: DepartmentAdoption[]
): TeamMemberProgress[] {
  return profiles.map((profile) => {
    const path = paths.find((p) => p.role === profile.role);
    const total = path?.modules.length ?? 12;
    const userProg = allProgress.filter((p) => p.user_id === profile.id && p.completed);
    const moduleIds = new Set(path?.modules.map((m) => m.id) ?? []);
    const modulesCompleted = userProg.filter((p) => moduleIds.has(p.module_id)).length;
    const progressPct = total > 0 ? Math.round((modulesCompleted / total) * 100) : 0;
    const lastActive =
      userProg.sort(
        (a, b) =>
          new Date(b.last_updated).getTime() - new Date(a.last_updated).getTime()
      )[0]?.last_updated ?? profile.updated_at;

    const deptMetrics = getDepartmentMetrics(profile.department, adoption);
    const safeUsage = Math.min(
      100,
      Math.round(deptMetrics.safe_usage_pct * 0.7 + progressPct * 0.3)
    );
    const productivity = Math.round(
      deptMetrics.productivity_lift * 0.6 + progressPct * 0.15
    );

    return {
      id: profile.id,
      full_name: profile.full_name ?? profile.email,
      email: profile.email,
      avatar_url: profile.avatar_url,
      role: profile.role,
      department: profile.department,
      progress_pct: progressPct,
      safe_usage_pct: safeUsage,
      productivity_lift: productivity,
      modules_completed: modulesCompleted,
      total_modules: total,
      last_active: lastActive,
    };
  });
}

export async function getDepartmentAdoption(): Promise<DepartmentAdoption[]> {
  if (isDemoMode()) {
    return DEPARTMENT_ADOPTION;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("department_adoption")
    .select("*")
    .order("adoption_score", { ascending: false }) as {
    data: DepartmentAdoption[] | null;
    error: { message: string } | null;
  };

  if (error) {
    console.error("getDepartmentAdoption:", error.message);
    return DEPARTMENT_ADOPTION;
  }

  if (!data?.length) {
    await refreshDepartmentAdoption();
    const { data: refreshed } = await supabase
      .from("department_adoption")
      .select("*")
      .order("adoption_score", { ascending: false }) as { data: DepartmentAdoption[] | null };
    return refreshed ?? DEPARTMENT_ADOPTION;
  }

  return data;
}

export async function getTeamProgress(): Promise<TeamMemberProgress[]> {
  if (isDemoMode()) {
    return TEAM_PROGRESS;
  }

  const supabase = await createClient();
  const [paths, adoption] = await Promise.all([
    fetchLearningPaths(),
    getDepartmentAdoption(),
  ]);

  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("onboarding_completed", true)
    .order("full_name") as { data: Profile[] | null; error: { message: string } | null };

  if (profileError) {
    console.error("getTeamProgress profiles:", profileError.message);
    return TEAM_PROGRESS;
  }

  const { data: allProgress, error: progressError } = await supabase
    .from("user_progress")
    .select("*") as { data: UserProgress[] | null; error: { message: string } | null };

  if (progressError) {
    console.error("getTeamProgress progress:", progressError.message);
    return TEAM_PROGRESS;
  }

  if (!profiles?.length) return [];

  return buildTeamProgress(profiles, allProgress ?? [], paths, adoption);
}

export async function getReportsData(): Promise<{
  adoption: DepartmentAdoption[];
  team: TeamMemberProgress[];
}> {
  const adoption = await getDepartmentAdoption();
  const team = isDemoMode()
    ? TEAM_PROGRESS
    : await getTeamProgressWithAdoption(adoption);
  return { adoption, team };
}

async function getTeamProgressWithAdoption(
  adoption: DepartmentAdoption[]
): Promise<TeamMemberProgress[]> {
  const supabase = await createClient();
  const paths = await fetchLearningPaths();

  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("onboarding_completed", true)
    .order("full_name") as { data: Profile[] | null; error: { message: string } | null };

  if (profileError || !profiles?.length) return [];

  const { data: allProgress } = await supabase
    .from("user_progress")
    .select("*") as { data: UserProgress[] | null };

  return buildTeamProgress(profiles, allProgress ?? [], paths, adoption);
}
