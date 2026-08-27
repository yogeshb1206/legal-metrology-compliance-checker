"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getProcessingStatus, getCurrentScanSession } from "@/services";

export default function ProcessingPage() {
  const router = useRouter();
  const [completedSteps, setCompletedSteps] = useState<string[]>([
    "Image uploaded",
    "Image quality checked",
    "Text extracted",
    "Declarations detected",
  ]);
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let timer: NodeJS.Timeout;

    const initProcessing = async () => {
      const session = getCurrentScanSession();
      if (!session) {
        if (isMounted) setHasSession(false);
        return;
      }
      if (isMounted) setHasSession(true);

      try {
        const status = await getProcessingStatus(session.inspectionId);
        if (!isMounted) return;
        if (status.completedSteps) {
          setCompletedSteps(status.completedSteps);
        }
        timer = setTimeout(() => {
          if (isMounted) {
            router.push("/analysis");
          }
        }, 2500);
      } catch (err) {
        if (!isMounted) return;
        console.error("Processing status error:", err);
        setErrorMsg("Failed to process inspection. Please try again.");
      }
    };

    initProcessing();

    return () => {
      isMounted = false;
      if (timer) clearTimeout(timer);
    };
  }, [router]);

  if (hasSession === false) {
    return (
      <main className="h-screen w-full flex items-center justify-center p-6 bg-surface font-sans">
        <div className="w-full max-w-[480px] bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-md p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-error-container/60 text-on-error-container flex items-center justify-center mx-auto mb-4 border border-error/20">
            <span className="material-symbols-outlined text-[32px] text-error">info</span>
          </div>
          <h1 className="text-xl font-bold text-on-surface mb-2 tracking-tight">No Active Inspection</h1>
          <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">
            No inspection scan was found. Please select or capture a product image on the Scan page to begin analysis.
          </p>
          <button
            type="button"
            onClick={() => router.push("/scan")}
            className="w-full py-3 px-6 bg-primary-container text-on-primary font-semibold text-sm rounded-xl hover:bg-primary transition-all shadow-sm cursor-pointer active:scale-[0.99]"
          >
            Go to Scan Product
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="h-screen w-full flex items-center justify-center p-6 bg-surface font-sans">
      <div className="w-full max-w-[480px] bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-md p-8">
        <div className="mb-8 text-center">
          <div className="w-12 h-12 bg-primary-container/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-3">
            <span className="material-symbols-outlined text-[28px] animate-spin">
              settings
            </span>
          </div>
          <h1 className="text-xl font-bold text-on-surface mb-1.5 tracking-tight">Processing Package Scan</h1>
          <p className="text-xs font-medium text-on-surface-variant">LegalCheck engine is running OCR &amp; compliance rules.</p>
        </div>

        {errorMsg ? (
          <div className="mb-6 p-4 rounded-xl bg-error-container/80 text-on-error-container border border-error/30 text-center shadow-xs">
            <p className="text-sm font-semibold">{errorMsg}</p>
            <button
              type="button"
              onClick={() => router.push("/scan")}
              className="mt-3 text-xs font-semibold text-error hover:underline cursor-pointer"
            >
              Return to Scan Page
            </button>
          </div>
        ) : (
          <div className="relative pl-3 space-y-4 my-2">
            <div className="absolute left-[1.35rem] top-3 bottom-3 w-0.5 bg-outline-variant/60" />
            {completedSteps.map((step) => (
              <div key={step} className="relative flex items-center gap-3.5">
                <div className="w-7 h-7 rounded-full bg-emerald-50 border border-emerald-300 flex items-center justify-center z-10 shrink-0 text-emerald-600 shadow-xs">
                  <span className="material-symbols-outlined text-[16px] font-bold">check</span>
                </div>
                <span className="text-xs font-semibold text-on-surface">{step}</span>
              </div>
            ))}
            <div className="relative flex items-center gap-3.5">
              <div className="w-7 h-7 rounded-full bg-primary-container flex items-center justify-center z-10 shrink-0 pulse-ring">
                <div className="w-2 h-2 rounded-full bg-on-primary" />
              </div>
              <span className="text-xs font-bold text-primary">Checking LMPC rule compliance</span>
            </div>
            <div className="relative flex items-center gap-3.5 opacity-60">
              <div className="w-7 h-7 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center z-10 shrink-0" />
              <span className="text-xs font-medium text-outline">Generating compliance report</span>
            </div>
          </div>
        )}

        <div className="mt-8 pt-4 border-t border-outline-variant/50 text-center flex items-center justify-center gap-2 text-on-surface-variant">
          <span className="material-symbols-outlined text-[16px] text-primary">info</span>
          <p className="text-xs font-medium">Processing completes automatically. Do not close this window.</p>
        </div>
      </div>
    </main>
  );
}


