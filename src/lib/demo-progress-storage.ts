import type { UserProgress, UserRole } from "@/lib/types/database";
import { DEMO_PROGRESS, DEMO_USER_ID } from "@/lib/demo-data";

export const PROGRESS_STORAGE_KEY = "aether_demo_progress";
export const PROGRESS_COOKIE_NAME = "aether_demo_progress";

export function progressIdForQuiz(role: UserRole): string {
  return `quiz-${role}`;
}

export function progressIdForScenario(scenarioId: string): string {
  return `scenario-${scenarioId}`;
}

export function loadLocalProgress(): UserProgress[] {
  if (typeof window === "undefined") return [...DEMO_PROGRESS];

  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return [...DEMO_PROGRESS];
    const parsed = JSON.parse(raw) as UserProgress[];
    return Array.isArray(parsed) ? parsed : [...DEMO_PROGRESS];
  } catch {
    return [...DEMO_PROGRESS];
  }
}

export function saveLocalProgress(progress: UserProgress[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  syncProgressCookie(progress);
}

export function syncProgressCookie(progress: UserProgress[]): void {
  if (typeof document === "undefined") return;
  const value = encodeURIComponent(JSON.stringify(progress));
  document.cookie = `${PROGRESS_COOKIE_NAME}=${value}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}

export function upsertLocalProgressItem(
  moduleId: string,
  score?: number | null
): UserProgress[] {
  const progress = loadLocalProgress();
  const existing = progress.find(
    (item) => item.user_id === DEMO_USER_ID && item.module_id === moduleId
  );

  if (existing) {
    existing.completed = true;
    existing.score = score ?? existing.score ?? 85;
    existing.last_updated = new Date().toISOString();
  } else {
    progress.push({
      id: `local-${moduleId}`,
      user_id: DEMO_USER_ID,
      module_id: moduleId,
      completed: true,
      score: score ?? 85,
      last_updated: new Date().toISOString(),
    });
  }

  saveLocalProgress(progress);
  return progress;
}
