import type { UserRole } from "@/lib/types/database";

export function progressIdForQuiz(role: UserRole): string {
  return `quiz-${role}`;
}

export function progressIdForScenario(scenarioId: string): string {
  return `scenario-${scenarioId}`;
}

export function progressIdForPromptLab(role: UserRole): string {
  return `lab-${role}`;
}
