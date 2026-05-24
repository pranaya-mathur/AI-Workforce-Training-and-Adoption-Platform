"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Search,
  Users,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { USER_ROLES } from "@/lib/constants";
import {
  formatRelativeActivity,
  getAdoptionTier,
  getDeptLabel,
  getInitials,
  sortTeam,
  type SortDirection,
  type SortKey,
} from "@/lib/reports-utils";
import type { TeamMemberProgress } from "@/lib/types/database";
import { cn } from "@/lib/utils";

interface TeamProgressTableProps {
  team: TeamMemberProgress[];
}

function getRoleLabel(role: string | null) {
  return USER_ROLES.find((r) => r.value === role)?.label ?? role ?? "—";
}

const TIER_STYLES = {
  high: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  medium: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  low: "bg-slate-500/10 text-slate-700 dark:text-slate-400",
};

function SortButton({
  label,
  sortKey,
  activeKey,
  direction,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  activeKey: SortKey;
  direction: SortDirection;
  onSort: (key: SortKey) => void;
}) {
  const active = activeKey === sortKey;
  const Icon = active ? (direction === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;

  return (
    <button
      type="button"
      onClick={() => onSort(sortKey)}
      className="inline-flex items-center gap-1 font-medium hover:text-foreground"
    >
      {label}
      <Icon className={cn("size-3.5", active ? "text-primary" : "text-muted-foreground")} />
    </button>
  );
}

export function TeamProgressTable({ team }: TeamProgressTableProps) {
  const [query, setQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("progress_pct");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const departments = useMemo(
    () =>
      Array.from(new Set(team.map((m) => m.department).filter(Boolean) as string[])).sort(),
    [team]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return team.filter((member) => {
      const matchesQuery =
        !q ||
        member.full_name.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q) ||
        getDeptLabel(member.department).toLowerCase().includes(q);
      const matchesDept =
        departmentFilter === "all" || member.department === departmentFilter;
      return matchesQuery && matchesDept;
    });
  }, [team, query, departmentFilter]);

  const sorted = useMemo(
    () => sortTeam(filtered, sortKey, sortDirection),
    [filtered, sortKey, sortDirection]
  );

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("desc");
    }
  }

  return (
    <Card className="border-0 shadow-sm ring-1 ring-border/60">
      <CardHeader className="gap-4 space-y-0 pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <CardTitle className="text-lg">Team Progress</CardTitle>
          <CardDescription>
            Individual learner adoption, safety compliance, and productivity impact
          </CardDescription>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
          <div className="relative flex-1 sm:min-w-[220px]">
            <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name or department..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-8"
            />
          </div>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
          >
            <option value="all">All departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {getDeptLabel(dept)}
              </option>
            ))}
          </select>
        </div>
      </CardHeader>
      <CardContent>
        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
            <Users className="mb-3 size-10 text-muted-foreground/40" />
            <p className="font-medium">No learners match your filters</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Try adjusting the date range, search query, or department filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead>
                    <SortButton
                      label="Learner"
                      sortKey="full_name"
                      activeKey={sortKey}
                      direction={sortDirection}
                      onSort={handleSort}
                    />
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    <SortButton
                      label="Department"
                      sortKey="department"
                      activeKey={sortKey}
                      direction={sortDirection}
                      onSort={handleSort}
                    />
                  </TableHead>
                  <TableHead className="hidden lg:table-cell">
                    <SortButton
                      label="Role"
                      sortKey="role"
                      activeKey={sortKey}
                      direction={sortDirection}
                      onSort={handleSort}
                    />
                  </TableHead>
                  <TableHead>
                    <SortButton
                      label="Adoption %"
                      sortKey="progress_pct"
                      activeKey={sortKey}
                      direction={sortDirection}
                      onSort={handleSort}
                    />
                  </TableHead>
                  <TableHead className="hidden sm:table-cell">
                    <SortButton
                      label="Safe Usage %"
                      sortKey="safe_usage_pct"
                      activeKey={sortKey}
                      direction={sortDirection}
                      onSort={handleSort}
                    />
                  </TableHead>
                  <TableHead className="hidden xl:table-cell">
                    <SortButton
                      label="Productivity"
                      sortKey="productivity_lift"
                      activeKey={sortKey}
                      direction={sortDirection}
                      onSort={handleSort}
                    />
                  </TableHead>
                  <TableHead className="hidden lg:table-cell">
                    <SortButton
                      label="Last Activity"
                      sortKey="last_active"
                      activeKey={sortKey}
                      direction={sortDirection}
                      onSort={handleSort}
                    />
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sorted.map((member) => {
                  const tier = getAdoptionTier(member.progress_pct);
                  return (
                    <TableRow key={member.id} className="hover:bg-muted/30">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar size="sm">
                            {member.avatar_url && (
                              <AvatarImage src={member.avatar_url} alt={member.full_name} />
                            )}
                            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                              {getInitials(member.full_name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate font-medium">{member.full_name}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span className="text-sm">{getDeptLabel(member.department)}</span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Badge variant="outline" className="max-w-[160px] truncate font-normal">
                          {getRoleLabel(member.role)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex min-w-[140px] flex-col gap-1.5">
                          <div className="flex items-center gap-2">
                            <Progress value={member.progress_pct} className="h-2 flex-1" />
                            <span className="w-10 text-right text-sm font-semibold">
                              {member.progress_pct}%
                            </span>
                          </div>
                          <Badge className={cn("w-fit text-[10px] capitalize", TIER_STYLES[tier])}>
                            {tier} adoption
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                          {member.safe_usage_pct}%
                        </span>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <span className="text-sm font-medium text-sky-600 dark:text-sky-400">
                          +{member.productivity_lift}%
                        </span>
                      </TableCell>
                      <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                        {formatRelativeActivity(member.last_active)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
