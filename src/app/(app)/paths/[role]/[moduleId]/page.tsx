import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import { ModuleCompleteButton } from "@/components/dashboard/module-complete-button";
import { ModuleContent } from "@/components/learning/module-content";
import { getCurrentProfile } from "@/actions/auth";
import { getLearningPath, getModuleProgress } from "@/actions/progress";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Clock, Shield } from "lucide-react";
import type { UserRole } from "@/lib/types/database";
import { USER_ROLES } from "@/lib/constants";

interface PageProps {
  params: Promise<{ role: string; moduleId: string }>;
}

export default async function ModulePage({ params }: PageProps) {
  const { role, moduleId } = await params;
  const profile = await getCurrentProfile();
  const path = await getLearningPath(role as UserRole);

  if (!path) notFound();

  const module = path.modules.find((m) => m.id === moduleId);
  if (!module) notFound();

  const modProgress = await getModuleProgress(moduleId);
  const roleLabel = USER_ROLES.find((r) => r.value === role)?.label ?? role;

  return (
    <>
      <AppHeader
        title={module.title}
        description={`${roleLabel} · ${module.duration_minutes} min estimated`}
        profile={profile}
      />

      <div className="mx-auto max-w-3xl space-y-6 p-4 lg:p-8">
        <Link
          href={`/paths/${role}`}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to {roleLabel} path
        </Link>

        <div className="flex flex-wrap gap-2">
          {module.category === "safety" && (
            <Badge className="gap-1 bg-accent/10 text-accent">
              <Shield className="size-3" />
              Safety Module
            </Badge>
          )}
          {module.category === "role_specific" && (
            <Badge variant="secondary">Role-Specific</Badge>
          )}
          <Badge variant="outline" className="gap-1">
            <Clock className="size-3" />
            {module.duration_minutes} min estimated
          </Badge>
          {modProgress?.completed && (
            <Badge className="bg-emerald-500/10 text-emerald-600">
              Completed · {modProgress.score}%
            </Badge>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Module Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="leading-relaxed text-muted-foreground">{module.description}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Training Material</CardTitle>
          </CardHeader>
          <CardContent>
            <ModuleContent content={module.content} />
          </CardContent>
        </Card>

        <ModuleCompleteButton moduleId={moduleId} isComplete={modProgress?.completed ?? false} />
      </div>
    </>
  );
}
