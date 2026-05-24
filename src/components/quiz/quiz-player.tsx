"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfettiCelebration } from "@/components/confetti-celebration";
import { completeProgressItem } from "@/lib/progress-client";
import { progressIdForQuiz } from "@/lib/progress-ids";
import type { Quiz, UserRole } from "@/lib/types/database";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface QuizPlayerProps {
  quiz: Quiz;
  role: UserRole;
}

export function QuizPlayer({ quiz, role }: QuizPlayerProps) {
  const router = useRouter();
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const question = quiz.questions[currentQ];
  const isCorrect = selected === question.correct_index;

  function handleSelect(index: number) {
    if (showResult) return;
    setSelected(index);
    setShowResult(true);
    if (index === question.correct_index) {
      setScore((s) => s + 1);
    }
  }

  function handleNext() {
    if (currentQ < quiz.questions.length - 1) {
      setCurrentQ((q) => q + 1);
      setSelected(null);
      setShowResult(false);
    } else {
      const pct = Math.round((score / quiz.questions.length) * 100);
      setFinished(true);
      saveQuizProgress(pct);
    }
  }

  function saveQuizProgress(pct: number) {
    if (saved) return;
    startTransition(async () => {
      const result = await completeProgressItem(progressIdForQuiz(role), pct);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setSaved(true);
      if (pct >= 70) {
        toast.success("Quiz Complete!", {
          description: `You scored ${pct}% — progress saved.`,
        });
      } else {
        toast.message("Quiz finished", {
          description: `Score: ${pct}%. Retake to pass (70%+).`,
        });
      }
      router.refresh();
    });
  }

  if (finished) {
    const pct = Math.round((score / quiz.questions.length) * 100);
    const passed = pct >= 70;

    return (
      <>
        <ConfettiCelebration trigger={passed} />
        <Card className="mx-auto max-w-lg text-center">
          <CardHeader>
            <CardTitle>Quiz Complete!</CardTitle>
            <CardDescription>{quiz.title}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-5xl font-bold text-primary">{pct}%</div>
            <p className="text-muted-foreground">
              You got {score} out of {quiz.questions.length} questions correct.
            </p>
            <Badge variant={passed ? "default" : "secondary"}>
              {passed ? "Passed — saved to progress" : "Keep Learning — retake to pass"}
            </Badge>
            <Button
              onClick={() => {
                setCurrentQ(0);
                setSelected(null);
                setShowResult(false);
                setScore(0);
                setFinished(false);
                setSaved(false);
              }}
              variant="outline"
              className="w-full"
              disabled={isPending}
            >
              Retake Quiz
            </Button>
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{quiz.title}</CardTitle>
          <Badge variant="outline">
            {currentQ + 1} / {quiz.questions.length}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-base font-medium">{question.question}</p>

        <div className="space-y-2">
          {question.options.map((option, index) => {
            let variant = "border-border hover:border-primary/50";
            if (showResult) {
              if (index === question.correct_index) {
                variant = "border-emerald-500 bg-emerald-500/10";
              } else if (index === selected) {
                variant = "border-red-500 bg-red-500/10";
              }
            } else if (selected === index) {
              variant = "border-primary bg-primary/5";
            }

            return (
              <button
                key={index}
                type="button"
                onClick={() => handleSelect(index)}
                disabled={showResult}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg border p-4 text-left text-sm transition-colors",
                  variant,
                  showResult ? "cursor-default" : "cursor-pointer"
                )}
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="flex-1">{option}</span>
                {showResult && index === question.correct_index && (
                  <CheckCircle2 className="size-5 text-emerald-500" />
                )}
                {showResult && index === selected && index !== question.correct_index && (
                  <XCircle className="size-5 text-red-500" />
                )}
              </button>
            );
          })}
        </div>

        {showResult && (
          <div
            className={cn(
              "rounded-lg p-4 text-sm",
              isCorrect ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-muted"
            )}
          >
            <p className="font-medium">{isCorrect ? "Correct!" : "Not quite."}</p>
            <p className="mt-1 text-muted-foreground">{question.explanation}</p>
          </div>
        )}

        {showResult && (
          <Button onClick={handleNext} className="w-full" disabled={isPending}>
            {currentQ < quiz.questions.length - 1 ? "Next Question" : "See Results"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
