"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/services";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("inspector@agency.gov");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Call mock auth service function (will be replaced by Member 6 backend API)
      await login({ email, password, rememberMe });
      router.push("/dashboard");
    } catch (error) {
      console.error("Login failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen">
      <div className="hidden lg:flex w-1/2 bg-primary-container relative overflow-hidden flex-col justify-between p-12">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="relative z-10 pt-8">
          <div className="flex items-center gap-3 mb-8">
            <span className="material-symbols-outlined text-on-primary text-4xl fill">
              account_balance
            </span>
            <h1 className="text-4xl font-bold text-on-primary tracking-tight">
              LegalCheck
            </h1>
          </div>
          <p className="text-xl text-primary-fixed max-w-md">
            Legal Metrology Compliance Inspection System
          </p>
        </div>
        <div className="relative z-10 flex-1 flex items-center justify-center -ml-12 mt-12">
          <div className="relative w-80 h-80">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-primary-container/50 backdrop-blur border border-primary-fixed-dim/30 p-6 rounded-2xl shadow-2xl transform -rotate-6">
              <span className="material-symbols-outlined text-8xl text-primary-fixed thin-icon">
                description
              </span>
            </div>
            <div className="absolute bottom-8 right-0 bg-primary-container/50 backdrop-blur border border-primary-fixed-dim/30 p-5 rounded-2xl shadow-2xl transform rotate-12 z-20">
              <span className="material-symbols-outlined text-7xl text-surface-bright thin-icon">
                shield
              </span>
            </div>
            <div className="absolute bottom-16 left-0 bg-primary p-4 rounded-full shadow-xl transform -rotate-12 z-30 flex items-center justify-center">
              <span className="material-symbols-outlined text-5xl text-secondary-fixed fill">
                check_circle
              </span>
            </div>
          </div>
        </div>
        <div className="relative z-10 pb-8 text-primary-fixed-dim font-medium opacity-80">
          © 2026 Legal Metrology Authority. All rights reserved.
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center bg-surface-container-lowest p-margin_mobile md:p-margin_desktop">
        <div className="w-full max-w-[400px]">
          <div className="lg:hidden flex items-center gap-2 mb-12">
            <span className="material-symbols-outlined text-primary-container text-3xl fill">
              account_balance
            </span>
            <span className="text-2xl font-bold text-primary-container tracking-tight">
              LegalCheck
            </span>
          </div>
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-on-surface mb-2">Welcome back</h2>
            <p className="text-base text-on-surface-variant">
              Sign in to access the inspection portal.
            </p>
          </div>
          <form
            className="space-y-6"
            onSubmit={handleSubmit}
          >
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5" htmlFor="email">
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline text-xl">mail</span>
                </div>
                <input
                  className="block w-full pl-10 pr-3 py-2 border border-outline-variant rounded-lg text-on-surface bg-surface-container-lowest placeholder-outline focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container input-glow transition-all h-[40px] text-sm"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  type="email"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline text-xl">lock</span>
                </div>
                <input
                  className="block w-full pl-10 pr-10 py-2 border border-outline-variant rounded-lg text-on-surface bg-surface-container-lowest placeholder-outline focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container input-glow transition-all h-[40px] text-sm"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  type="password"
                />
                <button
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-outline hover:text-on-surface focus:outline-none"
                  type="button"
                >
                  <span className="material-symbols-outlined text-xl">visibility_off</span>
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center">
                <input
                  className="h-4 w-4 text-primary-container focus:ring-primary-container border-outline-variant rounded bg-surface-container-lowest"
                  id="remember-me"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  type="checkbox"
                />
                <label className="ml-2 block text-sm text-on-surface-variant" htmlFor="remember-me">
                  Remember me
                </label>
              </div>
              <a
                className="text-sm text-primary-container hover:text-primary transition-colors hover:underline"
                href="#"
              >
                Forgot password?
              </a>
            </div>
            <div className="pt-2">
              <button
                disabled={isSubmitting}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-on-primary bg-primary-container hover:bg-primary transition-colors disabled:opacity-50"
                type="submit"
              >
                {isSubmitting ? "SIGNING IN..." : "LOGIN"}
              </button>
            </div>
          </form>
          <div className="mt-12 text-center border-t border-outline-variant/50 pt-8">
            <span className="material-symbols-outlined text-outline text-xl block mb-2">info</span>
            <p className="text-xs text-outline max-w-xs mx-auto">
              Access restricted to authorized inspectors, reviewers, and administrators.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
