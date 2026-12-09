import React, { useState } from "react";
import {
  Radio,
  Terminal,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { signInWithEmail, signUpWithEmail } from "../supabaseClient";

interface AuthPageProps {
  onAuthSuccess: (session: Session | null) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg("Please enter both email and password.");
      return;
    }

    try {
      setSubmitting(true);
      if (mode === "signin") {
        const session = await signInWithEmail(email.trim(), password);
        onAuthSuccess(session);
      } else {
        const data = await signUpWithEmail(email.trim(), password);
        if (data?.session) {
          onAuthSuccess(data.session);
        } else {
          setInfoMsg(
            "Account created. Check your inbox to confirm your email before signing in."
          );
          setMode("signin");
        }
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Authentication failed. Please check your credentials.";
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030303] cyber-grid text-zinc-100 flex flex-col items-center justify-center px-4 py-12 font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="relative flex items-center justify-center w-14 h-14 rounded-xl bg-zinc-900 border border-cyan-500/40 shadow-[0_0_25px_rgba(0,245,255,0.2)] mb-4">
            <Radio className="w-7 h-7 text-cyan-400 animate-pulse-subtle" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-400" />
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold tracking-wider uppercase text-white font-mono">
              Trace<span className="text-cyan-400">Forge</span>
            </span>
            <span className="px-1.5 py-0.5 text-[10px] font-mono tracking-widest uppercase bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 rounded">
              v1.0
            </span>
          </div>
          <p className="text-xs text-zinc-400 font-mono tracking-tight flex items-center gap-1.5 mt-1.5">
            <Terminal className="w-3.5 h-3.5 text-cyan-500/70" />
            API SYNTHETICS & INCIDENT COMMAND
          </p>
        </div>

        {/* Auth Card */}
        <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/90 backdrop-blur-md p-6 sm:p-8 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/70 to-transparent" />

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-zinc-900/90 border border-zinc-800 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setErrorMsg(null);
              }}
              className={`py-2 rounded-md text-xs font-mono font-semibold tracking-wider uppercase transition ${
                mode === "signin"
                  ? "bg-zinc-800 text-cyan-400 border border-cyan-500/30 shadow-[0_0_12px_rgba(0,245,255,0.12)]"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`py-2 rounded-md text-xs font-mono font-semibold tracking-wider uppercase transition ${
                mode === "signup"
                  ? "bg-zinc-800 text-cyan-400 border border-cyan-500/30 shadow-[0_0_12px_rgba(0,245,255,0.12)]"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Sign Up
            </button>
          </div>

          <div className="mb-5">
            <h1 className="text-lg font-semibold text-white">
              {mode === "signin" ? "Operator Authentication" : "Create Operator Account"}
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              {mode === "signin"
                ? "Sign in with your Supabase credentials to access monitors and telemetry."
                : "Register a new Supabase account to authenticate against the TraceForge API."}
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-2.5 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operator@traceforge.dev"
                  className="w-full rounded-lg bg-zinc-900/90 border border-zinc-800 focus:border-cyan-500/60 focus:outline-none focus:ring-1 focus:ring-cyan-500/40 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg bg-zinc-900/90 border border-zinc-800 focus:border-cyan-500/60 focus:outline-none focus:ring-1 focus:ring-cyan-500/40 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/50 text-cyan-300 font-mono text-xs font-semibold uppercase tracking-wider py-2.5 px-4 transition shadow-[0_0_18px_rgba(0,245,255,0.15)] disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {mode === "signin" ? "Authenticating..." : "Creating Account..."}
                </>
              ) : (
                <>
                  {mode === "signin" ? "Authenticate Session" : "Register Account"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-500/70" />
              Supabase JWT Bearer Auth
            </span>
            <span>Spring Security OAuth2</span>
          </div>
        </div>
      </div>
    </div>
  );
};
