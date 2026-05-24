import type { ComponentType } from "react";
import Link from "next/link";
import {
  Briefcase,
  Calculator,
  Code2,
  Megaphone,
  Settings2,
  Shield,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import type { UserRole } from "@/lib/types/database";

const ROLE_ICONS: Record<UserRole, ComponentType<{ className?: string }>> = {
  marketing_manager: Megaphone,
  sales_executive: Briefcase,
  finance_analyst: Calculator,
  operations_lead: Settings2,
  software_engineer: Code2,
};

const ROLE_COLORS: Record<UserRole, string> = {
  marketing_manager: "from-blue-500/20 to-blue-600/5 border-blue-500/20",
  sales_executive: "from-teal-500/20 to-teal-600/5 border-teal-500/20",
  finance_analyst: "from-indigo-500/20 to-indigo-600/5 border-indigo-500/20",
  operations_lead: "from-cyan-500/20 to-cyan-600/5 border-cyan-500/20",
  software_engineer: "from-violet-500/20 to-violet-600/5 border-violet-500/20",
};

interface RolePathCardProps {
  role: UserRole;
  title: string;
  description: string;
  progressPct: number;
  completed: number;
  total: number;
  isPrimary?: boolean;
}

export function RolePathCard({
  role,
  title,
  description,
  progressPct,
  completed,
  total,
  isPrimary,
}: RolePathCardProps) {
  const Icon = ROLE_ICONS[role];
  const colorClass = ROLE_COLORS[role];

  return (
    <Link href={`/paths/${role}`}>
      <Card
        className={`group h-full border bg-gradient-to-br transition-all hover:shadow-lg hover:-translate-y-0.5 ${colorClass}`}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex size-11 items-center justify-center rounded-xl bg-background/80 shadow-sm">
              <Icon className="size-5 text-primary" />
            </div>
            <div className="flex gap-2">
              {isPrimary && (
                <Badge className="bg-accent text-accent-foreground">Your Path</Badge>
              )}
              {progressPct === 100 && (
                <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600">
                  Complete
                </Badge>
              )}
            </div>
          </div>
          <CardTitle className="text-base">{title}</CardTitle>
          <CardDescription className="line-clamp-2">{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-semibold">{progressPct}%</span>
            </div>
            <Progress value={progressPct} className="h-2" />
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-muted-foreground">
                {completed}/{total} modules
              </span>
              <span className="flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                View path <ArrowRight className="size-3" />
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function SafetyBanner() {
  return (
    <Card className="border-accent/30 bg-gradient-to-r from-accent/10 via-primary/5 to-transparent">
      <CardContent className="flex items-center gap-4 p-5">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent/20">
          <Shield className="size-6 text-accent" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold">AI Safety First</h3>
          <p className="text-sm text-muted-foreground">
            All learning paths begin with 5 mandatory safety modules covering hallucinations,
            DPDP compliance, bias, prompt injection, and IP risks.
          </p>
        </div>
        <Badge variant="outline" className="hidden shrink-0 sm:inline-flex">
          5 Required Modules
        </Badge>
      </CardContent>
    </Card>
  );
}
