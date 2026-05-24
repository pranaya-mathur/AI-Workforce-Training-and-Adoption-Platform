"use client";

import { useState, useTransition, type ComponentType } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  Shield,
  Target,
} from "lucide-react";
import { analyzePromptWithGroq } from "@/actions/prompt-lab";
import { PromptExamplesPanel } from "@/components/lab/prompt-examples-panel";
import { completeProgressItem } from "@/lib/progress-client";
import { progressIdForPromptLab } from "@/lib/progress-ids";
import { USER_ROLES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type {
  DepartmentType,
  GroqPromptFeedback,
  PromptExample,
  UserRole,
} from "@/lib/types/database";
import { toast } from "sonner";

function ScoreGauge({
  label,
  score,
  icon: Icon,
}: {
  label: string;
  score: number;
  icon: ComponentType<{ className?: string }>;
}) {
  const color =
    score >= 80 ? "text-emerald-500" : score >= 60 ? "text-amber-500" : "text-red-500";
  const bg =
    score >= 80 ? "bg-emerald-500/10" : score >= 60 ? "bg-amber-500/10" : "bg-red-500/10";

  return (
    <div className={`rounded-xl p-4 ${bg}`}>
      <div className="mb-2 flex items-center gap-2">
        <Icon className={`size-4 ${color}`} />
        <span className="text-sm font-medium">{label}</span>
      </div>
      <div className={`text-3xl font-bold ${color}`}>{score}</div>
      <Progress value={score} className="mt-2 h-1.5" />
    </div>
  );
}

interface PromptLabProps {
  defaultRole?: UserRole;
  defaultDepartment?: DepartmentType;
  promptExamples: PromptExample[];
}

export function PromptLab({
  defaultRole = "marketing_manager",
  defaultDepartment = "marketing",
  promptExamples,
}: PromptLabProps) {
  const [role, setRole] = useState<UserRole>(defaultRole);
  const [department] = useState<DepartmentType>(defaultDepartment);
  const [prompt, setPrompt] = useState("");
  const [feedback, setFeedback] = useState<GroqPromptFeedback | null>(null);
  const [feedbackSource, setFeedbackSource] = useState<"groq" | "heuristic" | null>(null);
  const [isPending, startTransition] = useTransition();

  const quickStarts = promptExamples.slice(0, 4);

  function handleSubmit() {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt to evaluate");
      return;
    }

    startTransition(async () => {
      try {
        const { feedback: result, source } = await analyzePromptWithGroq(
          prompt,
          role,
          department
        );
        setFeedback(result);
        setFeedbackSource(source);

        const avgScore = Math.round((result.safety_score + result.effectiveness_score) / 2);
        const progressResult = await completeProgressItem(progressIdForPromptLab(role), avgScore);
        if (progressResult.error) {
          toast.error(progressResult.error);
        }

        if (source === "heuristic") {
          toast.message("Using offline analyzer", {
            description: "Add GROQ_API_KEY to enable live Groq coaching.",
          });
        }
      } catch {
        toast.error("Failed to analyze prompt. Please try again.");
      }
    });
  }

  function copyRewritten() {
    if (feedback?.rewritten_prompt) {
      navigator.clipboard.writeText(feedback.rewritten_prompt);
      toast.success("Rewritten prompt copied!");
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="size-5 text-primary" />
              Prompt Input
            </CardTitle>
            <CardDescription>
              Write a prompt for your role context and get instant AI safety & effectiveness
              feedback powered by Groq.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Role Context</Label>
              <Select value={role} onValueChange={(v) => v && setRole(v as UserRole)}>
                <SelectTrigger>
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

            <div className="space-y-2">
              <Label>Quick Start Examples</Label>
              <div className="flex flex-wrap gap-2">
                {quickStarts.map((example) => (
                  <Button
                    key={example.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-auto whitespace-normal text-left text-xs"
                    onClick={() => setPrompt(example.good_prompt)}
                  >
                    {example.title}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Your Prompt</Label>
              <Textarea
                placeholder="Enter your AI prompt here... e.g., 'Draft a Q3 email campaign for our enterprise SaaS product targeting CFOs...'"
                className="min-h-[220px] resize-none font-mono text-sm"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>

            <Button onClick={handleSubmit} disabled={isPending} className="w-full gap-2">
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Analyzing with Groq...
                </>
              ) : (
                <>
                  <Send className="size-4" />
                  Submit for Feedback
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-accent/20">
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Target className="size-5 text-accent" />
                  AI Feedback
                </CardTitle>
                <CardDescription>
                  Real-time safety and effectiveness analysis with improvement suggestions.
                </CardDescription>
              </div>
              {feedbackSource === "groq" && (
                <Badge variant="secondary" className="shrink-0">
                  Groq
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {!feedback ? (
              <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed bg-muted/30 p-8 text-center">
                <Sparkles className="mb-3 size-10 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  Submit a prompt to receive safety scores, suggestions, and an optimized rewrite.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {feedback.overall_feedback && (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm leading-relaxed">
                    <p className="mb-1 flex items-center gap-1.5 font-medium">
                      <MessageSquare className="size-4 text-primary" />
                      Coach Summary
                    </p>
                    <p className="text-muted-foreground">{feedback.overall_feedback}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <ScoreGauge label="Safety Score" score={feedback.safety_score} icon={Shield} />
                  <ScoreGauge
                    label="Effectiveness"
                    score={feedback.effectiveness_score}
                    icon={Target}
                  />
                </div>

                {feedback.safety_issues.length > 0 && (
                  <div className="space-y-2">
                    <Label className="flex items-center gap-1.5 text-amber-600">
                      <AlertTriangle className="size-3.5" />
                      Safety Issues
                    </Label>
                    <ul className="space-y-1.5">
                      {feedback.safety_issues.map((note, i) => (
                        <li
                          key={i}
                          className="rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400"
                        >
                          {note}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {feedback.effectiveness_feedback.length > 0 && (
                  <div className="space-y-2">
                    <Label className="flex items-center gap-1.5">
                      <Target className="size-3.5 text-accent" />
                      Effectiveness Feedback
                    </Label>
                    <ul className="space-y-1.5">
                      {feedback.effectiveness_feedback.map((item, i) => (
                        <li key={i} className="rounded-lg bg-accent/10 px-3 py-2 text-sm">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {feedback.improvement_suggestions.length > 0 && (
                  <div className="space-y-2">
                    <Label className="flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 text-primary" />
                      Improvement Suggestions
                    </Label>
                    <ul className="space-y-1.5">
                      {feedback.improvement_suggestions.map((s, i) => (
                        <li key={i} className="rounded-lg bg-muted px-3 py-2 text-sm">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Rewritten Prompt</Label>
                    <Button variant="ghost" size="sm" onClick={copyRewritten} className="gap-1.5">
                      <Copy className="size-3.5" />
                      Copy
                    </Button>
                  </div>
                  <div className="rounded-lg border bg-muted/50 p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                    {feedback.rewritten_prompt}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <PromptExamplesPanel examples={promptExamples} onLoadPrompt={setPrompt} />
    </div>
  );
}
