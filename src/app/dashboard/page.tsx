import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";

/** Sends each user to the dashboard shell for their role. */
export default async function DashboardIndex() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/login");
  redirect(`/dashboard/${profile.role}`);
}
