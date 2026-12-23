/**
 * Tavily Search API helper.
 * Executes search query and returns formatted text results.
 */
export async function searchTavily(query: string): Promise<string> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) {
    throw new Error("TAVILY_API_KEY is not defined");
  }

  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      api_key: apiKey,
      query: query,
      search_depth: "basic",
      max_results: 5,
    }),
  });

  if (!response.ok) {
    throw new Error(`Tavily API responded with status ${response.status}`);
  }

  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    return "No search results found.";
  }

  return data.results
    .map((r: any) => `Title: ${r.title}\nSource: ${r.url}\nContent: ${r.content}\n`)
    .join("\n---\n");
}
