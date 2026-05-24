import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import { getCurrentProfile } from "@/actions/auth";
import { getLearningPath, getUserProgress } from "@/actions/progress";
import { USER_ROLES } from "@/lib/constants";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Shield, Clock, CheckCircle2, Circle, ArrowLeft } from "lucide-react";
import type { LearningModule, UserRole } from "@/lib/types/database";
import { getPathProgress } from "@/lib/demo-data";

interface PageProps {
  params: Promise<{ role: string }>;
}

export default async function RolePathPage({ params }: PageProps) {
  const { role } = await params;
  const profile = await getCurrentProfile();
  const path = await getLearningPath(role as UserRole);

  if (!path) notFound();

  const progress = await getUserProgress();
  const { pct, completed, total } = getPathProgress(path, progress);
  const roleLabel = USER_ROLES.find((r) => r.value === role)?.label ?? role;

  const safetyModules = path.modules.filter((m) => m.category === "safety");
  const roleModules = path.modules.filter((m) => m.category === "role_specific");

  return (
    <>
      <AppHeader title={roleLabel} description={path.description} profile={profile} />

      <div className="space-y-6 p-4 lg:p-8">
        <Link
          href="/paths"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to all paths
        </Link>

        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <h2 className="text-2xl font-bold">{path.title}</h2>
              <p className="mt-1 text-muted-foreground">{completed} of {total} modules completed</p>
            </div>
            <div className="w-full max-w-xs space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span>Overall Progress</span>
                <span>{pct}%</span>
              </div>
              <Progress value={pct} className="h-3" />
            </div>
          </CardContent>
        </Card>

        <ModuleSection
          title="AI Safety Modules"
          subtitle="Complete all 5 before role-specific training"
          icon={<Shield className="size-4 text-accent" />}
          modules={safetyModules}
          progress={progress}
          role={role as UserRole}
        />

        <ModuleSection
          title={`${roleLabel} Modules`}
          subtitle="Role-specific AI skills and workflows"
          modules={roleModules}
          progress={progress}
          role={role as UserRole}
        />
      </div>
    </>
  );
}

function ModuleSection({
  title,
  subtitle,
  icon,
  modules,
  progress,
  role,
}: {
  title: string;
  subtitle: string;
  icon?: React.ReactNode;
  modules: LearningModule[];
  progress: Awaited<ReturnType<typeof getUserProgress>>;
  role: UserRole;
}) {
  return (
    <div>
      <div className="mb-4">
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          {icon}
          {title}
        </h3>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="grid gap-3">
        {modules.map((mod, index) => {
          const modProgress = progress.find((p) => p.module_id === mod.id);
          const isComplete = modProgress?.completed;

          return (
            <Link key={mod.id} href={`/paths/${role}/${mod.id}`}>
              <Card className="transition-all hover:border-primary/30 hover:shadow-md">
                <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-2">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-base">{mod.title}</CardTitle>
                      {isComplete ? (
                        <Badge className="bg-emerald-500/10 text-emerald-600">
                          <CheckCircle2 className="mr-1 size-3" />
                          Complete
                        </Badge>
                      ) : (
                        <Badge variant="outline">
                          <Circle className="mr-1 size-3" />
                          Not started
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="mt-1">{mod.description}</CardDescription>
                  </div>
                  <Badge variant="secondary" className="shrink-0 gap-1">
                    <Clock className="size-3" />
                    {mod.duration_minutes}m
                  </Badge>
                </CardHeader>
                {modProgress?.score && (
                  <CardContent className="pt-0 pl-18">
                    <p className="text-xs text-muted-foreground">Score: {modProgress.score}%</p>
                  </CardContent>
                )}
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
