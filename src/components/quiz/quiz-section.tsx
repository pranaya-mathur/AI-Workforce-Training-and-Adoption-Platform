"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { fetchQuizByRole } from "@/actions/content";
import { QuizPlayer } from "@/components/quiz/quiz-player";
import { USER_ROLES } from "@/lib/constants";
import { progressIdForQuiz } from "@/lib/progress-ids";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HelpCircle, CheckCircle2 } from "lucide-react";
import type { Quiz, UserProgress, UserRole } from "@/lib/types/database";

interface QuizSectionProps {
  defaultRole?: UserRole;
  initialQuiz: Quiz;
  quizCounts: Record<UserRole, number>;
  progress?: UserProgress[];
}

export function QuizSection({
  defaultRole = "marketing_manager",
  initialQuiz,
  quizCounts,
  progress = [],
}: QuizSectionProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>(defaultRole);
  const [activeQuiz, setActiveQuiz] = useState<Quiz>(initialQuiz);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (selectedRole === defaultRole) {
      setActiveQuiz(initialQuiz);
      return;
    }

    startTransition(async () => {
      setLoadError(null);
      try {
        const quiz = await fetchQuizByRole(selectedRole);
        setActiveQuiz(quiz);
      } catch {
        setLoadError("Failed to load quiz. Please try again.");
      }
    });
  }, [selectedRole, defaultRole, initialQuiz]);

  const questionCount = quizCounts[selectedRole];
  const quizComplete = progress.some(
    (item) => item.module_id === progressIdForQuiz(selectedRole) && item.completed
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Role Competency Quizzes</h2>
          <p className="text-sm text-muted-foreground">
            {questionCount} questions per role — safety, DPDP, and role-specific topics
          </p>
        </div>
        <Select
          value={selectedRole}
          onValueChange={(v) => v && setSelectedRole(v as UserRole)}
        >
          <SelectTrigger className="w-full sm:w-[240px]">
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {USER_ROLES.map((r) => {
          const done = progress.some(
            (item) => item.module_id === progressIdForQuiz(r.value) && item.completed
          );
          return (
            <Card
              key={r.value}
              className={r.value === selectedRole ? "border-primary/40 ring-1 ring-primary/20" : ""}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <HelpCircle className="size-4 text-primary" />
                  <CardTitle className="text-sm leading-snug">{r.label} Quiz</CardTitle>
                </div>
                <CardDescription>{quizCounts[r.value]} questions</CardDescription>
              </CardHeader>
              <CardContent>
                {done ? (
                  <Badge className="gap-1 bg-emerald-500/10 text-emerald-600">
                    <CheckCircle2 className="size-3" />
                    Completed
                  </Badge>
                ) : (
                  <Badge variant="outline">Not started</Badge>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {loadError && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{loadError}</p>
      )}

      <div>
        <div className="mb-4 flex items-center gap-2">
          <h3 className="text-base font-semibold">{activeQuiz.title}</h3>
          {isPending && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
          {quizComplete && (
            <Badge className="bg-emerald-500/10 text-emerald-600">Previously passed</Badge>
          )}
        </div>
        <QuizPlayer key={activeQuiz.id} quiz={activeQuiz} role={selectedRole} />
      </div>
    </div>
  );
}
