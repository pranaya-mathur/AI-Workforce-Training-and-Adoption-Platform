"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/config";
import { DEMO_PROFILE, DEMO_USER_ID } from "@/lib/demo-data";
import { createClient } from "@/lib/supabase/server";
import {
  confirmUserEmail,
  confirmUserEmailByAddress,
} from "@/lib/supabase/confirm-email";
import type { Profile } from "@/lib/types/database";

async function redirectAfterAuth(supabase: Awaited<ReturnType<typeof createClient>>) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_completed")
      .eq("id", user.id)
      .maybeSingle() as { data: { onboarding_completed: boolean } | null };

    if (!profile?.onboarding_completed) {
      redirect("/onboarding");
    }
  }

  redirect("/");
}

export async function getCurrentProfile(): Promise<Profile | null> {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const demoSession = cookieStore.get("aether_demo_session");
    if (!demoSession?.value) return null;
    return DEMO_PROFILE;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle() as { data: Profile | null };

  return profile;
}

export async function getCurrentUserId(): Promise<string | null> {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    return cookieStore.get("aether_demo_session")?.value ? DEMO_USER_ID : null;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

export async function signInWithEmail(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (isDemoMode()) {
    const cookieStore = await cookies();
    cookieStore.set("aether_demo_session", DEMO_USER_ID, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    redirect("/");
  }

  const supabase = await createClient();
  let { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error?.message.toLowerCase().includes("email not confirmed")) {
    const confirmed = await confirmUserEmailByAddress(email);
    if (confirmed) {
      ({ error } = await supabase.auth.signInWithPassword({ email, password }));
    }
  }

  if (error) {
    if (error.message.toLowerCase().includes("email not confirmed")) {
      return {
        error:
          "Email not confirmed. Check your inbox for the confirmation link, or disable “Confirm email” in Supabase → Authentication → Providers → Email.",
      };
    }
    return { error: error.message };
  }

  await redirectAfterAuth(supabase);
}

export async function signUpWithEmail(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const fullName = formData.get("full_name") as string;

  if (isDemoMode()) {
    const cookieStore = await cookies();
    cookieStore.set("aether_demo_session", DEMO_USER_ID, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    redirect("/onboarding");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (!data.session && data.user) {
    await confirmUserEmail(data.user.id);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (!signInError) {
      redirect("/onboarding");
    }
    redirect(`/signup/check-email?email=${encodeURIComponent(email)}`);
  }

  redirect("/onboarding");
}

export async function signInWithGoogle() {
  await signInWithOAuth("google");
}

export async function signInWithMicrosoft() {
  await signInWithOAuth("azure");
}

export async function signInWithOAuth(provider: "google" | "azure"): Promise<void> {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    cookieStore.set("aether_demo_session", DEMO_USER_ID, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    redirect("/");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback`,
    },
  });

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  if (data.url) {
    redirect(data.url);
  }
}

export async function signOut() {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    cookieStore.delete("aether_demo_session");
    redirect("/login");
  }

  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function continueAsDemo() {
  const cookieStore = await cookies();
  cookieStore.set("aether_demo_session", DEMO_USER_ID, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
  redirect("/");
}
