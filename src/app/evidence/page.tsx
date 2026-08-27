"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SideNavBar from "@/components/SideNavBar";
import TopNavBar from "@/components/TopNavBar";
import { getEvidenceData } from "@/services";
import { EvidenceData } from "@/types";

export default function EvidencePage() {
  const router = useRouter();
  const [evidence, setEvidence] = useState<EvidenceData | null>(null);

  useEffect(() => {
    // Fetch evidence details via mock service (will be replaced by Member 6 backend API)
    getEvidenceData().then((res) => setEvidence(res));
  }, []);

  const productName = evidence?.productName || "AlphaMed Syringe 5ml";
  const region = evidence?.evidenceRegion || {
    top: "60%",
    left: "45%",
    width: "25%",
    height: "15%",
    label: "MRP REGION",
    confidence: "94%",
  };
  const violation = evidence?.violationDetails || {
    title: "MRP declaration could not be verified",
    severity: "HIGH",
    confidence: "94%",
    description: "The extracted MRP value 'Rs. 45.00' was detected, but the mandatory suffix 'Inclusive of all taxes' is missing.",
    actionRequired: "Inspector verification required",
  };

  return (
    <div className="flex h-full w-full bg-background font-sans">
      <SideNavBar active="scan" />
      <div className="flex-1 ml-[240px] flex flex-col h-screen">
        <TopNavBar title={`Evidence — ${productName}`} />
        <main className="mt-[64px] p-6 lg:p-8 flex-1 overflow-hidden bg-surface-container-lowest">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 xl:grid-cols-12 gap-6 h-full pb-6">
            <div className="xl:col-span-7 flex flex-col h-full">
              <div className="bg-surface border border-outline-variant rounded-2xl flex-1 flex flex-col overflow-hidden shadow-xs">
                <div className="bg-surface-bright px-5 py-3 border-b border-outline-variant flex justify-between items-center">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-secondary">
                    Cropped Evidence Image
                  </h3>
                  <div className="flex items-center gap-1.5 bg-surface-container px-2 py-1 rounded-xl border border-outline-variant/60">
                    <button type="button" aria-label="Zoom in" className="p-1 hover:bg-surface-container-high rounded text-on-surface-variant cursor-pointer">
                      <span className="material-symbols-outlined text-[18px]">zoom_in</span>
                    </button>
                    <button type="button" aria-label="Zoom out" className="p-1 hover:bg-surface-container-high rounded text-on-surface-variant cursor-pointer">
                      <span className="material-symbols-outlined text-[18px]">zoom_out</span>
                    </button>
                  </div>
                </div>
                <div className="flex-1 bg-inverse-surface relative overflow-hidden flex items-center justify-center p-6 shadow-inner">
                  <div className="relative w-full max-w-2xl aspect-[4/3] bg-surface-container-highest rounded-xl flex items-center justify-center border border-outline-variant/40 overflow-hidden shadow-md">
                    <span className="text-on-surface-variant text-sm font-medium">Product packaging image</span>
                    <div
                      className="absolute border-2 border-error bg-error/15 rounded-lg shadow-sm"
                      style={{
                        top: region.top,
                        left: region.left,
                        width: region.width,
                        height: region.height,
                      }}
                    >
                      <div className="absolute -top-3.5 -right-3.5 w-7 h-7 bg-error rounded-full flex items-center justify-center text-on-error shadow-sm ring-2 ring-surface">
                        <span className="material-symbols-outlined text-[16px] font-bold">priority_high</span>
                      </div>
                      <div className="absolute -top-7 left-0 bg-error text-on-error text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs uppercase tracking-wider">
                        {region.label} [{region.confidence}]
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="xl:col-span-5 flex flex-col h-full">
              <div className="bg-surface border border-outline-variant rounded-2xl flex-1 flex flex-col shadow-xs overflow-hidden">
                <div className="bg-surface-bright px-5 py-3 border-b border-outline-variant">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-secondary">
                    Violation Audit Details
                  </h3>
                </div>
                <div className="p-5 space-y-4 overflow-y-auto flex-1">
                  <div className="border border-error/30 bg-red-50/40 rounded-2xl p-5 shadow-xs">
                    <div className="flex justify-between items-start mb-3 gap-2">
                      <h4 className="text-sm font-bold text-on-surface leading-tight w-3/4">
                        {violation.title}
                      </h4>
                      <div className="flex gap-1.5 shrink-0">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-error border border-red-200">
                          {violation.severity}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-surface-container text-on-surface-variant border border-outline-variant/60">
                          {violation.confidence}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-on-surface-variant leading-relaxed mb-4 font-medium">
                      {violation.description}
                    </p>
                    <div className="bg-surface p-3.5 rounded-xl border border-outline-variant flex items-center justify-between shadow-xs">
                      <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">Action Required</span>
                      <span className="text-xs text-error font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">error</span>
                        {violation.actionRequired}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 border-t border-outline-variant bg-surface flex justify-end gap-3 mt-auto">
                  <button
                    type="button"
                    onClick={() => router.push("/result")}
                    className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-primary-container text-on-primary hover:bg-primary transition-all duration-200 flex items-center gap-2 shadow-sm cursor-pointer active:scale-[0.99]"
                  >
                    <span>BACK TO RESULT</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

