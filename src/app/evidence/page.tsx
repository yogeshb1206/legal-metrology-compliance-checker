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
    <div className="flex h-full w-full">
      <SideNavBar active="scan" />
      <div className="flex-1 ml-[240px] flex flex-col h-screen">
        <TopNavBar title={`Evidence — ${productName}`} />
        <main className="mt-[64px] p-margin_desktop flex-1 overflow-hidden bg-[#F8FAFC]">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 xl:grid-cols-12 gap-gutter h-full pb-8">
            <div className="xl:col-span-7 flex flex-col h-full">
              <div className="bg-white border border-outline-variant rounded-lg flex-1 flex flex-col overflow-hidden shadow-sm">
                <div className="bg-surface-container-low px-4 py-2 border-b border-outline-variant flex justify-between items-center">
                  <h3 className="text-xs uppercase tracking-wider text-secondary">Evidence Image</h3>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-outline">zoom_in</span>
                    <span className="material-symbols-outlined text-outline">zoom_out</span>
                  </div>
                </div>
                <div className="flex-1 bg-inverse-surface relative overflow-hidden flex items-center justify-center p-4">
                  <div className="relative w-full max-w-2xl aspect-[4/3] bg-surface-container-highest flex items-center justify-center">
                    <span className="text-on-surface-variant text-sm">Product packaging image</span>
                    <div
                      className="absolute border-2 border-error bg-error/10"
                      style={{
                        top: region.top,
                        left: region.left,
                        width: region.width,
                        height: region.height,
                      }}
                    >
                      <div className="absolute -top-3 -right-3 w-6 h-6 bg-error rounded-full flex items-center justify-center text-on-error shadow-sm ring-2 ring-white">
                        <span className="material-symbols-outlined text-[14px]">priority_high</span>
                      </div>
                      <div className="absolute -top-6 left-0 bg-error text-on-error text-[10px] px-1 py-0.5">
                        {region.label} [{region.confidence}]
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="xl:col-span-5 flex flex-col h-full">
              <div className="bg-white border border-outline-variant rounded-lg flex-1 flex flex-col shadow-sm">
                <div className="bg-surface-container-low px-4 py-2 border-b border-outline-variant">
                  <h3 className="text-xs uppercase tracking-wider text-secondary">Violation Details</h3>
                </div>
                <div className="p-4 space-y-4 overflow-y-auto">
                  <div className="border border-error bg-error-container/20 rounded-lg p-4 shadow-sm">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="text-sm font-semibold text-on-surface w-3/4">
                        {violation.title}
                      </h4>
                      <div className="flex gap-1">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-error/10 text-error">
                          {violation.severity}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-surface-variant">
                          {violation.confidence}
                        </span>
                      </div>
                    </div>
                    <p className="text-[13px] text-on-surface-variant mb-4">
                      {violation.description}
                    </p>
                    <div className="bg-white p-3 rounded border border-outline-variant flex items-center justify-between">
                      <span className="text-[11px] text-secondary uppercase">Action Required</span>
                      <span className="text-sm text-on-surface font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px] text-error">error</span>
                        {violation.actionRequired}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-4 border-t border-outline-variant bg-surface-container-lowest flex justify-end gap-3 mt-auto">
                  <button
                    onClick={() => router.push("/result")}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-primary-container text-on-primary hover:bg-primary transition-colors flex items-center gap-2"
                  >
                    BACK TO RESULT <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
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
