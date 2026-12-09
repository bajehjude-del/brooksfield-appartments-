"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { X, Mail, Lock, User as UserIcon, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { UserRole } from "@/types";

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, authModalMode, login, signup, switchRole } = useAuth();
  const [modeState, setModeState] = useState<{
    mode: "login" | "signup" | "forgot";
    resetSent: boolean;
  }>({ mode: authModalMode, resetSent: false });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>("guest");
  const [isLoading, setIsLoading] = useState(false);

  const mode = modeState.mode;
  const resetSent = modeState.resetSent;
  const setMode = (nextMode: "login" | "signup" | "forgot") =>
    setModeState((prev) => ({ ...prev, mode: nextMode }));
  const setResetSent = (nextValue: boolean) =>
    setModeState((prev) => ({ ...prev, resetSent: nextValue }));

  if (modeState.mode !== authModalMode) {
    setModeState({ mode: authModalMode, resetSent: false });
  }

  if (!isAuthModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      if (mode === "login") {
        login(email || "guest@brooksfieldapartments.com", role);
      } else if (mode === "signup") {
        signup(name || "New Explorer", email || "user@brooksfieldapartments.com", role);
      } else if (mode === "forgot") {
        setResetSent(true);
      }
    }, 400);
  };

  const handleQuickDemo = (demoRole: UserRole) => {
    switchRole(demoRole);
    closeAuthModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#EBEBEB] overflow-hidden">
        {/* CLOSE BUTTON */}
        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 p-2 rounded-full text-[#717171] hover:text-[#222222] hover:bg-[#f5f3ef] transition-colors z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* HEADER */}
        <div className="px-8 pt-8 pb-4 text-center">
          <div className="w-10 h-10 rounded-2xl bg-[#222222] text-[#FF385C] mx-auto flex items-center justify-center font-semibold text-xl font-bold mb-3 shadow-md">
            A
          </div>
          <h2 className="text-xl font-semibold text-[#222222]">
            {mode === "login" && "Welcome back to Brooksfield"}
            {mode === "signup" && "Create your Brooksfield account"}
            {mode === "forgot" && "Reset your password"}
          </h2>
          <p className="text-xs text-[#717171] mt-1">
            {mode === "login" && "Enter your credentials or choose a quick demo persona"}
            {mode === "signup" && "Join our global community of discerning travelers & hosts"}
            {mode === "forgot" && "We'll send you instructions to reset your password"}
          </p>
        </div>

        {/* QUICK DEMO PERSONAS PILLS */}
        <div className="px-8 py-3 bg-[#F7F7F7] border-y border-[#F7F7F7]">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#717171] uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#FF385C]" />
            Quick Demo Login (1-Click)
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemo("guest")}
              className="px-2.5 py-1.5 text-[11px] font-medium bg-white hover:bg-[#222222] hover:text-white border border-[#EBEBEB] rounded-xl transition-all text-center shadow-2xs"
            >
              Guest (Elena)
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo("host")}
              className="px-2.5 py-1.5 text-[11px] font-medium bg-white hover:bg-[#222222] hover:text-white border border-[#EBEBEB] rounded-xl transition-all text-center shadow-2xs"
            >
              Host (Alex)
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo("admin")}
              className="px-2.5 py-1.5 text-[11px] font-medium bg-white hover:bg-[#222222] hover:text-white border border-[#EBEBEB] rounded-xl transition-all text-center shadow-2xs"
            >
              Admin (Ops)
            </button>
          </div>
        </div>

        {/* FORM CONTENT */}
        <div className="p-8 pt-6">
          {resetSent ? (
            <div className="text-center py-4">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-[#222222] mb-1">Reset link dispatched</h3>
              <p className="text-xs text-[#717171] mb-5">
                Check your inbox at <span className="font-medium text-[#222222]">{email || "your email"}</span> for instructions.
              </p>
              <button
                onClick={() => setMode("login")}
                className="text-xs font-semibold text-[#222222] underline hover:text-[#FF385C]"
              >
                Back to Sign in
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <div>
                  <label className="block text-xs font-medium text-[#222222] mb-1.5">Full Name</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-[#B0B0B0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Julian Thorne"
                      required
                      className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222] transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#222222] mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#B0B0B0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222] transition-colors"
                  />
                </div>
              </div>

              {mode !== "forgot" && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-[#222222]">Password</label>
                    {mode === "login" && (
                      <button
                        type="button"
                        onClick={() => setMode("forgot")}
                        className="text-[11px] text-[#717171] hover:text-[#222222] transition-colors"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#B0B0B0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      required
                      className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222] transition-colors"
                    />
                  </div>
                </div>
              )}

              {mode === "signup" && (
                <div>
                  <label className="block text-xs font-medium text-[#222222] mb-1.5">Account Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole("guest")}
                      className={`py-2 text-xs rounded-xl font-medium border text-center transition-all ${
                        role === "guest"
                          ? "bg-[#222222] text-white border-[#222222]"
                          : "border-[#EBEBEB] text-[#717171] hover:bg-[#F7F7F7]"
                      }`}
                    >
                      Guest Explorer
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("host")}
                      className={`py-2 text-xs rounded-xl font-medium border text-center transition-all ${
                        role === "host"
                          ? "bg-[#222222] text-white border-[#222222]"
                          : "border-[#EBEBEB] text-[#717171] hover:bg-[#F7F7F7]"
                      }`}
                    >
                      Property Host
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 bg-[#222222] hover:bg-[#000000] text-white text-xs font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
              >
                {isLoading ? (
                  "Processing..."
                ) : (
                  <>
                    {mode === "login" && "Sign In"}
                    {mode === "signup" && "Create Account"}
                    {mode === "forgot" && "Send Reset Link"}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* TOGGLE MODES */}
          <div className="mt-6 text-center text-xs text-[#717171]">
            {mode === "login" ? (
              <p>
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className="font-semibold text-[#222222] hover:underline"
                >
                  Sign up
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="font-semibold text-[#222222] hover:underline"
                >
                  Sign in
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
