"use client";

import React, { useState, useEffect, useRef } from "react";
import { Terminal as TerminalIcon, Send, CheckCircle2, ChevronRight, RefreshCw, AlertTriangle } from "lucide-react";
import Timeline from "./Timeline";
import { useRouter } from "next/navigation";

interface ThinkingAgentUIProps {
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: string;
  preferences: string;
  onReset: () => void;
}

interface LogLine {
  id: string;
  node: string;
  status: string;
  message: string;
  timestamp: string;
}

export default function ThinkingAgentUI({
  origin,
  destination,
  startDate,
  endDate,
  budget,
  preferences,
  onReset,
}: ThinkingAgentUIProps) {
  const router = useRouter();
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [status, setStatus] = useState<"routing" | "working" | "paused" | "saving" | "completed">("routing");
  const [itinerary, setItinerary] = useState<string>("");
  const [threadId, setThreadId] = useState<string>("");
  const [feedback, setFeedback] = useState<string>("");
  const [loadingAction, setLoadingAction] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const addLog = (node: string, statusText: string, message: string) => {
    const newLog: LogLine = {
      id: Math.random().toString(36).substr(2, 9),
      node,
      status: statusText,
      message,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    };
    setLogs((prev) => [...prev, newLog]);
  };

  useEffect(() => {
    let active = true;

    async function startPlanning() {
      addLog("system", "start", `Initializing trip planner for ${destination}...`);
      setStatus("routing");

      try {
        const response = await fetch("/api/plan-trip", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ origin, destination, startDate, endDate, budget, preferences }),
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || "Failed to establish agent connection");
        }

        if (!response.body) return;

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (active) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.trim().startsWith("data: ")) {
              const rawData = line.substring(6).trim();
              try {
                const parsed = JSON.parse(rawData);
                
                if (parsed.error) {
                  addLog("system", "error", `Agent Error: ${parsed.error}`);
                  setErrorMsg(parsed.error);
                  setStatus("paused");
                  break;
                }

                const { node, status: nodeStatus, message, itinerary: draftItinerary, threadId: tid } = parsed;

                if (node) {
                  addLog(node, nodeStatus, message || `Agent ${node} update: ${nodeStatus}`);
                }

                if (nodeStatus === "routing") {
                  setStatus("routing");
                } else if (nodeStatus === "completed") {
                  setStatus("working");
                } else if (nodeStatus === "paused") {
                  setStatus("paused");
                  if (draftItinerary) setItinerary(draftItinerary);
                  if (tid) setThreadId(tid);
                  addLog("system", "pause", "Planning paused. Graph interrupted at [humanReview] node.");
                }
              } catch (e) {
                console.error("Failed to parse SSE line:", line, e);
              }
            }
          }
        }
      } catch (err: any) {
        console.error("Error in plan-trip fetch:", err);
        addLog("system", "error", `Failed: ${err.message}`);
        setErrorMsg(err.message || "Failed to generate trip plan.");
        setStatus("paused");
      }
    }

    startPlanning();

    return () => {
      active = false;
    };
  }, [origin, destination, startDate, endDate, budget, preferences]);

  // Auto-scroll terminal logs
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Resume Action: Approve or Request Changes
  const handleResume = async (isApproved: boolean) => {
    if (!threadId) return;
    setLoadingAction(true);
    setErrorMsg("");

    if (isApproved) {
      setStatus("saving");
      addLog("system", "saving", "Saving finalized itinerary to database...");
    } else {
      setStatus("working");
      addLog("system", "revising", `Sending change request: "${feedback}"...`);
    }

    try {
      const res = await fetch("/api/plan-trip/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId,
          approved: isApproved,
          feedback: isApproved ? undefined : feedback,
          draft: itinerary,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to resume trip generation");
      }

      if (isApproved) {
        setStatus("completed");
        addLog("system", "success", "Trip itinerary finalized and saved successfully!");
        setTimeout(() => {
          router.push("/dashboard");
        }, 1500);
      } else {
        // If rejected, the revised draft is returned directly in the response
        if (data.itinerary) {
          setItinerary(data.itinerary);
        }
        setFeedback("");
        setStatus("paused");
        addLog("system", "pause", "Revised itinerary draft created. Graph paused at [humanReview] again.");
      }
    } catch (err: any) {
      console.error("Failed to resume trip planning:", err);
      setErrorMsg(err.message || "An error occurred.");
      setStatus("paused");
      addLog("system", "error", `Action failed: ${err.message}`);
    } finally {
      setLoadingAction(false);
    }
  };

  const getLogStyle = (node: string) => {
    switch (node) {
      case "supervisorAgent":
        return { color: "var(--primary-purple)", fontWeight: "600" };
      case "hotelAgent":
        return { color: "#c084fc" };
      case "flightAgent":
        return { color: "#38bdf8" };
      case "restaurantAgent":
        return { color: "#f472b6" };
      case "attractionAgent":
        return { color: "#2dd4bf" };
      case "draftAgent":
        return { color: "#e11d48", fontWeight: "600" };
      default:
        return { color: "var(--text-gray)" };
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "30px", maxWidth: "900px", margin: "0 auto" }}>
      
      {/* Live Agent Terminal Console */}
      <div className="glass-card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "15px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <TerminalIcon size={20} className="glow-text" style={{ color: "var(--primary-purple)" }} />
            <h3 style={{ fontSize: "1.1rem" }}>Agent Processing Logs</h3>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem" }}>
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: status === "paused" ? "var(--secondary-teal)" : "var(--primary-purple)",
                animation: status !== "paused" && status !== "completed" ? "pulse 1.5s infinite" : "none",
                display: "inline-block",
              }}
            />
            <span style={{ textTransform: "capitalize", color: "var(--text-muted)", fontWeight: 600 }}>
              {status === "routing" ? "Routing Queries" : status === "working" ? "Researching" : status}
            </span>
          </div>
        </div>

        <div className="terminal-console">
          {logs.map((log) => (
            <div key={log.id} className="terminal-line">
              <span style={{ color: "var(--text-muted)", marginRight: "8px" }}>[{log.timestamp}]</span>
              <span style={getLogStyle(log.node)}>
                {log.node === "system" ? "⚙️ [SYSTEM]" : `🤖 [${log.node.toUpperCase()}]`}:
              </span>{" "}
              <span style={{ color: log.status === "error" ? "#ef4444" : "var(--text-white)" }}>
                {log.message}
              </span>
            </div>
          ))}
          <div ref={terminalEndRef} />
        </div>
      </div>

      {errorMsg && (
        <div className="glass-card" style={{ borderColor: "#ef4444", background: "rgba(239, 68, 68, 0.05)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", color: "#ef4444" }}>
            <AlertTriangle size={20} />
            <p style={{ fontWeight: 600 }}>{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Human-in-the-loop Review Section */}
      {status === "paused" && itinerary && (
        <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
          
          <div style={{ textAlign: "center" }}>
            <h2 style={{ fontSize: "1.75rem", marginBottom: "10px" }}>Review Your Draft Itinerary</h2>
            <p style={{ color: "var(--text-gray)" }}>
              The multi-agent system has generated a travel draft. Review the schedule below and either finalize it or request adjustments.
            </p>
          </div>

          {/* Render Timeline Preview */}
          <div className="glass-card" style={{ background: "rgba(22, 17, 34, 0.2)", padding: "10px" }}>
            <Timeline itinerary={itinerary} />
          </div>

          {/* Feedback Form Card */}
          <div className="glass-card" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <h3 style={{ fontSize: "1.2rem", display: "flex", alignItems: "center", gap: "10px" }}>
              <Send size={18} style={{ color: "var(--secondary-teal)" }} /> Custom Revisions & Approval
            </h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label className="input-label">Request Changes (Optional)</label>
              <textarea
                className="input-field"
                rows={4}
                placeholder="e.g., Change the hotel to a boutique villa. Add more free time in the afternoon on Day 2. Find cheaper flight alternatives."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                disabled={loadingAction}
                style={{ resize: "vertical", minHeight: "100px" }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", gap: "15px", flexWrap: "wrap" }}>
              <button className="btn btn-secondary" onClick={onReset} disabled={loadingAction}>
                Start Over
              </button>
              
              <div style={{ display: "flex", gap: "15px" }}>
                {feedback.trim() && (
                  <button
                    className="btn btn-secondary"
                    onClick={() => handleResume(false)}
                    disabled={loadingAction}
                    style={{ borderColor: "var(--secondary-teal)" }}
                  >
                    {loadingAction ? (
                      <RefreshCw className="animate-spin" size={18} />
                    ) : (
                      <>
                        <RefreshCw size={18} /> Request Revisions
                      </>
                    )}
                  </button>
                )}
                
                <button
                  className="btn btn-primary"
                  onClick={() => handleResume(true)}
                  disabled={loadingAction}
                >
                  {loadingAction ? (
                    <RefreshCw className="animate-spin" size={18} />
                  ) : (
                    <>
                      <CheckCircle2 size={18} /> Approve & Finalize Trip
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Completed State */}
      {status === "completed" && (
        <div
          className="glass-card animate-fade-in flex-center"
          style={{
            flexDirection: "column",
            gap: "20px",
            textAlign: "center",
            padding: "50px 20px",
            borderColor: "var(--secondary-teal)",
          }}
        >
          <div
            className="flex-center"
            style={{
              width: "70px",
              height: "70px",
              borderRadius: "50%",
              background: "rgba(20, 184, 166, 0.15)",
              border: "2px solid var(--secondary-teal)",
              color: "var(--secondary-teal)",
              boxShadow: "0 0 20px var(--secondary-teal-glow)",
            }}
          >
            <CheckCircle2 size={40} />
          </div>
          <h2 style={{ fontSize: "2rem", color: "var(--text-white)" }}>Itinerary Finalized!</h2>
          <p style={{ color: "var(--text-gray)", maxWidth: "400px" }}>
            Your trip has been successfully saved to your dashboard. Redirecting you to your dashboard now...
          </p>
        </div>
      )}
    </div>
  );
}
