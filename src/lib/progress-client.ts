"use client";

import { markProgressComplete } from "@/actions/progress";
import {
  loadLocalProgress,
  saveLocalProgress,
  upsertLocalProgressItem,
} from "@/lib/demo-progress-storage";

const isDemo =
  typeof window !== "undefined" &&
  process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export async function completeProgressItem(
  moduleId: string,
  score?: number | null
): Promise<{ success?: boolean; error?: string }> {
  if (isDemo) {
    upsertLocalProgressItem(moduleId, score);
  }

  const result = await markProgressComplete(moduleId, score ?? undefined);

  if (!isDemo && result.success) {
    return result;
  }

  if (isDemo && result.success) {
    const progress = loadLocalProgress();
    saveLocalProgress(progress);
  }

  return result;
}
