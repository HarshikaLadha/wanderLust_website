import React from "react";
import Link from "next/link";
import { Compass, Sparkles, MapPin, Search } from "lucide-react";

export default function HomePage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      {/* Top Navbar */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 40px",
          maxWidth: "1200px",
          width: "100%",
          margin: "0 auto",
          borderBottom: "1px solid var(--border-color)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Compass className="glow-text animate-pulse" size={32} style={{ color: "var(--primary-purple)" }} />
          <span
            style={{
              fontSize: "1.5rem",
              fontWeight: 800,
              background: "var(--gradient-primary)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Wanderlust AI
          </span>
        </div>
        
        <div style={{ display: "flex", gap: "15px" }}>
          <Link href="/dashboard" className="btn btn-secondary" style={{ fontSize: "0.85rem", padding: "8px 16px" }}>
            Dashboard
          </Link>
          <Link href="/plan-trip" className="btn btn-primary" style={{ fontSize: "0.85rem", padding: "8px 16px" }}>
            Start Planning
          </Link>
        </div>
      </header>

      {/* Main Hero Section */}
      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 20px",
          maxWidth: "800px",
          margin: "0 auto",
          textAlign: "center",
          gap: "30px",
        }}
      >
        <div
          className="flex-center"
          style={{
            background: "rgba(20, 184, 166, 0.1)",
            border: "1.5px solid var(--secondary-teal)",
            color: "var(--secondary-teal)",
            padding: "6px 16px",
            borderRadius: "20px",
            fontSize: "0.85rem",
            fontWeight: 700,
            gap: "6px",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            boxShadow: "0 0 15px var(--secondary-teal-glow)",
          }}
        >
          <Sparkles size={14} /> Next-Gen AI Travel Planner
        </div>

        <h1 style={{ fontSize: "3.75rem", lineHeight: "1.1", fontWeight: 800 }}>
          Let AI Agents Design Your Next Adventure
        </h1>

        <p style={{ fontSize: "1.15rem", color: "var(--text-gray)", lineHeight: "1.6", maxWidth: "600px" }}>
          Experience a deterministic, multi-agent network that aggregates flights, hotels, dining, and attractions in parallel. Customize every details with human-in-the-loop revisions.
        </p>

        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", justifyContent: "center", marginTop: "10px" }}>
          <Link href="/plan-trip" className="btn btn-primary" style={{ fontSize: "1rem", padding: "14px 28px" }}>
            Plan a Trip Now
          </Link>
          <Link href="/dashboard" className="btn btn-secondary" style={{ fontSize: "1rem", padding: "14px 28px" }}>
            View Dashboard
          </Link>
        </div>

        {/* Feature Highlights Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
            width: "100%",
            marginTop: "60px",
          }}
        >
          <div className="glass-card" style={{ padding: "20px", textAlign: "left" }}>
            <Search size={24} style={{ color: "var(--primary-purple)", marginBottom: "12px" }} />
            <h3 style={{ fontSize: "1.05rem", marginBottom: "6px" }}>Parallel Research</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              Specialist agents search flights, hotels, and attractions simultaneously via Tavily API.
            </p>
          </div>

          <div className="glass-card" style={{ padding: "20px", textAlign: "left" }}>
            <MapPin size={24} style={{ color: "var(--secondary-teal)", marginBottom: "12px" }} />
            <h3 style={{ fontSize: "1.05rem", marginBottom: "6px" }}>Custom Gradient UI</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              A premium space-dark user interface with smooth animations and responsive components.
            </p>
          </div>

          <div className="glass-card" style={{ padding: "20px", textAlign: "left" }}>
            <Sparkles size={24} style={{ color: "var(--accent-fuchsia)", marginBottom: "12px" }} />
            <h3 style={{ fontSize: "1.05rem", marginBottom: "6px" }}>Human Interactive Loop</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              Not happy with the draft? Feed adjustments back to rewrite itinerary items dynamically.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer
        style={{
          textAlign: "center",
          padding: "30px 20px",
          borderTop: "1px solid var(--border-color)",
          fontSize: "0.85rem",
          color: "var(--text-muted)",
        }}
      >
        © {new Date().getFullYear()} Wanderlust AI Trip Planner. Powered by LangGraph & Gemini.
      </footer>
    </div>
  );
}
