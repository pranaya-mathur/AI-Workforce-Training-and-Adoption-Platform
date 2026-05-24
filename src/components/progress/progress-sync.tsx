"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  loadLocalProgress,
  syncProgressCookie,
} from "@/lib/demo-progress-storage";

/** Demo mode only: sync localStorage progress to cookie for server components. */
export function ProgressSync() {
  const router = useRouter();
  const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

  useEffect(() => {
    if (!isDemo) return;
    const progress = loadLocalProgress();
    syncProgressCookie(progress);
    router.refresh();
  }, [router, isDemo]);

  if (!isDemo) return null;
  return null;
}
