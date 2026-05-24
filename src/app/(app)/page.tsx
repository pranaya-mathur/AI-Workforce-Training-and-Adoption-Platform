import { AppHeader } from "@/components/layout/app-header";
import { RolePathCard, SafetyBanner } from "@/components/dashboard/role-path-card";
import { getCurrentProfile } from "@/actions/auth";
import { getUserProgress } from "@/actions/progress";
import { fetchLearningPaths } from "@/actions/content";
import { getPathProgress } from "@/lib/demo-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Trophy } from "lucide-react";

export default async function HomePage() {
  const profile = await getCurrentProfile();
  const progress = await getUserProgress();
  const paths = await fetchLearningPaths();
  const pathsProgress = paths.map((path) => ({
    path,
    ...getPathProgress(path, progress),
  }));

  const userPath = pathsProgress.find((p) => p.path.role === profile?.role);
  const moduleProgress = progress.filter(
    (p) =>
      !p.module_id.startsWith("quiz-") &&
      !p.module_id.startsWith("scenario-") &&
      !p.module_id.startsWith("lab-")
  );
  const overallCompleted = moduleProgress.filter((p) => p.completed).length;

  return (
    <>
      <AppHeader
        title={`Welcome back, ${profile?.full_name?.split(" ")[0] ?? "Learner"}`}
        description="Track your AI learning journey and role-specific training paths"
        profile={profile}
      />

      <div className="space-y-8 p-4 lg:p-8">
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Your Path Progress
              </CardTitle>
              <BookOpen className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{userPath?.pct ?? 0}%</div>
              <Progress value={userPath?.pct ?? 0} className="mt-2 h-2" />
              <p className="mt-2 text-xs text-muted-foreground">
                {userPath?.completed ?? 0}/{userPath?.total ?? 0} modules in your role path
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Modules Completed
              </CardTitle>
              <Trophy className="size-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{overallCompleted}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                Learning path modules completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Safety Modules
              </CardTitle>
              <Trophy className="size-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {progress.filter((p) => p.module_id.startsWith("safety-") && p.completed).length}/5
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Mandatory safety training complete</p>
            </CardContent>
          </Card>
        </div>

        <SafetyBanner />

        <div>
          <h2 className="mb-4 text-xl font-semibold tracking-tight">My AI Learning Paths</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {pathsProgress.map(({ path, pct, completed, total }) => (
              <RolePathCard
                key={path.id}
                role={path.role}
                title={path.title}
                description={path.description}
                progressPct={pct}
                completed={completed}
                total={total}
                isPrimary={path.role === profile?.role}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
