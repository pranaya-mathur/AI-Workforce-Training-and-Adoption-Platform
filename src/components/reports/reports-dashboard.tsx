"use client";

import { useMemo, useState } from "react";
import { CalendarRange, Download, FileBarChart2 } from "lucide-react";
import { ConfettiCelebration } from "@/components/confetti-celebration";
import { MetricCards } from "@/components/reports/metric-cards";
import { AdoptionChart } from "@/components/reports/adoption-chart";
import { PlatformDonutChart } from "@/components/reports/platform-donut-chart";
import { TeamProgressTable } from "@/components/reports/team-progress-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  filterAdoptionByDateRange,
  filterTeamByDateRange,
  generateReportCsv,
  type DateRangeDays,
} from "@/lib/reports-utils";
import type { DepartmentAdoption, TeamMemberProgress } from "@/lib/types/database";
import { toast } from "sonner";

interface ReportsDashboardProps {
  adoption: DepartmentAdoption[];
  team: TeamMemberProgress[];
}

export function ReportsDashboard({ adoption, team }: ReportsDashboardProps) {
  const [days, setDays] = useState<DateRangeDays>(30);
  const [exporting, setExporting] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const filteredTeam = useMemo(
    () => (team.length ? filterTeamByDateRange(team, days) : team),
    [team, days]
  );

  const filteredAdoption = useMemo(() => {
    const byDate = filterAdoptionByDateRange(adoption, days);
    return byDate.length ? byDate : adoption;
  }, [adoption, days]);

  const isEmpty = team.length === 0;

  async function handleExport() {
    setExporting(true);
    try {
      const csv = generateReportCsv(filteredTeam, filteredAdoption, days);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const stamp = new Date().toISOString().split("T")[0];
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `aetherai-team-report-${stamp}.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
      setShowConfetti(true);
      toast.success("Report exported", {
        description: `Downloaded aetherai-team-report-${stamp}.csv`,
      });
      setTimeout(() => setShowConfetti(false), 100);
    } catch {
      toast.error("Export failed", { description: "Please try again." });
    } finally {
      setExporting(false);
    }
  }

  const periodLabel =
    days === 30 ? "Last 30 days" : "Last 90 days";

  return (
    <div className="space-y-8">
      <ConfettiCelebration trigger={showConfetti} />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
              <FileBarChart2 className="size-5 text-primary" />
            </div>
            <Badge variant="secondary" className="font-normal">
              Executive Dashboard
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Team AI Adoption Report
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Real-time visibility into department adoption, safe AI usage, and learner progress —
            built for CHRO and L&amp;D leadership reviews.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 shadow-sm">
            <CalendarRange className="size-4 text-muted-foreground" />
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value) as DateRangeDays)}
              className="bg-transparent text-sm font-medium outline-none"
              aria-label="Date range"
            >
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </div>
          <Button
            size="lg"
            onClick={handleExport}
            disabled={exporting || isEmpty}
            className="gap-2 shadow-sm"
          >
            <Download className="size-4" />
            {exporting ? "Exporting..." : "Export to CSV"}
          </Button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Showing data for <span className="font-medium text-foreground">{periodLabel}</span>
        {filteredTeam.length !== team.length && (
          <>
            {" "}
            · {filteredTeam.length} of {team.length} learners active in period
          </>
        )}
      </p>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/20 py-24 text-center">
          <FileBarChart2 className="mb-4 size-12 text-muted-foreground/30" />
          <h2 className="text-lg font-semibold">No team data yet</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Once learners complete onboarding and training modules, adoption metrics and team
            progress will appear here automatically.
          </p>
        </div>
      ) : (
        <>
          <MetricCards adoption={filteredAdoption} team={filteredTeam} />

          <div className="grid gap-6 xl:grid-cols-5">
            <div className="xl:col-span-3">
              <AdoptionChart data={filteredAdoption} />
            </div>
            <div className="xl:col-span-2">
              <PlatformDonutChart team={filteredTeam} />
            </div>
          </div>

          <TeamProgressTable team={filteredTeam} />
        </>
      )}
    </div>
  );
}
