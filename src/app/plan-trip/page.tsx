import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import PlanTripClient from "@/components/PlanTripClient";

export const dynamic = "force-dynamic";

export default async function PlanTripPage() {
  const session = await getServerSession(authOptions);

  // Enforce session check on plan-trip page
  if (!session || !session.user) {
    redirect("/login");
  }

  return <PlanTripClient />;
}
