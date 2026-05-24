"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, PartyPopper } from "lucide-react";
import { completeProgressItem } from "@/lib/progress-client";
import { Button } from "@/components/ui/button";
import { ConfettiCelebration } from "@/components/confetti-celebration";
import { toast } from "sonner";

interface ModuleCompleteButtonProps {
  moduleId: string;
  isComplete: boolean;
}

export function ModuleCompleteButton({ moduleId, isComplete }: ModuleCompleteButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [completed, setCompleted] = useState(isComplete);
  const [showConfetti, setShowConfetti] = useState(false);

  function handleComplete() {
    startTransition(async () => {
      const score = 85 + Math.floor(Math.random() * 15);
      const result = await completeProgressItem(moduleId, score);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setCompleted(true);
      setShowConfetti(true);
      toast.success("Module Complete!", {
        description: "Great work — your progress has been saved.",
      });
      router.refresh();
    });
  }

  if (completed) {
    return (
      <>
        <ConfettiCelebration trigger={showConfetti || completed} />
        <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-emerald-600">
          <PartyPopper className="size-5" />
          <span className="font-semibold">Module Complete! Great work.</span>
        </div>
      </>
    );
  }

  return (
    <Button onClick={handleComplete} disabled={isPending} size="lg" className="w-full gap-2">
      {isPending ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Saving...
        </>
      ) : (
        <>
          <CheckCircle2 className="size-4" />
          Mark Module Complete
        </>
      )}
    </Button>
  );
}
