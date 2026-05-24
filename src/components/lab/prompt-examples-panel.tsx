"use client";

import { useState } from "react";
import { BookOpen, ThumbsDown, ThumbsUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { PromptExample } from "@/lib/types/database";
import { cn } from "@/lib/utils";

interface PromptExamplesPanelProps {
  examples: PromptExample[];
  onLoadPrompt: (prompt: string) => void;
}

export function PromptExamplesPanel({ examples, onLoadPrompt }: PromptExamplesPanelProps) {
  const [selected, setSelected] = useState<PromptExample | null>(examples[0] ?? null);
  const [viewMode, setViewMode] = useState<"good" | "bad">("good");

  if (!examples.length) return null;

  const feedback = selected
    ? viewMode === "good"
      ? selected.expected_feedback.good
      : selected.expected_feedback.bad
    : null;

  return (
    <Card className="border-muted">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <BookOpen className="size-4 text-primary" />
          Practice Examples
        </CardTitle>
        <CardDescription>
          10 curated good vs. bad prompts for your role — load into the editor to compare feedback
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ScrollArea className="h-[140px]">
          <div className="flex flex-wrap gap-2 pr-4">
            {examples.map((ex) => (
              <Button
                key={ex.id}
                variant={selected?.id === ex.id ? "default" : "outline"}
                size="sm"
                className="h-auto whitespace-normal text-left text-xs"
                onClick={() => setSelected(ex)}
              >
                {ex.title}
              </Button>
            ))}
          </div>
        </ScrollArea>

        {selected && (
          <>
            <p className="text-sm text-muted-foreground">{selected.scenario}</p>

            <div className="flex gap-2">
              <Button
                variant={viewMode === "good" ? "default" : "outline"}
                size="sm"
                className="gap-1.5"
                onClick={() => setViewMode("good")}
              >
                <ThumbsUp className="size-3.5" />
                Good Prompt
              </Button>
              <Button
                variant={viewMode === "bad" ? "destructive" : "outline"}
                size="sm"
                className="gap-1.5"
                onClick={() => setViewMode("bad")}
              >
                <ThumbsDown className="size-3.5" />
                Bad Prompt
              </Button>
            </div>

            <div className="rounded-lg border bg-muted/40 p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap">
              {viewMode === "good" ? selected.good_prompt : selected.bad_prompt}
            </div>

            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() =>
                onLoadPrompt(viewMode === "good" ? selected.good_prompt : selected.bad_prompt)
              }
            >
              Load into Editor
            </Button>

            {feedback && (
              <div className="space-y-2 rounded-lg border border-dashed p-3">
                <p className="text-xs font-medium text-muted-foreground">Expected feedback</p>
                <div className="flex gap-2">
                  <Badge variant="outline">Safety: {feedback.safety_score}</Badge>
                  <Badge variant="outline">Effectiveness: {feedback.effectiveness_score}</Badge>
                </div>
                {feedback.safety_notes.map((note, i) => (
                  <p key={i} className={cn("text-xs", viewMode === "bad" ? "text-amber-600" : "text-emerald-600")}>
                    {note}
                  </p>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
