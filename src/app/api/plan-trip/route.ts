import { NextRequest } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { graph } from "@/lib/agent/tripPlannerGraph";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: NextRequest) {
  // Validate NextAuth user session
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const { origin, destination, startDate, endDate, budget, preferences } = await req.json();

    if (!origin || !destination || !startDate || !endDate || !budget) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const threadId = uuidv4();
    const inputs = {
      origin,
      destination,
      startDate,
      endDate,
      budget: parseFloat(budget),
      preferences: preferences || "",
      completedWorkers: [],
      hotelResearch: "",
      flightResearch: "",
      restaurantResearch: "",
      attractionResearch: "",
      itinerary: "",
      humanFeedback: ""
    };

    const encoder = new TextEncoder();
    const customStream = new ReadableStream({
      async start(controller) {
        try {
          // Send initial routing log
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ node: "supervisorAgent", status: "routing", message: "Supervisor routing queries to parallel research workers..." })}\n\n`));

          // Run the LangGraph agent stream
          const eventStream = await graph.stream(inputs, {
            configurable: { thread_id: threadId }
          });

          for await (const chunk of eventStream) {
            const nodes = Object.keys(chunk);
            for (const node of nodes) {
              if (node === "hotelAgent") {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ node: "hotelAgent", status: "completed", message: "Researched top hotels and accommodations successfully." })}\n\n`));
              } else if (node === "flightAgent") {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ node: "flightAgent", status: "completed", message: "Researched flight routes and transit options successfully." })}\n\n`));
              } else if (node === "restaurantAgent") {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ node: "restaurantAgent", status: "completed", message: "Researched local dining and restaurant recommendations." })}\n\n`));
              } else if (node === "attractionAgent") {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ node: "attractionAgent", status: "completed", message: "Researched sightseeing options and must-visit attractions." })}\n\n`));
              } else if (node === "draftAgent") {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ node: "draftAgent", status: "completed", message: "Itinerary draft compiled by travel agent." })}\n\n`));
              }
            }
          }

          // Once it pauses at humanReview, fetch latest draft itinerary
          const latestState = await graph.getState({
            configurable: { thread_id: threadId }
          });
          const itinerary = latestState.values.itinerary;

          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ node: "humanReview", status: "paused", itinerary, threadId })}\n\n`));
          controller.close();
        } catch (err: any) {
          console.error("Error in graph execution stream:", err);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: err.message || "Execution error occurred" })}\n\n`));
          controller.close();
        }
      }
    });

    return new Response(customStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
      }
    });
  } catch (error: any) {
    console.error("Error initiating plan-trip:", error);
    return new Response(JSON.stringify({ error: error.message || "Internal Server Error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
