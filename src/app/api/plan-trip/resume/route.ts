import { NextRequest } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { graph } from "@/lib/agent/tripPlannerGraph";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  // Validate user session
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }

  const userId = (session.user as any).id;

  try {
    const { threadId, feedback, approved, draft } = await req.json();

    if (!threadId || approved === undefined) {
      return new Response(JSON.stringify({ error: "Missing threadId or approved flag" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    // Fetch the current state of the thread
    const state = await graph.getState({ configurable: { thread_id: threadId } });
    if (!state.values || !state.values.destination) {
      return new Response(JSON.stringify({ error: "Thread state not found or empty" }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      });
    }

    if (approved) {
      // 1. User APPROVED: Save to SQLite database as 'FINALIZED'
      const itineraryString = draft || state.values.itinerary;
      
      // Calculate total estimated cost from activities
      let totalEstimatedCost = 0;
      try {
        const days = JSON.parse(itineraryString);
        if (Array.isArray(days)) {
          for (const day of days) {
            if (day.activities && Array.isArray(day.activities)) {
              for (const act of day.activities) {
                const cost = parseFloat(act.cost);
                if (!isNaN(cost)) {
                  totalEstimatedCost += cost;
                }
              }
            }
          }
        }
      } catch (e) {
        console.warn("Failed to parse itinerary for cost calculation, defaulting to 0", e);
      }

      // Create finalized trip
      const trip = await prisma.trip.create({
        data: {
          userId,
          destination: state.values.destination,
          budget: parseFloat(state.values.budget),
          currency: state.values.currency || "USD",
          startDate: new Date(state.values.startDate),
          endDate: new Date(state.values.endDate),
          preferences: state.values.preferences || "",
          itinerary: itineraryString,
          status: "FINALIZED",
          totalEstimatedCost: totalEstimatedCost,
        }
      });

      return new Response(JSON.stringify({ success: true, trip }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });

    } else {
      // 2. User REJECTED: Feed back into graph and generate revised itinerary
      if (!feedback) {
        return new Response(JSON.stringify({ error: "Feedback is required to reject and revise the plan" }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }

      // Update state with user feedback
      await graph.updateState(
        { configurable: { thread_id: threadId } },
        { humanFeedback: feedback }
      );

      // Resume graph execution (sends null input to trigger next nodes)
      const eventStream = await graph.stream(null, {
        configurable: { thread_id: threadId }
      });

      // Run until graph hits the next interrupt before humanReview
      for await (const chunk of eventStream) {
        console.log("Resuming graph execution step:", Object.keys(chunk));
      }

      // Fetch the updated graph state (contains the new itinerary)
      const latestState = await graph.getState({ configurable: { thread_id: threadId } });
      const revisedItinerary = latestState.values.itinerary;

      return new Response(JSON.stringify({
        success: true,
        itinerary: revisedItinerary,
        threadId
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }

  } catch (error: any) {
    console.error("Error in resume trip endpoint:", error);
    return new Response(JSON.stringify({ error: error.message || "Internal Server Error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
