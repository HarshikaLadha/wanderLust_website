"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Compass, Mail, Lock, User as UserIcon, RefreshCw, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState<boolean>(false);
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      if (isRegister) {
        // Sign up request
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to register account");
        }

        // Auto login on successful registration
        const loginRes = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });

        if (loginRes?.error) {
          throw new Error(loginRes.error);
        }

        router.push("/dashboard");
      } else {
        // Sign in request
        const loginRes = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });

        if (loginRes?.error) {
          throw new Error(loginRes.error === "CredentialsSignin" ? "Invalid email or password" : loginRes.error);
        }

        router.push("/dashboard");
      }
    } catch (err: any) {
      console.error("Auth action failed:", err);
      setErrorMsg(err.message || "An authentication error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", padding: "20px" }}>
      <div style={{ width: "100%", maxWidth: "420px", display: "flex", flexDirection: "column", gap: "30px" }}>
        
        {/* Logo */}
        <div style={{ textAlign: "center" }}>
          <div className="flex-center" style={{ gap: "10px", marginBottom: "10px" }}>
            <Compass className="glow-text animate-pulse" size={40} style={{ color: "var(--primary-purple)" }} />
            <h1 style={{ fontSize: "2rem", fontWeight: 800 }}>Wanderlust AI</h1>
          </div>
          <p style={{ color: "var(--text-gray)", fontSize: "0.95rem" }}>
            {isRegister ? "Join the intelligent agent travel network" : "Sign in to access your AI travel planner"}
          </p>
        </div>

        {errorMsg && (
          <div className="glass-card" style={{ borderColor: "#ef4444", background: "rgba(239, 68, 68, 0.05)", padding: "12px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#ef4444", fontSize: "0.9rem" }}>
              <AlertTriangle size={16} />
              <span>{errorMsg}</span>
            </div>
          </div>
        )}

        {/* Card Form */}
        <form className="glass-card" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <h2 style={{ fontSize: "1.25rem", marginBottom: "5px" }}>
            {isRegister ? "Create Account" : "Welcome Back"}
          </h2>

          {isRegister && (
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label className="input-label">Full Name</label>
              <div style={{ position: "relative" }}>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  style={{ paddingLeft: "35px" }}
                />
                <UserIcon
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
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label className="input-label">Email Address</label>
            <div style={{ position: "relative" }}>
              <input
                type="email"
                className="input-field"
                placeholder="e.g. user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ paddingLeft: "35px" }}
              />
              <Mail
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
            <label className="input-label">Password</label>
            <div style={{ position: "relative" }}>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingLeft: "35px" }}
              />
              <Lock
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

          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "10px" }} disabled={loading}>
            {loading ? (
              <RefreshCw className="animate-spin" size={18} />
            ) : isRegister ? (
              "Sign Up"
            ) : (
              "Sign In"
            )}
          </button>

          <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "15px", textAlign: "center", fontSize: "0.85rem" }}>
            <span style={{ color: "var(--text-muted)" }}>
              {isRegister ? "Already have an account? " : "New to Wanderlust AI? "}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsRegister((prev) => !prev);
                setErrorMsg("");
              }}
              style={{
                background: "none",
                border: "none",
                color: "var(--secondary-teal)",
                fontWeight: 600,
                cursor: "pointer",
                padding: 0,
              }}
            >
              {isRegister ? "Sign In" : "Create an Account"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
