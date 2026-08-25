"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SideNavBar from "@/components/SideNavBar";
import TopNavBar from "@/components/TopNavBar";
import { getComplianceResult } from "@/services";
import { ComplianceResult } from "@/types";

export default function ComplianceResultPage() {
  const router = useRouter();
  const [resultData, setResultData] = useState<ComplianceResult | null>(null);

  useEffect(() => {
    // Fetch compliance result via mock service (will be replaced by Member 6 backend API)
    getComplianceResult().then((res) => setResultData(res));
  }, []);

  const declarations = resultData?.declarations || [
    { icon: "label", name: "Product Name", status: "Pass" },
    { icon: "factory", name: "Manufacturer Address", status: "Pass" },
    { icon: "sell", name: "Maximum Retail Price (MRP)", status: "Fail", msg: 'Missing "Inclusive of all taxes"' },
    { icon: "scale", name: "Net Quantity", status: "Pass" },
    { icon: "calendar_month", name: "Date of Mfg", status: "Review", msg: "Format ambiguity" },
  ];

  const productName = resultData?.productName || "AlphaMed Syringe 5ml";
  const matchScore = resultData?.matchScore ?? 82;
  const overallStatus = resultData?.overallStatus || "NON-COMPLIANT";
  const mandatoryFound = resultData?.mandatoryCountFound ?? 5;
  const mandatoryTotal = resultData?.mandatoryCountTotal ?? 7;
  const violationsCount = resultData?.violationsCount ?? 1;
  const ruleSet = resultData?.ruleSet || "LMPC Rules 2011";

  return (
    <div className="flex h-full w-full">
      <SideNavBar active="scan" />
      <div className="flex-1 ml-[240px] flex flex-col min-h-screen">
        <TopNavBar title={`Compliance Result — ${productName}`} />
        <main className="mt-[64px] p-8 bg-background flex flex-col items-center">
          <div className="w-full max-w-3xl space-y-8">
            <section className="bg-white rounded-xl border border-outline-variant p-8 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-error/5 rounded-full blur-3xl -mr-32 -mt-32" />
              <h3 className="text-xl font-semibold text-on-surface mb-6">Scan Analysis Complete</h3>
              <div className="relative w-48 h-48 mb-6">
                <svg className="circular-chart text-error" viewBox="0 0 36 36">
                  <path
                    className="circle-bg"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="circle"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    stroke="currentColor"
                    strokeDasharray={`${matchScore}, 100`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-on-surface">{matchScore}%</span>
                  <span className="text-xs text-outline uppercase">Match</span>
                </div>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-error/10 text-error border border-error/20">
                  <span className="w-2.5 h-2.5 rounded-full bg-error animate-pulse" />
                  <span className="text-sm font-bold uppercase">{overallStatus}</span>
                </div>
                <p className="text-sm text-on-surface-variant mt-2 max-w-md">
                  {mandatoryFound} of {mandatoryTotal} mandatory declarations found.{" "}
                  <span className="font-medium text-error">{violationsCount} violation detected.</span>
                </p>
              </div>
            </section>

            <section className="bg-white rounded-xl border border-outline-variant shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
                <h3 className="text-xs font-bold uppercase">MANDATORY DECLARATIONS</h3>
                <span className="text-xs text-on-surface-variant bg-white px-2 py-1 rounded border border-outline-variant">
                  {ruleSet}
                </span>
              </div>
              <div className="divide-y divide-outline-variant">
                {declarations.map((row) => (
                  <div
                    key={row.name}
                    className={`grid grid-cols-[auto_1fr_auto] gap-4 px-6 py-4 items-center ${
                      row.status === "Fail" ? "bg-error/5" : row.status === "Review" ? "bg-amber-50" : "hover:bg-surface-container-lowest"
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined ${
                        row.status === "Fail" ? "text-error" : row.status === "Review" ? "text-amber-600" : "text-outline"
                      }`}
                    >
                      {row.icon}
                    </span>
                    <div>
                      <p className="text-sm text-on-surface font-semibold">{row.name}</p>
                      {row.msg && (
                        <p className={`text-xs ${row.status === "Fail" ? "text-error" : "text-amber-700"}`}>{row.msg}</p>
                      )}
                    </div>
                    <div className="flex justify-end">
                      <span
                        className={`px-2 py-1 rounded-full text-[11px] font-bold border flex items-center gap-1 ${
                          row.status === "Pass"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : row.status === "Fail"
                            ? "bg-red-50 text-error border-red-200"
                            : "bg-amber-100 text-amber-700 border-amber-200"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          {row.status === "Pass" ? "check_circle" : row.status === "Fail" ? "cancel" : "warning"}
                        </span>
                        {row.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="flex justify-end gap-4 pb-12">
              <button
                onClick={() => router.push("/evidence")}
                className="px-6 py-2.5 rounded-lg border border-outline-variant bg-white hover:bg-surface-container-low shadow-sm"
              >
                VIEW EVIDENCE
              </button>
              <button
                onClick={() => router.push("/report")}
                className="px-6 py-2.5 rounded-lg bg-primary-container text-on-primary font-bold hover:bg-primary shadow-sm flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">download</span> GENERATE REPORT
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
