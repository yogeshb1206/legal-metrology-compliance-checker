"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getProcessingStatus } from "@/services";

export default function ProcessingPage() {
  const router = useRouter();
  const [completedSteps, setCompletedSteps] = useState<string[]>([
    "Image uploaded",
    "Image quality checked",
    "Text extracted",
    "Declarations detected",
  ]);

  useEffect(() => {
    // Fetch processing status via mock service (will be replaced by Member 6 backend API polling/WebSocket)
    getProcessingStatus().then((status) => {
      if (status.completedSteps) {
        setCompletedSteps(status.completedSteps);
      }
    });

    const timer = setTimeout(() => router.push("/analysis"), 3000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <main className="h-screen w-full flex items-center justify-center p-gutter bg-surface">
      <div className="w-full max-w-[500px] bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg p-gutter">
        <div className="mb-gutter text-center">
          <h1 className="text-xl font-semibold text-on-surface mb-2">Processing Document</h1>
          <p className="text-sm text-on-surface-variant">LegalCheck is analyzing your compliance upload.</p>
        </div>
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
        <div className="mt-gutter pt-stack_md border-t border-outline-variant text-center flex items-center justify-center gap-2 text-on-surface-variant">
          <span className="material-symbols-outlined text-sm">info</span>
          <p className="text-xs">This usually takes a few seconds. Do not close this window.</p>
        </div>
      </div>
    </main>
  );
}
