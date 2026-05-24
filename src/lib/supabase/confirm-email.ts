import { shouldAutoConfirmEmail } from "@/lib/config";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";

export async function confirmUserEmail(userId: string): Promise<boolean> {
  if (!shouldAutoConfirmEmail() || !hasAdminClient()) return false;

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(userId, {
    email_confirm: true,
  });

  if (error) {
    console.error("confirmUserEmail:", error.message);
    return false;
  }
  return true;
}

export async function confirmUserEmailByAddress(email: string): Promise<boolean> {
  if (!shouldAutoConfirmEmail() || !hasAdminClient()) return false;

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 });

  if (error) {
    console.error("confirmUserEmailByAddress:", error.message);
    return false;
  }

  const user = data.users.find(
    (u) => u.email?.toLowerCase() === email.toLowerCase()
  );
  if (!user) return false;

  return confirmUserEmail(user.id);
}
