"use client";

import React, { useState } from "react";
import ThinkingAgentUI from "@/components/ThinkingAgentUI";
import { Compass, MapPin, DollarSign, Calendar, Sliders, ArrowRight, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function PlanTripClient() {
  const [step, setStep] = useState<number>(1);
  const [isPlanning, setIsPlanning] = useState<boolean>(false);

  // Form Fields
  const [origin, setOrigin] = useState<string>("");
  const [destination, setDestination] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [budget, setBudget] = useState<string>("");
  const [currency, setCurrency] = useState<string>("USD");
  const [preferences, setPreferences] = useState<string>("");

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep((prev) => prev + 1);
    } else {
      setIsPlanning(true);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setIsPlanning(false);
    setStep(1);
    setOrigin("");
    setDestination("");
    setStartDate("");
    setEndDate("");
    setBudget("");
    setPreferences("");
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "10px" }}>
              <MapPin size={22} style={{ color: "var(--primary-purple)" }} />
              <h3 style={{ fontSize: "1.2rem" }}>Step 1: Where are you traveling?</h3>
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label className="input-label">Origin Location</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. New York, USA"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                required
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label className="input-label">Destination Location</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Tokyo, Japan"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                required
              />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "10px" }}>
              <Calendar size={22} style={{ color: "var(--secondary-teal)" }} />
              <h3 style={{ fontSize: "1.2rem" }}>Step 2: Dates & Financials</h3>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label className="input-label">Start Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label className="input-label">End Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "15px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label className="input-label">Trip Budget</label>
                <div style={{ position: "relative" }}>
                  <input
                    type="number"
                    className="input-field"
                    placeholder="e.g. 3500"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    required
                    style={{ paddingLeft: "35px" }}
                  />
                  <DollarSign
                    size={16}
                    style={{
                      position: "absolute",
                      left: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--text-gray)",
                    }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label className="input-label">Currency</label>
                <select
                  className="input-field"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  style={{ background: "#120e1e" }}
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="JPY">JPY (¥)</option>
                </select>
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "10px" }}>
              <Sliders size={22} style={{ color: "var(--accent-fuchsia)" }} />
              <h3 style={{ fontSize: "1.2rem" }}>Step 3: Personalize Your Vibe</h3>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label className="input-label">Travel Preferences & Constraints</label>
              <textarea
                className="input-field"
                rows={5}
                placeholder="e.g. Vegetarian dining, historical sites, slow travel pace, prefer boutique hotels, skip extreme sports, art museums."
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
                style={{ resize: "vertical" }}
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const isStepValid = () => {
    if (step === 1) return origin.trim() !== "" && destination.trim() !== "";
    if (step === 2) return startDate !== "" && endDate !== "" && budget.trim() !== "";
    return true;
  };

  return (
    <div style={{ padding: "40px 20px", minHeight: "100vh", maxWidth: "1200px", margin: "0 auto" }}>
      
      {/* Navbar / Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "50px",
          borderBottom: "1px solid var(--border-color)",
          paddingBottom: "20px",
        }}
      >
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
          <Compass className="glow-text" size={32} style={{ color: "var(--primary-purple)" }} />
          <span style={{ fontSize: "1.5rem", fontWeight: 800, background: "var(--gradient-primary)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Wanderlust AI
          </span>
        </Link>
        <Link href="/dashboard" className="btn btn-secondary" style={{ fontSize: "0.85rem", padding: "8px 16px" }}>
          Dashboard
        </Link>
      </div>

      {!isPlanning ? (
        <div style={{ maxWidth: "600px", margin: "0 auto" }}>
          
          <div style={{ textAlign: "center", marginBottom: "40px" }}>
            <h1 style={{ marginBottom: "12px", fontSize: "2.75rem" }}>Plan a New Adventure</h1>
            <p style={{ color: "var(--text-gray)" }}>
              Customize your travel desires. Our deterministic multi-agent network will design your dream trip in parallel.
            </p>
          </div>

          {/* Stepper Indicators */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "30px",
              position: "relative",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "10%",
                right: "10%",
                height: "2px",
                background: "rgba(255, 255, 255, 0.05)",
                zIndex: 0,
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${((step - 1) / 2) * 100}%`,
                  background: "var(--gradient-primary)",
                  transition: "var(--transition-smooth)",
                }}
              />
            </div>
            {[1, 2, 3].map((num) => (
              <div
                key={num}
                className="flex-center"
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: step >= num ? "var(--gradient-primary)" : "var(--bg-dark)",
                  border: `2px solid ${step >= num ? "var(--primary-purple)" : "var(--border-color)"}`,
                  color: "#fff",
                  fontWeight: "bold",
                  fontSize: "0.9rem",
                  zIndex: 1,
                  boxShadow: step >= num ? "0 0 10px var(--primary-purple-glow)" : "none",
                  transition: "var(--transition-smooth)",
                }}
              >
                {num}
              </div>
            ))}
          </div>

          {/* Wizard Form Card */}
          <form className="glass-card" onSubmit={handleNext}>
            {renderStepContent()}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "30px",
                borderTop: "1px solid var(--border-color)",
                paddingTop: "20px",
              }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleBack}
                disabled={step === 1}
                style={{ opacity: step === 1 ? 0.3 : 1 }}
              >
                <ArrowLeft size={16} /> Back
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={!isStepValid()}
                style={{ opacity: !isStepValid() ? 0.5 : 1 }}
              >
                {step === 3 ? "Generate Plan" : "Continue"} <ArrowRight size={16} />
              </button>
            </div>
          </form>

        </div>
      ) : (
        /* Thinking Terminal SSE UI */
        <ThinkingAgentUI
          origin={origin}
          destination={destination}
          startDate={startDate}
          endDate={endDate}
          budget={budget}
          preferences={preferences}
          onReset={handleReset}
        />
      )}
    </div>
  );
}
