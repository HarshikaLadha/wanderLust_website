import { Annotation, StateGraph, START, END, MemorySaver } from "@langchain/langgraph";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { searchTavily } from "./tools";

// Define the state schema
export const TripPlannerState = Annotation.Root({
  // Inputs
  origin: Annotation<string>(),
  destination: Annotation<string>(),
  startDate: Annotation<string>(),
  endDate: Annotation<string>(),
  budget: Annotation<number>(),
  currency: Annotation<string>({ reducer: (left, right) => right, default: () => "USD" }),
  preferences: Annotation<string>({ reducer: (left, right) => right, default: () => "" }),

  // Research gathered by worker agents
  hotelResearch: Annotation<string>({ reducer: (left, right) => right, default: () => "" }),
  flightResearch: Annotation<string>({ reducer: (left, right) => right, default: () => "" }),
  restaurantResearch: Annotation<string>({ reducer: (left, right) => right, default: () => "" }),
  attractionResearch: Annotation<string>({ reducer: (left, right) => right, default: () => "" }),

  // Output JSON itinerary
  itinerary: Annotation<string>({ reducer: (left, right) => right, default: () => "" }),

  // User feedback on itinerary draft
  humanFeedback: Annotation<string>({ reducer: (left, right) => right, default: () => "" }),

  // Tracker for parallel execution
  completedWorkers: Annotation<string[]>({
    reducer: (left, right) => {
      const merged = new Set([...left, ...right]);
      return Array.from(merged);
    },
    default: () => [],
  }),
});

// Helper to initialize the Gemini LLM
const getModel = () => {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_API_KEY environment variable is not defined");
  }
  return new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    apiKey: apiKey,
    temperature: 0.2,
  });
};

// 1. Supervisor Agent (Deterministic pass-through)
const supervisorAgentNode = () => {
  return {};
};

// 2. Hotel Agent
const hotelAgentNode = async (state: typeof TripPlannerState.State) => {
  const query = `best hotel recommendations and accommodations in ${state.destination} for budget of ${state.budget} ${state.currency}. Preferences: ${state.preferences}`;
  let research = "";
  try {
    research = await searchTavily(query);
  } catch (error) {
    console.warn("Tavily search failed for hotelAgent, falling back to Gemini:", error);
    const model = getModel();
    const prompt = `Research and suggest top hotel options in ${state.destination} for a budget of ${state.budget} ${state.currency}. Preferences: ${state.preferences || "None"}.`;
    const response = await model.invoke(prompt);
    research = response.content.toString();
  }
  return {
    hotelResearch: research,
    completedWorkers: ["hotel"],
  };
};

// 3. Flight Agent
const flightAgentNode = async (state: typeof TripPlannerState.State) => {
  const query = `flight options or transit routes to ${state.destination} starting from ${state.origin} for dates ${state.startDate} to ${state.endDate}`;
  let research = "";
  try {
    research = await searchTavily(query);
  } catch (error) {
    console.warn("Tavily search failed for flightAgent, falling back to Gemini:", error);
    const model = getModel();
    const prompt = `Research and suggest flight options or transit routes from ${state.origin} to ${state.destination} for dates ${state.startDate} to ${state.endDate}.`;
    const response = await model.invoke(prompt);
    research = response.content.toString();
  }
  return {
    flightResearch: research,
    completedWorkers: ["flight"],
  };
};

// 4. Restaurant Agent
const restaurantAgentNode = async (state: typeof TripPlannerState.State) => {
  const query = `top restaurants and local food dining options in ${state.destination} within budget. Preferences: ${state.preferences}`;
  let research = "";
  try {
    research = await searchTavily(query);
  } catch (error) {
    console.warn("Tavily search failed for restaurantAgent, falling back to Gemini:", error);
    const model = getModel();
    const prompt = `Research and suggest top restaurants and local dining experiences in ${state.destination} based on preferences: ${state.preferences || "None"}.`;
    const response = await model.invoke(prompt);
    research = response.content.toString();
  }
  return {
    restaurantResearch: research,
    completedWorkers: ["restaurant"],
  };
};

// 5. Attraction Agent
const attractionAgentNode = async (state: typeof TripPlannerState.State) => {
  const query = `top points of interest, tourist attractions and things to do in ${state.destination}. Preferences: ${state.preferences}`;
  let research = "";
  try {
    research = await searchTavily(query);
  } catch (error) {
    console.warn("Tavily search failed for attractionAgent, falling back to Gemini:", error);
    const model = getModel();
    const prompt = `Research and suggest top tourist attractions, points of interest, and things to do in ${state.destination} based on preferences: ${state.preferences || "None"}.`;
    const response = await model.invoke(prompt);
    research = response.content.toString();
  }
  return {
    attractionResearch: research,
    completedWorkers: ["attraction"],
  };
};

// 6. Draft Agent (Gemini JSON generator)
const draftAgentNode = async (state: typeof TripPlannerState.State) => {
  const model = getModel();

  let systemPrompt = `You are a premium AI travel assistant. Create a highly detailed, cohesive multi-day itinerary for a trip to ${state.destination} starting on ${state.startDate} and ending on ${state.endDate}.
The total budget is ${state.budget} ${state.currency}.
The user has the following preferences:
${state.preferences || "None specified"}

Use the following researched information from our specialist agents to compile the final travel plan:
- Flight Options / Travel Routes:
${state.flightResearch || "No research provided."}

- Accommodation / Hotels:
${state.hotelResearch || "No research provided."}

- Restaurants / Dining:
${state.restaurantResearch || "No research provided."}

- Local Attractions / Activities:
${state.attractionResearch || "No research provided."}
`;

  if (state.humanFeedback) {
    systemPrompt += `\n\nCRITICAL: The user reviewed the previous draft and requested the following modifications:
"${state.humanFeedback}"
Please incorporate this feedback strictly and revise the itinerary accordingly.`;
  }

  systemPrompt += `\n\nYour response MUST be a strict, valid JSON array of objects representing each day, and NOTHING else. Do not include markdown wraps like \`\`\`json. Return only the JSON array content.
Each day object in the array must strictly have this structure:
[
  {
    "day": 1,
    "title": "Day Title (e.g., Arrival & City Exploration)",
    "summary": "Brief summary of the day's vibe and plans.",
    "activities": [
      {
        "time": "09:00 AM",
        "type": "flight",
        "description": "Detailed description of the activity, including names of specific flights, hotels, restaurants, or attractions gathered from research.",
        "cost": 150.00
      }
    ]
  }
]
Ensure the "type" field for each activity is exactly one of: "flight", "hotel", "restaurant", or "attraction".`;

  const response = await model.invoke([
    { role: "system", content: systemPrompt },
    { role: "user", content: "Generate the itinerary JSON now." }
  ]);

  let itineraryJson = response.content.toString().trim();

  // Strip code block wraps if LLM output included them
  if (itineraryJson.startsWith("```")) {
    itineraryJson = itineraryJson.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
  }

  return {
    itinerary: itineraryJson,
  };
};

// 7. Human Review Node (Pass-through for interruption check pointer)
const humanReviewNode = () => {
  return {};
};

// Supervisor Route Router (Deterministic)
const supervisorRoute = (state: typeof TripPlannerState.State) => {
  const completed = state.completedWorkers || [];
  const required = ["hotel", "flight", "restaurant", "attraction"];
  const allDone = required.every(r => completed.includes(r));

  if (allDone) {
    return "draftAgent";
  } else {
    // Spawns parallel worker node executions
    return ["hotelAgent", "flightAgent", "restaurantAgent", "attractionAgent"];
  }
};

// Human Review Route Router
const humanReviewRoute = (state: typeof TripPlannerState.State) => {
  if (state.humanFeedback && state.humanFeedback.toUpperCase() === "APPROVED") {
    return END;
  }
  return "draftAgent";
};

// Assemble the StateGraph workflow
const workflow = new StateGraph(TripPlannerState)
  // Register Nodes
  .addNode("supervisorAgent", supervisorAgentNode)
  .addNode("hotelAgent", hotelAgentNode)
  .addNode("flightAgent", flightAgentNode)
  .addNode("restaurantAgent", restaurantAgentNode)
  .addNode("attractionAgent", attractionAgentNode)
  .addNode("draftAgent", draftAgentNode)
  .addNode("humanReview", humanReviewNode)

  // Configure Edges
  .addEdge(START, "supervisorAgent")

  // Supervisor routing: to workers or draft
  .addConditionalEdges("supervisorAgent", supervisorRoute, {
    hotelAgent: "hotelAgent",
    flightAgent: "flightAgent",
    restaurantAgent: "restaurantAgent",
    attractionAgent: "attractionAgent",
    draftAgent: "draftAgent"
  })

  // Map workers back to supervisor for synchronization
  .addEdge("hotelAgent", "supervisorAgent")
  .addEdge("flightAgent", "supervisorAgent")
  .addEdge("restaurantAgent", "supervisorAgent")
  .addEdge("attractionAgent", "supervisorAgent")

  // Map draft to humanReview pause step
  .addEdge("draftAgent", "humanReview")

  // Map humanReview routing based on approval
  .addConditionalEdges("humanReview", humanReviewRoute, {
    draftAgent: "draftAgent",
    [END]: END
  });

// Export the compiled graph
export const graph = workflow.compile({
  checkpointer: new MemorySaver(),
  interruptBefore: ["humanReview"]
});
