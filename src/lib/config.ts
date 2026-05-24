export const appConfig = {
  name: "AetherAI",
  tagline: "Role-Based AI Workforce Training & Adoption",
  description:
    "Enterprise AI literacy platform with role-specific learning paths, safety training, and adoption analytics.",
} as const;

export function isDemoMode(): boolean {
  return process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}

/** Client-safe demo mode check */
export function isClientDemoMode(): boolean {
  return process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}

/** Auto-confirm emails in dev when service role key is set (avoids Supabase confirm-email gate locally). */
export function shouldAutoConfirmEmail(): boolean {
  if (process.env.SUPABASE_AUTO_CONFIRM_EMAIL === "false") return false;
  if (process.env.SUPABASE_AUTO_CONFIRM_EMAIL === "true") return true;
  return process.env.NODE_ENV === "development";
}
