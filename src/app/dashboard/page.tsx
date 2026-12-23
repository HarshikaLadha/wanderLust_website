import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import DashboardClient from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/login");
  }

  // Fetch all finalized trips for this user
  const rawTrips = await prisma.trip.findMany({
    where: {
      userId: (session.user as any).id,
    },
    orderBy: {
      startDate: "desc",
    },
  });

  // Map trips to fit DashboardClient prop types
  const trips = rawTrips.map((t) => ({
    id: t.id,
    userId: t.userId,
    destination: t.destination,
    budget: t.budget,
    currency: t.currency,
    startDate: t.startDate.toISOString(),
    endDate: t.endDate.toISOString(),
    preferences: t.preferences,
    itinerary: t.itinerary,
    status: t.status,
    totalEstimatedCost: t.totalEstimatedCost,
  }));

  return <DashboardClient trips={trips} user={session.user} />;
}
