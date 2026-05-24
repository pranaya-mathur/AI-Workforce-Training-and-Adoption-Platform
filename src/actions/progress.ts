"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { isDemoMode } from "@/lib/config";
import {
  DEMO_PROGRESS,
  DEMO_USER_ID,
} from "@/lib/demo-data";
import { PROGRESS_COOKIE_NAME } from "@/lib/demo-progress-storage";
import { refreshDepartmentAdoption } from "@/actions/adoption";
import {
  fetchLearningPath,
  fetchLearningPaths,
} from "@/actions/content";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserId } from "@/actions/auth";
import type { LearningPath, UserProgress, UserRole } from "@/lib/types/database";

function parseDemoProgressCookie(raw: string | undefined): UserProgress[] | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as UserProgress[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    try {
      return JSON.parse(raw) as UserProgress[];
    } catch {
      return null;
    }
  }
}

async function getDemoProgress(): Promise<UserProgress[]> {
  const cookieStore = await cookies();
  const fromCookie = parseDemoProgressCookie(cookieStore.get(PROGRESS_COOKIE_NAME)?.value);
  return fromCookie ?? [...DEMO_PROGRESS];
}

async function saveDemoProgress(progress: UserProgress[]): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(PROGRESS_COOKIE_NAME, encodeURIComponent(JSON.stringify(progress)), {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function getUserProgress(): Promise<UserProgress[]> {
  if (isDemoMode()) {
    return getDemoProgress();
  }

  const userId = await getCurrentUserId();
  if (!userId) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("user_progress")
    .select("*")
    .eq("user_id", userId)
    .order("last_updated", { ascending: false }) as {
    data: UserProgress[] | null;
    error: { message: string } | null;
  };

  if (error) {
    console.error("getUserProgress:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getLearningPaths(): Promise<LearningPath[]> {
  return fetchLearningPaths();
}

export async function getLearningPath(role: UserRole): Promise<LearningPath | null> {
  return fetchLearningPath(role);
}

export async function markProgressComplete(moduleId: string, score?: number) {
  const userId = await getCurrentUserId();
  if (!userId) return { error: "Not authenticated" };

  if (isDemoMode()) {
    const progress = await getDemoProgress();
    const existing = progress.find(
      (item) => item.user_id === DEMO_USER_ID && item.module_id === moduleId
    );

    if (existing) {
      existing.completed = true;
      existing.score = score ?? existing.score ?? 85;
      existing.last_updated = new Date().toISOString();
    } else {
      progress.push({
        id: `demo-${moduleId}`,
        user_id: DEMO_USER_ID,
        module_id: moduleId,
        completed: true,
        score: score ?? 85,
        last_updated: new Date().toISOString(),
      });
    }

    await saveDemoProgress(progress);
    revalidatePath("/", "layout");
    revalidatePath("/paths");
    revalidatePath("/quizzes");
    revalidatePath("/scenarios");
    return { success: true, completed: true };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("user_progress").upsert(
    {
      user_id: userId,
      module_id: moduleId,
      completed: true,
      score: score ?? null,
      last_updated: new Date().toISOString(),
    },
    { onConflict: "user_id,module_id" }
  );

  if (error) return { error: error.message };

  try {
    await refreshDepartmentAdoption();
  } catch (e) {
    console.error("refreshDepartmentAdoption:", e);
  }

  revalidatePath("/", "layout");
  revalidatePath("/paths");
  revalidatePath("/quizzes");
  revalidatePath("/scenarios");
  revalidatePath("/reports");
  return { success: true, completed: true };
}

export async function markModuleComplete(moduleId: string, score?: number) {
  return markProgressComplete(moduleId, score);
}

export async function getModuleProgress(moduleId: string): Promise<UserProgress | null> {
  const progress = await getUserProgress();
  return progress.find((item) => item.module_id === moduleId) ?? null;
}
