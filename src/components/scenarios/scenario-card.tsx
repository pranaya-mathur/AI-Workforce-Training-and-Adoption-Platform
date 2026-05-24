"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Lightbulb, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { completeProgressItem } from "@/lib/progress-client";
import { progressIdForScenario } from "@/lib/progress-ids";
import type { Scenario } from "@/lib/types/database";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const DIFFICULTY_COLORS = {
  beginner: "bg-emerald-500/10 text-emerald-600",
  intermediate: "bg-amber-500/10 text-amber-600",
  advanced: "bg-red-500/10 text-red-600",
};

interface ScenarioCardProps {
  scenario: Scenario;
  isComplete?: boolean;
}

export function ScenarioCard({ scenario, isComplete = false }: ScenarioCardProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [completed, setCompleted] = useState(isComplete);
  const [isPending, startTransition] = useTransition();

  function handleRevealApproach() {
    setShowAnswer(true);
    if (completed) return;

    startTransition(async () => {
      const result = await completeProgressItem(progressIdForScenario(scenario.id), 100);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setCompleted(true);
      toast.success("Scenario complete!", {
        description: "Ideal approach saved to your progress.",
      });
      router.refresh();
    });
  }

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base">{scenario.title}</CardTitle>
            <CardDescription className="mt-1">{scenario.description}</CardDescription>
          </div>
          <div className="flex gap-2">
            {completed && (
              <Badge className="bg-emerald-500/10 text-emerald-600">
                <CheckCircle2 className="mr-1 size-3" />
                Done
              </Badge>
            )}
            <Badge className={cn("capitalize", DIFFICULTY_COLORS[scenario.difficulty])}>
              {scenario.difficulty}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg bg-muted/50 p-4 text-sm leading-relaxed">
          <p className="mb-2 font-medium text-foreground">Context</p>
          <p className="text-muted-foreground">{scenario.context}</p>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setExpanded(!expanded)}
          className="gap-1.5"
        >
          {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          {expanded ? "Hide Task" : "Show Task"}
        </Button>

        {expanded && (
          <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm">
              <p className="mb-1 font-medium">Your Task</p>
              <p>{scenario.challenge}</p>
            </div>

            {!showAnswer ? (
              <Button
                variant="outline"
                onClick={handleRevealApproach}
                disabled={isPending}
                className="gap-1.5"
              >
                <Lightbulb className="size-4" />
                {isPending ? "Saving..." : "Reveal Ideal Approach"}
              </Button>
            ) : (
              <div className="rounded-lg border border-accent/30 bg-accent/5 p-4 text-sm animate-in fade-in">
                <p className="mb-1 flex items-center gap-1.5 font-medium text-accent">
                  <Lightbulb className="size-4" />
                  Ideal Approach
                </p>
                <p className="leading-relaxed">{scenario.ideal_response}</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
