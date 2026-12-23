"use client";

import React, { useState } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { Compass, Plus, LogOut, Calendar, MapPin, DollarSign, ArrowRight, User } from "lucide-react";
import Timeline from "./Timeline";

export interface DBTrip {
  id: string;
  userId: string;
  destination: string;
  budget: number;
  currency: string;
  startDate: Date | string;
  endDate: Date | string;
  preferences: string;
  itinerary: string;
  status: string;
  totalEstimatedCost: number;
}

interface DashboardClientProps {
  trips: DBTrip[];
  user: {
    name?: string | null;
    email?: string | null;
  };
}

export default function DashboardClient({ trips, user }: DashboardClientProps) {
  const [selectedTripId, setSelectedTripId] = useState<string | null>(
    trips.length > 0 ? trips[0].id : null
  );

  const selectedTrip = trips.find((t) => t.id === selectedTripId) || null;

  const formatDate = (dateVal: Date | string) => {
    const d = new Date(dateVal);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <div style={{ padding: "40px 20px", minHeight: "100vh", maxWidth: "1200px", margin: "0 auto" }}>
      
      {/* Header / Navigation */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "40px",
          borderBottom: "1px solid var(--border-color)",
          paddingBottom: "20px",
          flexWrap: "wrap",
          gap: "15px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Compass className="glow-text" size={32} style={{ color: "var(--primary-purple)" }} />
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
        
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.9rem", color: "var(--text-gray)" }}>
            <User size={16} />
            <span>{user.name || user.email}</span>
          </div>
          
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="btn btn-secondary"
            style={{ fontSize: "0.85rem", padding: "8px 16px", display: "flex", alignItems: "center", gap: "6px" }}
          >
            <LogOut size={14} /> Log Out
          </button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
        
        {/* Banner Section */}
        <div
          className="glass-card"
          style={{
            background: "var(--gradient-dark)",
            borderColor: "rgba(139, 92, 246, 0.25)",
            padding: "40px 30px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "25px",
          }}
        >
          <div>
            <h1 style={{ fontSize: "2rem", marginBottom: "8px" }}>Welcome Back, Explorer!</h1>
            <p style={{ color: "var(--text-gray)", maxWidth: "550px" }}>
              Explore your past agent-researched plans or launch a new search query to let the multi-agent network construct your next itinerary.
            </p>
          </div>
          <Link href="/plan-trip" className="btn btn-primary" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Plus size={18} /> Plan a New Trip
          </Link>
        </div>

        {/* Main Columns */}
        {trips.length === 0 ? (
          <div
            className="glass-card flex-center"
            style={{ flexDirection: "column", gap: "20px", padding: "60px 20px", textAlign: "center" }}
          >
            <Compass size={48} style={{ color: "var(--text-muted)", opacity: 0.5 }} />
            <h3 style={{ fontSize: "1.25rem", color: "var(--text-white)" }}>No Trips Saved Yet</h3>
            <p style={{ color: "var(--text-muted)", maxWidth: "350px" }}>
              You don't have any travel plans saved yet. Get started by planning your first journey!
            </p>
            <Link href="/plan-trip" className="btn btn-primary">
              Launch Trip Planner
            </Link>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "30px" }}>
            {/* Desktop Side-by-Side (Custom CSS Layout wrapper) */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                alignItems: "start",
                gap: "30px",
              }}
            >
              {/* Left Column: Trips List */}
              <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                <h2 style={{ fontSize: "1.2rem", color: "var(--text-white)", marginBottom: "5px" }}>
                  Your Finalized Travel Plans
                </h2>
                
                {trips.map((trip) => {
                  const isSelected = trip.id === selectedTripId;
                  return (
                    <div
                      key={trip.id}
                      className="glass-card"
                      onClick={() => setSelectedTripId(trip.id)}
                      style={{
                        cursor: "pointer",
                        background: isSelected ? "var(--bg-card-hover)" : "var(--bg-card)",
                        borderColor: isSelected ? "var(--secondary-teal)" : "var(--border-color)",
                        boxShadow: isSelected ? "0 0 15px var(--secondary-teal-glow)" : "none",
                        transition: "var(--transition-smooth)",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                        <div>
                          <h3
                            style={{
                              fontSize: "1.15rem",
                              color: "var(--text-white)",
                              marginBottom: "6px",
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                            }}
                          >
                            <MapPin size={16} style={{ color: "var(--primary-purple)" }} /> {trip.destination}
                          </h3>
                          
                          <p style={{ fontSize: "0.85rem", color: "var(--text-gray)", display: "flex", alignItems: "center", gap: "6px", marginBottom: "12px" }}>
                            <Calendar size={14} /> {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                          </p>
                        </div>

                        <span
                          style={{
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            padding: "4px 8px",
                            borderRadius: "10px",
                            background: "rgba(20, 184, 166, 0.15)",
                            color: "var(--secondary-teal)",
                            border: "1.5px solid var(--secondary-teal)",
                          }}
                        >
                          {trip.status}
                        </span>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          borderTop: "1px solid rgba(255,255,255,0.05)",
                          paddingTop: "12px",
                          fontSize: "0.85rem",
                        }}
                      >
                        <span style={{ color: "var(--text-muted)" }}>
                          Budget: <strong style={{ color: "var(--text-white)" }}>${trip.budget}</strong>
                        </span>
                        <span style={{ color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                          Est. Cost: <strong style={{ color: "var(--secondary-teal)" }}>${trip.totalEstimatedCost.toFixed(2)}</strong>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Detailed Timeline Review */}
              <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                {selectedTrip ? (
                  <>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "5px" }}>
                      <h2 style={{ fontSize: "1.2rem", color: "var(--text-white)" }}>
                        Timeline: {selectedTrip.destination}
                      </h2>
                    </div>
                    
                    <div className="glass-card" style={{ background: "rgba(22, 17, 34, 0.1)", padding: "10px" }}>
                      <div style={{ marginBottom: "20px", borderBottom: "1px solid var(--border-color)", paddingBottom: "15px" }}>
                        <span className="input-label" style={{ fontSize: "0.75rem" }}>Travel Preferences</span>
                        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontStyle: "italic" }}>
                          {selectedTrip.preferences || "No specific preferences recorded."}
                        </p>
                      </div>
                      
                      <Timeline itinerary={selectedTrip.itinerary} />
                    </div>
                  </>
                ) : (
                  <div className="glass-card flex-center" style={{ height: "300px", color: "var(--text-muted)" }}>
                    <p>Select a trip plan on the left to review its timeline details.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
