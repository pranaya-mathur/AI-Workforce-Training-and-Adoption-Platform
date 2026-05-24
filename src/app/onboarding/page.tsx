import Link from "next/link";
import { redirect } from "next/navigation";
import { Mail } from "lucide-react";
import { isDemoMode } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function OnboardingPage() {
  if (isDemoMode()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-primary/5 to-accent/5 p-6">
        <OnboardingForm />
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-primary/5 to-accent/5 p-6">
        <Card className="mx-auto w-full max-w-md border-primary/20 shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-primary/10">
              <Mail className="size-6 text-primary" />
            </div>
            <CardTitle className="text-xl">Sign in to continue</CardTitle>
            <CardDescription>
              Your session is not active. Confirm your email if you just signed up, then sign in to
              complete onboarding.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button render={<Link href="/login" />} nativeButton={false} className="w-full">
              Go to Sign In
            </Button>
            <Button variant="outline" render={<Link href="/signup" />} nativeButton={false} className="w-full">
              Create an account
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarding_completed, full_name")
    .eq("id", user.id)
    .maybeSingle() as { data: { onboarding_completed: boolean; full_name: string | null } | null };

  if (profile?.onboarding_completed) {
    redirect("/");
  }

  const defaultFullName =
    profile?.full_name ??
    (typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "");

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-primary/5 to-accent/5 p-6">
      <OnboardingForm defaultFullName={defaultFullName} />
    </div>
  );
}
