import Link from "next/link";
import { AppHeader } from "@/components/layout/app-header";
import { SafetyBanner } from "@/components/dashboard/role-path-card";
import { getCurrentProfile } from "@/actions/auth";
import { getUserProgress } from "@/actions/progress";
import { fetchLearningPaths } from "@/actions/content";
import { getPathProgress } from "@/lib/demo-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Clock, Shield } from "lucide-react";
import { USER_ROLES } from "@/lib/constants";
import type { LearningModule, LearningPath, UserProgress, UserRole } from "@/lib/types/database";

export default async function PathsPage() {
  const profile = await getCurrentProfile();
  const progress = await getUserProgress();
  const allPaths = await fetchLearningPaths();
  const userRole = profile?.role ?? "marketing_manager";
  const userPath = allPaths.find((p) => p.role === userRole) ?? allPaths[0];
  const otherPaths = allPaths.filter((p) => p.role !== userRole);

  return (
    <>
      <AppHeader
        title="Learning Paths"
        description="Role-based AI training with mandatory safety modules"
        profile={profile}
      />

      <div className="space-y-8 p-4 lg:p-8">
        <SafetyBanner />

        <section>
          <h2 className="mb-4 text-xl font-semibold tracking-tight">Your Learning Path</h2>
          <PathCard path={userPath} progress={progress} isPrimary />
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold text-muted-foreground">All Role Paths</h2>
          <div className="space-y-6">
            {otherPaths.map((path) => (
              <PathCard key={path.id} path={path} progress={progress} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function PathCard({
  path,
  progress,
  isPrimary,
}: {
  path: LearningPath;
  progress: UserProgress[];
  isPrimary?: boolean;
}) {
  const { pct, completed, total } = getPathProgress(path, progress);
  const roleLabel = USER_ROLES.find((r) => r.value === path.role)?.label;
  const safetyModules = path.modules.filter((m) => m.category === "safety");
  const roleModules = path.modules.filter((m) => m.category === "role_specific");

  return (
    <Card
      className={`overflow-hidden ${isPrimary ? "border-primary/30 ring-1 ring-primary/10" : ""}`}
    >
      <CardHeader className="border-b bg-muted/30">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <CardTitle>{path.title}</CardTitle>
              {isPrimary && (
                <Badge className="bg-accent text-accent-foreground">Your Role</Badge>
              )}
            </div>
            <CardDescription className="max-w-3xl leading-relaxed">{path.description}</CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{pct}%</div>
            <p className="text-xs text-muted-foreground">
              {completed}/{total} modules complete
            </p>
          </div>
        </div>
        <Progress value={pct} className="mt-3 h-2" />
      </CardHeader>
      <CardContent className="grid gap-6 p-6 lg:grid-cols-2">
        <ModuleList
          title="Safety Modules (Required)"
          icon={<Shield className="size-4 text-accent" />}
          modules={safetyModules}
          pathRole={path.role}
          progress={progress}
        />
        <ModuleList
          title={`${roleLabel} Modules`}
          modules={roleModules}
          pathRole={path.role}
          progress={progress}
        />
      </CardContent>
      <div className="border-t px-6 py-3">
        <Link
          href={`/paths/${path.role}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          View full path <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </Card>
  );
}

function ModuleList({
  title,
  icon,
  modules,
  pathRole,
  progress,
}: {
  title: string;
  icon?: React.ReactNode;
  modules: LearningModule[];
  pathRole: UserRole;
  progress: UserProgress[];
}) {
  return (
    <div>
      <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        {icon}
        {title}
      </h4>
      <ul className="space-y-3">
        {modules.map((mod) => {
          const modProgress = progress.find((p) => p.module_id === mod.id);
          return (
            <li key={mod.id}>
              <Link
                href={`/paths/${pathRole}/${mod.id}`}
                className="block rounded-lg border p-4 transition-colors hover:border-primary/30 hover:bg-muted/40"
              >
                <div className="mb-1 flex items-start justify-between gap-2">
                  <span className="text-sm font-medium leading-snug">{mod.title}</span>
                  {modProgress?.completed ? (
                    <Badge variant="secondary" className="shrink-0 bg-emerald-500/10 text-emerald-600">
                      Done
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="shrink-0 gap-1">
                      <Clock className="size-3" />
                      {mod.duration_minutes} min
                    </Badge>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{mod.description}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
