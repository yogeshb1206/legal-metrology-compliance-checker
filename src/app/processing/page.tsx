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
      <main className="h-screen w-full flex items-center justify-center p-gutter bg-surface">
        <div className="w-full max-w-[500px] bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg p-gutter text-center">
          <div className="w-16 h-16 rounded-full bg-error-container text-on-error-container flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-[32px]">info</span>
          </div>
          <h1 className="text-xl font-semibold text-on-surface mb-2">No Active Inspection</h1>
          <p className="text-sm text-on-surface-variant mb-6">
            No inspection scan was found. Please select or capture a product image on the Scan page to begin analysis.
          </p>
          <button
            type="button"
            onClick={() => router.push("/scan")}
            className="w-full py-3 px-6 bg-primary-container text-on-primary font-medium text-sm rounded-lg hover:opacity-90 transition-all shadow-sm cursor-pointer"
          >
            Go to Scan Product
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="h-screen w-full flex items-center justify-center p-gutter bg-surface">
      <div className="w-full max-w-[500px] bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg p-gutter">
        <div className="mb-gutter text-center">
          <h1 className="text-xl font-semibold text-on-surface mb-2">Processing Document</h1>
          <p className="text-sm text-on-surface-variant">LegalCheck is analyzing your compliance upload.</p>
        </div>

        {errorMsg ? (
          <div className="mb-6 p-4 rounded-xl bg-error-container text-on-error-container border border-error/20 text-center">
            <p className="text-sm font-semibold">{errorMsg}</p>
            <button
              type="button"
              onClick={() => router.push("/scan")}
              className="mt-3 text-xs font-semibold underline cursor-pointer"
            >
              Return to Scan Page
            </button>
          </div>
        ) : (
          <div className="relative pl-4 space-y-stack_md">
            <div className="absolute left-[1.4rem] top-4 bottom-4 w-px bg-outline-variant" />
            {completedSteps.map((step) => (
              <div key={step} className="relative flex items-center gap-stack_md">
                <div className="w-8 h-8 rounded-full bg-[#ecfdf5] border border-[#10b981] flex items-center justify-center z-10 shrink-0">
                  <span className="material-symbols-outlined text-[#10b981] text-lg fill">check</span>
                </div>
                <span className="text-sm font-medium text-on-surface">{step}</span>
              </div>
            ))}
            <div className="relative flex items-center gap-stack_md">
              <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center z-10 shrink-0 pulse-ring">
                <div className="w-2 h-2 rounded-full bg-on-primary" />
              </div>
              <span className="text-sm text-primary font-bold">Checking compliance</span>
            </div>
            <div className="relative flex items-center gap-stack_md">
              <div className="w-8 h-8 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center z-10 shrink-0" />
              <span className="text-sm text-outline">Generating report</span>
            </div>
          </div>
        )}

        <div className="mt-gutter pt-stack_md border-t border-outline-variant text-center flex items-center justify-center gap-2 text-on-surface-variant">
          <span className="material-symbols-outlined text-sm">info</span>
          <p className="text-xs">This usually takes a few seconds. Do not close this window.</p>
        </div>
      </div>
    </main>
  );
}

