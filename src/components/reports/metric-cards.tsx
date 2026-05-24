import { TrendingUp, Users, Shield, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { DepartmentAdoption, TeamMemberProgress } from "@/lib/types/database";
import { computeSummaryMetrics } from "@/lib/reports-utils";

interface MetricCardsProps {
  adoption: DepartmentAdoption[];
  team: TeamMemberProgress[];
}

export function MetricCards({ adoption, team }: MetricCardsProps) {
  const summary = computeSummaryMetrics(adoption, team);

  const metrics = [
    {
      title: "Adoption Score",
      value: `${summary.avgAdoption.toFixed(1)}%`,
      icon: TrendingUp,
      description: "Enterprise-wide AI adoption index",
      iconBg: "bg-teal-500/10",
      iconColor: "text-teal-600 dark:text-teal-400",
      accent: "from-teal-500/5 to-transparent",
      ring: "ring-teal-500/10",
    },
    {
      title: "Safe Usage",
      value: `${summary.avgSafeUsage.toFixed(1)}%`,
      icon: Shield,
      description: "Policy-compliant AI interactions",
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-600 dark:text-emerald-400",
      accent: "from-emerald-500/5 to-transparent",
      ring: "ring-emerald-500/10",
    },
    {
      title: "Productivity Lift",
      value: `+${summary.avgProductivity.toFixed(1)}%`,
      icon: Zap,
      description: "Estimated workflow efficiency gain",
      iconBg: "bg-sky-500/10",
      iconColor: "text-sky-600 dark:text-sky-400",
      accent: "from-sky-500/5 to-transparent",
      ring: "ring-sky-500/10",
    },
    {
      title: "Active Learners",
      value: String(summary.activeLearners),
      icon: Users,
      description: `${summary.avgProgress.toFixed(0)}% avg path completion`,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      accent: "from-primary/5 to-transparent",
      ring: "ring-primary/10",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <Card
          key={metric.title}
          className={cn(
            "overflow-hidden border-0 bg-gradient-to-br shadow-sm ring-1",
            metric.accent,
            metric.ring
          )}
        >
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3">
                <p className="text-sm font-medium text-muted-foreground">{metric.title}</p>
                <p className="text-3xl font-bold tracking-tight">{metric.value}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {metric.description}
                </p>
              </div>
              <div
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl",
                  metric.iconBg
                )}
              >
                <metric.icon className={cn("size-5", metric.iconColor)} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
