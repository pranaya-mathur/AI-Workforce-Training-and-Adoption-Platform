"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/config";
import { DEMO_PROFILE } from "@/lib/demo-data";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { DepartmentType, Profile, UserRole } from "@/lib/types/database";

async function saveOnboardingProfile(
  userId: string,
  email: string,
  fields: {
    role: UserRole;
    department: DepartmentType;
    company: string;
    full_name: string;
  }
): Promise<{ error?: string }> {
  const payload = {
    id: userId,
    email,
    role: fields.role,
    department: fields.department,
    company: fields.company,
    full_name: fields.full_name,
    onboarding_completed: true,
  };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .upsert(payload, { onConflict: "id" })
    .select("onboarding_completed")
    .maybeSingle() as {
    data: { onboarding_completed: boolean } | null;
    error: { message: string } | null;
  };

  if (!error && data?.onboarding_completed) {
    return {};
  }

  if (hasAdminClient()) {
    const admin = createAdminClient();
    const { error: adminError } = await admin.from("profiles").upsert(payload, {
      onConflict: "id",
    });
    if (adminError) {
      return { error: adminError.message };
    }
    return {};
  }

  return {
    error:
      error?.message ??
      "Could not save your profile. Ensure Supabase RLS allows profile upserts for authenticated users.",
  };
}

export async function completeOnboarding(
  _prevState: { error?: string } | null,
  formData: FormData
): Promise<{ error?: string } | null> {
  const role = formData.get("role") as UserRole;
  const department = formData.get("department") as DepartmentType;
  const company = (formData.get("company") as string) || "Aether Corp";
  const fullName = formData.get("full_name") as string;

  if (!role || !department) {
    return { error: "Please select your role and department." };
  }

  if (isDemoMode()) {
    redirect("/");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error: "Not authenticated. Sign in or confirm your email, then return to complete onboarding.",
    };
  }

  const result = await saveOnboardingProfile(user.id, user.email ?? "", {
    role,
    department,
    company,
    full_name: fullName,
  });

  if (result.error) {
    return { error: result.error };
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function getProfile(): Promise<Profile | null> {
  if (isDemoMode()) {
    return DEMO_PROFILE;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle() as { data: Profile | null; error: { message: string } | null };

  if (error) {
    console.error("getProfile:", error.message);
    return null;
  }
  return data;
}

export async function updateProfile(updates: Partial<Profile>) {
  if (isDemoMode()) {
    return { success: true };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase.from("profiles").update(updates).eq("id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/");
  return { success: true };
}
