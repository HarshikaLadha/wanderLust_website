"use client";

import React from "react";
import { motion } from "framer-motion";
import { Plane, Bed, Utensils, Compass, Calendar } from "lucide-react";

export interface Activity {
  time: string;
  type: "flight" | "hotel" | "restaurant" | "attraction";
  description: string;
  cost?: number;
}

export interface Day {
  day: number;
  title: string;
  summary: string;
  activities: Activity[];
}

interface TimelineProps {
  itinerary: string | Day[];
}

export default function Timeline({ itinerary }: TimelineProps) {
  let days: Day[] = [];

  try {
    if (typeof itinerary === "string") {
      days = JSON.parse(itinerary);
    } else if (Array.isArray(itinerary)) {
      days = itinerary;
    }
  } catch (error) {
    console.error("Failed to parse itinerary in Timeline:", error);
    return (
      <div className="glass-card" style={{ textAlign: "center", color: "var(--text-muted)" }}>
        <p>Invalid itinerary format. Could not load timeline.</p>
      </div>
    );
  }

  if (!days || days.length === 0) {
    return (
      <div className="glass-card" style={{ textAlign: "center", color: "var(--text-muted)" }}>
        <p>No itinerary activities to show.</p>
      </div>
    );
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "flight":
        return <Plane size={18} style={{ color: "var(--accent-fuchsia)" }} />;
      case "hotel":
        return <Bed size={18} style={{ color: "var(--primary-purple)" }} />;
      case "restaurant":
        return <Utensils size={18} style={{ color: "var(--accent-pink)" }} />;
      case "attraction":
      default:
        return <Compass size={18} style={{ color: "var(--secondary-teal)" }} />;
    }
  };

  const getActivityColorClass = (type: string) => {
    switch (type) {
      case "flight":
        return "rgba(217, 70, 239, 0.15)";
      case "hotel":
        return "rgba(139, 92, 246, 0.15)";
      case "restaurant":
        return "rgba(236, 72, 153, 0.15)";
      case "attraction":
      default:
        return "rgba(20, 184, 166, 0.15)";
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "40px",
        padding: "10px 0",
        maxWidth: "800px",
        margin: "0 auto",
      }}
    >
      {days.map((day, dayIdx) => (
        <motion.div
          key={`day-${day.day}-${dayIdx}`}
          variants={itemVariants}
          className="glass-card"
          style={{
            background: "rgba(22, 17, 34, 0.4)",
            borderLeft: "4px solid var(--primary-purple)",
          }}
        >
          {/* Day Title and Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "12px",
            }}
          >
            <div
              className="flex-center"
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "50%",
                background: "var(--gradient-primary)",
                color: "#fff",
                fontWeight: "bold",
                boxShadow: "0 0 15px var(--primary-purple-glow)",
              }}
            >
              D{day.day}
            </div>
            <div>
              <h3 style={{ fontSize: "1.25rem", color: "var(--text-white)" }}>
                {day.title}
              </h3>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                <Calendar size={12} /> Summary of the Day
              </p>
            </div>
          </div>

          <p style={{ fontSize: "0.95rem", color: "var(--text-gray)", marginBottom: "20px", fontStyle: "italic" }}>
            {day.summary}
          </p>

          {/* Activities Timeline */}
          <div
            style={{
              position: "relative",
              paddingLeft: "24px",
              borderLeft: "2px dashed rgba(139, 92, 246, 0.2)",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              marginLeft: "20px",
            }}
          >
            {day.activities.map((act, actIdx) => (
              <div
                key={`act-${actIdx}`}
                style={{
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                }}
              >
                {/* Timeline Node Point */}
                <div
                  className="flex-center"
                  style={{
                    position: "absolute",
                    left: "-35px",
                    top: "2px",
                    width: "22px",
                    height: "22px",
                    borderRadius: "50%",
                    background: getActivityColorClass(act.type),
                    border: `1.5px solid ${
                      act.type === "flight"
                        ? "var(--accent-fuchsia)"
                        : act.type === "hotel"
                        ? "var(--primary-purple)"
                        : act.type === "restaurant"
                        ? "var(--accent-pink)"
                        : "var(--secondary-teal)"
                    }`,
                    boxShadow: "0 0 8px rgba(0,0,0,0.5)",
                  }}
                >
                  {getActivityIcon(act.type)}
                </div>

                {/* Activity Content */}
                <div
                  style={{
                    background: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid rgba(255, 255, 255, 0.04)",
                    borderRadius: "var(--radius-md)",
                    padding: "12px 16px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "10px",
                      marginBottom: "6px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        color: "var(--secondary-teal)",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                      }}
                    >
                      {act.time}
                    </span>
                    {act.cost !== undefined && act.cost > 0 && (
                      <span
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 600,
                          color: "var(--text-white)",
                          background: "rgba(20, 184, 166, 0.15)",
                          padding: "2px 8px",
                          borderRadius: "10px",
                          border: "1.5px solid var(--secondary-teal)",
                        }}
                      >
                        ${act.cost.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: "0.9rem", color: "var(--text-gray)", lineHeight: "1.4" }}>
                    {act.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
