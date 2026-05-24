import type { DepartmentAdoption, DepartmentType, TeamMemberProgress } from "@/lib/types/database";

export type DateRangeDays = 30 | 90;

export type SortKey =
  | "full_name"
  | "department"
  | "role"
  | "progress_pct"
  | "safe_usage_pct"
  | "productivity_lift"
  | "last_active";

export type SortDirection = "asc" | "desc";

export type AdoptionTier = "high" | "medium" | "low";

export function getDeptLabel(dept: string | null): string {
  if (!dept) return "—";
  return dept.charAt(0).toUpperCase() + dept.slice(1).replace(/_/g, " ");
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function getAdoptionTier(pct: number): AdoptionTier {
  if (pct >= 75) return "high";
  if (pct >= 50) return "medium";
  return "low";
}

export function formatRelativeActivity(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function filterTeamByDateRange(
  team: TeamMemberProgress[],
  days: DateRangeDays
): TeamMemberProgress[] {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return team.filter((member) => new Date(member.last_active).getTime() >= cutoff);
}

export function filterAdoptionByDateRange(
  adoption: DepartmentAdoption[],
  days: DateRangeDays
): DepartmentAdoption[] {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return adoption.filter((row) => new Date(row.updated_at).getTime() >= cutoff);
}

export function computeSummaryMetrics(
  adoption: DepartmentAdoption[],
  team: TeamMemberProgress[]
) {
  const adoptionCount = adoption.length || 1;
  const teamCount = team.length || 1;

  return {
    avgAdoption: adoption.reduce((sum, d) => sum + d.adoption_score, 0) / adoptionCount,
    avgSafeUsage: adoption.reduce((sum, d) => sum + d.safe_usage_pct, 0) / adoptionCount,
    avgProductivity: adoption.reduce((sum, d) => sum + d.productivity_lift, 0) / adoptionCount,
    activeLearners: team.length,
    avgProgress: team.reduce((sum, t) => sum + t.progress_pct, 0) / teamCount,
  };
}

export function buildDepartmentPieData(team: TeamMemberProgress[]) {
  const counts = new Map<string, number>();
  for (const member of team) {
    const key = member.department ?? "unknown";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts.entries()).map(([department, value]) => ({
    name: getDeptLabel(department),
    value,
    department,
  }));
}

export function sortTeam(
  team: TeamMemberProgress[],
  key: SortKey,
  direction: SortDirection
): TeamMemberProgress[] {
  const sorted = [...team].sort((a, b) => {
    let cmp = 0;
    switch (key) {
      case "full_name":
        cmp = a.full_name.localeCompare(b.full_name);
        break;
      case "department":
        cmp = (a.department ?? "").localeCompare(b.department ?? "");
        break;
      case "role":
        cmp = (a.role ?? "").localeCompare(b.role ?? "");
        break;
      case "progress_pct":
        cmp = a.progress_pct - b.progress_pct;
        break;
      case "safe_usage_pct":
        cmp = a.safe_usage_pct - b.safe_usage_pct;
        break;
      case "productivity_lift":
        cmp = a.productivity_lift - b.productivity_lift;
        break;
      case "last_active":
        cmp = new Date(a.last_active).getTime() - new Date(b.last_active).getTime();
        break;
    }
    return direction === "asc" ? cmp : -cmp;
  });
  return sorted;
}

export function generateReportCsv(
  team: TeamMemberProgress[],
  adoption: DepartmentAdoption[],
  days: DateRangeDays
): string {
  const exportedAt = new Date().toISOString();
  const teamHeaders =
    "Name,Email,Department,Role,Adoption %,Safe Usage %,Productivity Impact %,Modules Completed,Total Modules,Last Activity\n";
  const teamRows = team
    .map(
      (t) =>
        `"${t.full_name}","${t.email}","${t.department ?? ""}","${t.role ?? ""}",${t.progress_pct},${t.safe_usage_pct},${t.productivity_lift},${t.modules_completed},${t.total_modules},"${t.last_active}"`
    )
    .join("\n");

  const adoptionHeaders =
    "\n\nDepartment,Adoption Score,Safe Usage %,Productivity Lift,Active Learners,Updated At\n";
  const adoptionRows = adoption
    .map(
      (d) =>
        `"${d.department}",${d.adoption_score},${d.safe_usage_pct},${d.productivity_lift},${d.active_learners},"${d.updated_at}"`
    )
    .join("\n");

  const meta = `\n\nReport Period (days),${days}\nExported At,"${exportedAt}"\n`;
  return teamHeaders + teamRows + adoptionHeaders + adoptionRows + meta;
}

export function departmentColor(dept: DepartmentType | string): string {
  const palette: Record<string, string> = {
    marketing: "#14b8a6",
    sales: "#3b82f6",
    finance: "#6366f1",
    operations: "#0ea5e9",
    engineering: "#10b981",
    hr: "#8b5cf6",
    legal: "#64748b",
    executive: "#f59e0b",
    unknown: "#94a3b8",
  };
  return palette[dept] ?? palette.unknown;
}
