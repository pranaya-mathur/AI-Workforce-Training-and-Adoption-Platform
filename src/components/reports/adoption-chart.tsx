"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getDeptLabel } from "@/lib/reports-utils";
import type { DepartmentAdoption } from "@/lib/types/database";

interface AdoptionChartProps {
  data: DepartmentAdoption[];
}

const ADOPTION_GRADIENT = "#14b8a6";
const SAFE_GRADIENT = "#3b82f6";

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border bg-card/95 p-3 shadow-lg backdrop-blur-sm">
      <p className="mb-2 text-sm font-semibold">{label}</p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center gap-2 text-xs">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-muted-foreground">{entry.name}:</span>
            <span className="font-medium">{entry.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdoptionChart({ data }: AdoptionChartProps) {
  const chartData = data.map((d) => ({
    name: getDeptLabel(d.department),
    adoption: Math.round(d.adoption_score),
    safeUsage: Math.round(d.safe_usage_pct),
  }));

  return (
    <Card className="border-0 shadow-sm ring-1 ring-border/60">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">AI Adoption by Department</CardTitle>
        <CardDescription>
          Adoption score vs. safe usage compliance across business units
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[340px] w-full min-w-0 sm:h-[380px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
              barCategoryGap="20%"
            >
              <defs>
                <linearGradient id="adoptionBar" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.85} />
                  <stop offset="100%" stopColor="#0d9488" stopOpacity={1} />
                </linearGradient>
                <linearGradient id="safeBar" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.85} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-border/60" />
              <XAxis
                type="number"
                domain={[0, 100]}
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                className="text-muted-foreground"
              />
              <YAxis
                type="category"
                dataKey="name"
                width={96}
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                className="text-muted-foreground"
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "hsl(var(--muted) / 0.35)" }} />
              <Legend
                verticalAlign="top"
                height={36}
                iconType="circle"
                formatter={(value) => (
                  <span className="text-xs text-muted-foreground">{value}</span>
                )}
              />
              <Bar
                dataKey="adoption"
                name="Adoption Score"
                fill="url(#adoptionBar)"
                radius={[0, 6, 6, 0]}
                animationDuration={800}
              />
              <Bar
                dataKey="safeUsage"
                name="Safe Usage %"
                fill="url(#safeBar)"
                radius={[0, 6, 6, 0]}
                animationDuration={900}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
