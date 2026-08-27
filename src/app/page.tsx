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
  const [showPassword, setShowPassword] = useState(false);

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
    <div className="flex w-full min-h-screen bg-background font-sans">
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
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-surface-bright/10 backdrop-blur-md flex items-center justify-center border border-surface-bright/20 shadow-sm">
              <span className="material-symbols-outlined text-on-primary text-2xl fill">
                account_balance
              </span>
            </div>
            <h1 className="text-3xl font-bold text-on-primary tracking-tight">
              LegalCheck
            </h1>
          </div>
          <p className="text-lg text-primary-fixed max-w-md font-medium leading-snug">
            Legal Metrology Compliance Inspection System
          </p>
        </div>

        <div className="relative z-10 flex-1 flex items-center justify-center -ml-12 mt-8">
          <div className="relative w-80 h-80">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-primary-container/60 backdrop-blur-md border border-primary-fixed-dim/30 p-6 rounded-2xl shadow-2xl transform -rotate-6 transition-transform hover:rotate-0 duration-300">
              <span className="material-symbols-outlined text-7xl text-primary-fixed thin-icon">
                description
              </span>
            </div>
            <div className="absolute bottom-8 right-0 bg-primary-container/60 backdrop-blur-md border border-primary-fixed-dim/30 p-5 rounded-2xl shadow-2xl transform rotate-12 z-20 transition-transform hover:rotate-6 duration-300">
              <span className="material-symbols-outlined text-6xl text-surface-bright thin-icon">
                shield
              </span>
            </div>
            <div className="absolute bottom-16 left-0 bg-primary p-4 rounded-full shadow-xl transform -rotate-12 z-30 flex items-center justify-center border border-primary-fixed-dim/20">
              <span className="material-symbols-outlined text-4xl text-secondary-fixed fill">
                check_circle
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 pb-4 text-xs text-primary-fixed-dim font-medium opacity-80">
          &copy; 2026 Legal Metrology Authority. All rights reserved.
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center bg-surface-container-lowest p-6 md:p-12">
        <div className="w-full max-w-[400px]">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center text-on-primary">
              <span className="material-symbols-outlined text-xl fill">
                account_balance
              </span>
            </div>
            <span className="text-2xl font-bold text-primary-container tracking-tight">
              LegalCheck
            </span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-on-surface tracking-tight mb-1.5">
              Welcome back
            </h2>
            <p className="text-sm text-on-surface-variant">
              Sign in to access the inspection portal.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label
                className="block text-xs font-semibold uppercase tracking-wider text-on-surface mb-2"
                htmlFor="email"
              >
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline">
                  <span className="material-symbols-outlined text-xl">mail</span>
                </div>
                <input
                  className="block w-full pl-10 pr-3.5 py-2.5 border border-outline-variant rounded-xl text-on-surface bg-surface-container-lowest placeholder-outline focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 input-glow transition-all text-sm shadow-xs"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@agency.gov"
                  required
                  type="email"
                />
              </div>
            </div>

            <div>
              <label
                className="block text-xs font-semibold uppercase tracking-wider text-on-surface mb-2"
                htmlFor="password"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline">
                  <span className="material-symbols-outlined text-xl">lock</span>
                </div>
                <input
                  className="block w-full pl-10 pr-10 py-2.5 border border-outline-variant rounded-xl text-on-surface bg-surface-container-lowest placeholder-outline focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 input-glow transition-all text-sm shadow-xs"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  type={showPassword ? "text" : "password"}
                />
                <button
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-on-surface focus:outline-none cursor-pointer"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <span className="material-symbols-outlined text-xl">
                    {showPassword ? "visibility" : "visibility_off"}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center">
                <input
                  className="h-4 w-4 text-primary-container focus:ring-primary-container/30 border-outline-variant rounded bg-surface-container-lowest cursor-pointer"
                  id="remember-me"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  type="checkbox"
                />
                <label
                  className="ml-2 block text-xs font-medium text-on-surface-variant cursor-pointer select-none"
                  htmlFor="remember-me"
                >
                  Remember me
                </label>
              </div>
              <a
                className="text-xs font-medium text-primary-container hover:text-primary transition-colors hover:underline"
                href="#"
              >
                Forgot password?
              </a>
            </div>

            <div className="pt-3">
              <button
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl shadow-sm text-sm font-semibold text-on-primary bg-primary-container hover:bg-primary transition-all duration-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                type="submit"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                    <span>SIGNING IN...</span>
                  </>
                ) : (
                  <>
                    <span>SIGN IN</span>
                    <span className="material-symbols-outlined text-[18px]">
                      arrow_forward
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-10 text-center border-t border-outline-variant/40 pt-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant/60 text-outline text-xs">
              <span className="material-symbols-outlined text-[16px]">info</span>
              <span>Authorized Personnel Only</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

