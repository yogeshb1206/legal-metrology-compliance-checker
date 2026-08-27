"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SideNavBar from "@/components/SideNavBar";
import TopNavBar from "@/components/TopNavBar";
import { getComplianceResult, getCurrentScanSession } from "@/services";
import { ComplianceResult, CurrentScanSession } from "@/types";

export default function ComplianceResultPage() {
  const router = useRouter();
  const [resultData, setResultData] = useState<ComplianceResult | null>(null);
  const [session, setSession] = useState<CurrentScanSession | null>(null);
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const initResult = async () => {
      const currentSession = getCurrentScanSession();
      if (!currentSession) {
        if (isMounted) setHasSession(false);
        return;
      }
      if (isMounted) {
        setHasSession(true);
        setSession(currentSession);
      }

      try {
        const res = await getComplianceResult(
          currentSession.inspectionId,
          currentSession.category
        );
        if (isMounted) {
          setResultData(res);
        }
      } catch (err) {
        if (!isMounted) return;
        console.error("Compliance result error:", err);
        setErrorMsg("Failed to retrieve compliance result data. Please try again.");
      }
    };

    initResult();

    return () => {
      isMounted = false;
    };
  }, []);

  if (hasSession === false) {
    return (
      <div className="flex h-full w-full bg-background font-sans">
        <SideNavBar active="scan" />
        <div className="flex-1 ml-[240px] flex flex-col min-h-screen">
          <TopNavBar title="Compliance Result" />
          <main className="mt-[64px] p-6 lg:p-8 bg-surface-container-lowest flex flex-col items-center justify-center flex-1">
            <div className="w-full max-w-[480px] bg-surface border border-outline-variant rounded-2xl shadow-md p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-error-container/60 text-on-error-container flex items-center justify-center mx-auto mb-4 border border-error/20">
                <span className="material-symbols-outlined text-[32px] text-error">info</span>
              </div>
              <h1 className="text-xl font-bold text-on-surface mb-2 tracking-tight">No Active Inspection</h1>
              <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">
                No compliance result found. Please select or capture a product image on the Scan page to begin an inspection.
              </p>
              <button
                type="button"
                onClick={() => router.push("/scan")}
                className="w-full py-3 px-6 bg-primary-container text-on-primary font-semibold text-sm rounded-xl hover:bg-primary transition-all shadow-sm cursor-pointer"
              >
                Go to Scan Product
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const declarations = resultData?.declarations || [];
  const productName = resultData?.productName || "Product Compliance Check";
  const matchScore = resultData?.matchScore ?? 0;
  const overallStatus = resultData?.overallStatus || "NEEDS REVIEW";
  const mandatoryFound = resultData?.mandatoryCountFound ?? 0;
  const mandatoryTotal = resultData?.mandatoryCountTotal ?? 0;
  const violationsCount = resultData?.violationsCount ?? 0;
  const ruleSet = resultData?.ruleSet || "LMPC Rules 2011";

  const isCompliant = overallStatus === "COMPLIANT";
  const isNonCompliant = overallStatus === "NON-COMPLIANT";

  return (
    <div className="flex h-full w-full bg-background font-sans">
      <SideNavBar active="scan" />
      <div className="flex-1 ml-[240px] flex flex-col min-h-screen">
        <TopNavBar title={`Compliance Result — ${productName}`} />
        <main className="mt-[64px] p-6 lg:p-8 bg-surface-container-lowest flex flex-col items-center">
          {errorMsg ? (
            <div className="w-full max-w-[600px] p-4 rounded-2xl bg-error-container/80 text-on-error-container border border-error/30 text-center my-8 shadow-sm">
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
            <div className="w-full max-w-3xl space-y-6">
              <section className="bg-surface rounded-2xl border border-outline-variant p-8 shadow-xs flex flex-col items-center text-center relative overflow-hidden">
                <div
                  className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl -mr-32 -mt-32 ${
                    isCompliant ? "bg-emerald-500/10" : "bg-error/10"
                  }`}
                />
                <h2 className="text-xl font-bold text-on-surface tracking-tight mb-6">
                  Legal Compliance Evaluation Complete
                </h2>

                <div className="relative w-48 h-48 mb-6">
                  <svg
                    className={`circular-chart ${isCompliant ? "text-emerald-600" : "text-error"}`}
                    viewBox="0 0 36 36"
                  >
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
                    <span className="text-3xl font-bold text-on-surface tracking-tight">{matchScore}%</span>
                    <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                      Match Score
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div
                    className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-xs ${
                      isCompliant
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : isNonCompliant
                        ? "bg-red-50 text-error border-red-200"
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                        isCompliant ? "bg-emerald-600" : isNonCompliant ? "bg-error" : "bg-amber-600"
                      }`}
                    />
                    <span className="text-xs font-bold uppercase tracking-wider">{overallStatus}</span>
                  </div>

                  <p className="text-xs text-on-surface-variant mt-2 max-w-md font-medium leading-relaxed">
                    Category: <span className="font-semibold text-primary">{session?.categoryLabel || session?.category || "General Product"}</span> &bull; {mandatoryFound} of {mandatoryTotal} mandatory declarations verified.{" "}
                    <span className={`font-semibold ${isNonCompliant ? "text-error" : "text-on-surface"}`}>
                      {violationsCount} {violationsCount === 1 ? "violation" : "violations"} detected.
                    </span>
                  </p>
                </div>
              </section>

              <section className="bg-surface rounded-2xl border border-outline-variant shadow-xs overflow-hidden">
                <div className="px-6 py-4 border-b border-outline-variant bg-surface-bright flex justify-between items-center">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-on-surface">
                    Mandatory Declarations Audit
                  </h3>
                  <span className="text-xs font-semibold text-on-surface-variant bg-surface-container px-2.5 py-1 rounded-lg border border-outline-variant/60">
                    {ruleSet}
                  </span>
                </div>

                <div className="divide-y divide-outline-variant/60">
                  {declarations.map((row) => (
                    <div
                      key={row.name}
                      className={`grid grid-cols-[auto_1fr_auto] gap-4 px-6 py-4 items-center transition-colors ${
                        row.status === "Fail"
                          ? "bg-red-50/40"
                          : row.status === "Review"
                          ? "bg-amber-50/40"
                          : "hover:bg-surface-container-lowest"
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[22px] ${
                          row.status === "Fail"
                            ? "text-error"
                            : row.status === "Review"
                            ? "text-amber-700"
                            : "text-emerald-600"
                        }`}
                      >
                        {row.icon}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-on-surface">{row.name}</p>
                        {row.msg && (
                          <p className={`text-xs mt-0.5 font-medium ${row.status === "Fail" ? "text-error" : "text-amber-800"}`}>
                            {row.msg}
                          </p>
                        )}
                      </div>
                      <div className="flex justify-end">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1 shadow-xs ${
                            row.status === "Pass"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : row.status === "Fail"
                              ? "bg-red-50 text-error border-red-200"
                              : "bg-amber-50 text-amber-800 border-amber-200"
                          }`}
                        >
                          <span className="material-symbols-outlined text-[14px]">
                            {row.status === "Pass" ? "check_circle" : row.status === "Fail" ? "cancel" : "warning"}
                          </span>
                          <span>{row.status}</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <div className="flex justify-end gap-3 pb-12 pt-2">
                <button
                  type="button"
                  onClick={() => router.push("/evidence")}
                  className="px-5 py-3 rounded-xl border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface font-semibold text-sm transition-all shadow-xs cursor-pointer active:scale-[0.99]"
                >
                  VIEW EVIDENCE
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/report")}
                  className="px-6 py-3 rounded-xl bg-primary-container text-on-primary font-semibold text-sm hover:bg-primary shadow-sm flex items-center gap-2 cursor-pointer transition-all active:scale-[0.99]"
                >
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  <span>GENERATE REPORT</span>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}


