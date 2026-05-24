"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { fetchScenariosByRole } from "@/actions/content";
import { ScenarioCard } from "@/components/scenarios/scenario-card";
import { USER_ROLES } from "@/lib/constants";
import { progressIdForScenario } from "@/lib/progress-ids";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { Scenario, UserProgress, UserRole } from "@/lib/types/database";

interface ScenarioGridProps {
  defaultRole?: UserRole;
  initialScenarios: Scenario[];
  progress?: UserProgress[];
}

export function ScenarioGrid({
  defaultRole = "marketing_manager",
  initialScenarios,
  progress = [],
}: ScenarioGridProps) {
  const [filter, setFilter] = useState<UserRole>(defaultRole);
  const [roleScenarios, setRoleScenarios] = useState<Scenario[]>(initialScenarios);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (filter === defaultRole) {
      setRoleScenarios(initialScenarios);
      return;
    }

    startTransition(async () => {
      setLoadError(null);
      try {
        const data = await fetchScenariosByRole(filter);
        setRoleScenarios(data);
      } catch {
        setLoadError("Failed to load scenarios. Please try again.");
      }
    });
  }, [filter, defaultRole, initialScenarios]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{roleScenarios.length} exercises</Badge>
          <span className="text-sm text-muted-foreground">
            8 role-specific scenarios with ideal approach guidance
          </span>
          {isPending && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
        </div>
        <Select value={filter} onValueChange={(v) => v && setFilter(v as UserRole)}>
          <SelectTrigger className="w-full sm:w-[220px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {USER_ROLES.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loadError && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{loadError}</p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {roleScenarios.map((scenario) => {
          const isComplete = progress.some(
            (item) =>
              item.module_id === progressIdForScenario(scenario.id) && item.completed
          );
          return (
            <ScenarioCard key={scenario.id} scenario={scenario} isComplete={isComplete} />
          );
        })}
      </div>
    </div>
  );
}
