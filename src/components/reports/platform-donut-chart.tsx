"use client";

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buildDepartmentPieData, departmentColor } from "@/lib/reports-utils";
import type { TeamMemberProgress } from "@/lib/types/database";

interface PlatformDonutChartProps {
  team: TeamMemberProgress[];
}

function DonutTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { name: string; value: number; payload: { department: string } }[];
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-xl border bg-card/95 px-3 py-2 shadow-lg backdrop-blur-sm">
      <p className="text-sm font-semibold">{item.name}</p>
      <p className="text-xs text-muted-foreground">{item.value} active learners</p>
    </div>
  );
}

export function PlatformDonutChart({ team }: PlatformDonutChartProps) {
  const pieData = buildDepartmentPieData(team);
  const total = pieData.reduce((sum, d) => sum + d.value, 0);

  return (
    <Card className="border-0 shadow-sm ring-1 ring-border/60">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Learner Distribution</CardTitle>
        <CardDescription>Active learners by department in selected period</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative h-[340px] w-full min-w-0 sm:h-[380px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="58%"
                outerRadius="78%"
                paddingAngle={3}
                animationDuration={900}
                stroke="hsl(var(--background))"
                strokeWidth={2}
              >
                {pieData.map((entry) => (
                  <Cell
                    key={entry.department}
                    fill={departmentColor(entry.department)}
                  />
                ))}
              </Pie>
              <Tooltip content={<DonutTooltip />} />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                formatter={(value) => (
                  <span className="text-xs text-muted-foreground">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-10">
            <span className="text-3xl font-bold tracking-tight">{total}</span>
            <span className="text-xs text-muted-foreground">Total learners</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
