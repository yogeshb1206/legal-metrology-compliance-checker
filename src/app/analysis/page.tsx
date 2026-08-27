"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SideNavBar from "@/components/SideNavBar";
import TopNavBar from "@/components/TopNavBar";
import {
  getProductAnalysis,
  getComplianceResult,
  getCurrentScanSession,
} from "@/services";
import { ProductAnalysis, CurrentScanSession } from "@/types";

export default function AnalysisPage() {
  const router = useRouter();
  const [activeField, setActiveField] = useState("field-name");
  const [analysisData, setAnalysisData] = useState<ProductAnalysis | null>(null);
  const [session, setSession] = useState<CurrentScanSession | null>(null);
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isCheckingCompliance, setIsCheckingCompliance] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const initAnalysis = async () => {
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
        const res = await getProductAnalysis(
          currentSession.inspectionId,
          currentSession.category
        );
        if (isMounted) {
          setAnalysisData(res);
        }
      } catch (err) {
        if (!isMounted) return;
        console.error("Analysis data error:", err);
        setErrorMsg("Failed to load product analysis data. Please try again.");
      }
    };

    initAnalysis();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleRunComplianceCheck = async () => {
    if (!session || !analysisData) {
      setErrorMsg("Missing inspection analysis data. Please start a new scan.");
      return;
    }

    setIsCheckingCompliance(true);
    setErrorMsg(null);

    try {
      const result = await getComplianceResult(
        session.inspectionId,
        session.category
      );
      if (result) {
        router.push("/result");
      } else {
        setErrorMsg("Failed to run compliance check. Please try again.");
      }
    } catch (err) {
      console.error("Compliance check error:", err);
      setErrorMsg("An error occurred while evaluating compliance rules.");
    } finally {
      setIsCheckingCompliance(false);
    }
  };

  if (hasSession === false) {
    return (
      <div className="flex h-full w-full bg-background font-sans">
        <SideNavBar active="scan" />
        <div className="flex-1 ml-[240px] flex flex-col h-screen">
          <TopNavBar title="Product Analysis" />
          <main className="flex-1 overflow-hidden p-6 flex items-center justify-center mt-[64px] bg-surface-container-lowest">
            <div className="w-full max-w-[480px] bg-surface border border-outline-variant rounded-2xl shadow-md p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-error-container/60 text-on-error-container flex items-center justify-center mx-auto mb-4 border border-error/20">
                <span className="material-symbols-outlined text-[32px] text-error">info</span>
              </div>
              <h1 className="text-xl font-bold text-on-surface mb-2 tracking-tight">No Active Inspection</h1>
              <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">
                No inspection scan was found. Please select or capture a product image on the Scan page to view analysis.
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

  const fields = analysisData?.fields || [];
  const productName = analysisData?.productName || "Product Package Analysis";
  const verifiedCount = analysisData?.verifiedCount ?? 0;
  const missingCount = analysisData?.missingCount ?? 0;
  const categoryName = session?.categoryLabel || session?.category || "General Product";

  return (
    <div className="flex h-full w-full bg-background font-sans">
      <SideNavBar active="scan" />
      <div className="flex-1 ml-[240px] flex flex-col h-screen">
        <TopNavBar title={`Product Analysis — ${productName}`} />
        <main className="flex-1 overflow-hidden p-6 lg:p-8 flex flex-col mt-[64px] bg-surface-container-lowest">
          {errorMsg ? (
            <div className="w-full max-w-[600px] mx-auto p-4 rounded-2xl bg-error-container/80 text-on-error-container border border-error/30 text-center my-auto shadow-sm">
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
            <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden max-w-[1440px] mx-auto w-full">
              <div className="lg:w-[42%] flex flex-col h-full">
                <div className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col h-full shadow-xs">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-secondary">
                        Packaging Source Image
                      </h3>
                      <p className="text-xs text-on-surface-variant font-medium mt-0.5">
                        Category: <span className="text-primary font-semibold">{categoryName}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-surface-container px-2 py-1 rounded-xl border border-outline-variant/60">
                      <button
                        type="button"
                        aria-label="Zoom in"
                        className="p-1 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">zoom_in</span>
                      </button>
                      <button
                        type="button"
                        aria-label="Zoom out"
                        className="p-1 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">zoom_out</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 bg-surface-container-low rounded-xl border border-outline-variant relative overflow-hidden flex items-center justify-center p-3 shadow-inner">
                    {session?.previewUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={session.previewUrl}
                        alt={productName}
                        className="w-full h-full object-contain rounded-lg"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-on-surface-variant text-sm font-medium">
                        Product image preview
                      </div>
                    )}
                    {fields.map(
                      (f, i) =>
                        f.status !== "missing" && (
                          <div
                            key={f.id}
                            className={`bounding-box ${activeField === f.id ? "active" : ""}`}
                            style={{
                              top: f.boundingBox?.top || `${20 + i * 10}%`,
                              left: f.boundingBox?.left || "15%",
                              width: f.boundingBox?.width || "40%",
                              height: f.boundingBox?.height || "8%",
                            }}
                            onMouseEnter={() => setActiveField(f.id)}
                          />
                        )
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:w-[58%] flex flex-col h-full">
                <div className="bg-surface border border-outline-variant rounded-2xl flex-1 flex flex-col overflow-hidden shadow-xs">
                  <div className="p-5 bg-surface-bright border-b border-outline-variant flex justify-between items-center">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-primary-container">
                        Extracted Packaging Declarations
                      </h3>
                      <p className="text-xs text-on-surface-variant font-medium mt-0.5">
                        Hover any field row to highlight bounding box on preview
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                        {verifiedCount} Verified
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-red-50 text-error text-xs font-bold border border-red-200">
                        {missingCount} Missing
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto">
                    <div className="grid grid-cols-12 px-5 py-2.5 border-b border-outline-variant bg-surface-container-high/50 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider sticky top-0 backdrop-blur-md">
                      <div className="col-span-4">Declaration Field</div>
                      <div className="col-span-4">Extracted Value</div>
                      <div className="col-span-2 text-center">Status</div>
                      <div className="col-span-2 text-right">Confidence</div>
                    </div>
                    {fields.map((field) => {
                      const isActive = activeField === field.id;
                      const isMissing = field.status === "missing";
                      return (
                        <div
                          key={field.id}
                          onMouseEnter={() => setActiveField(field.id)}
                          className={`grid grid-cols-12 px-5 py-3.5 border-b border-outline-variant/60 items-center cursor-pointer transition-all ${
                            isActive
                              ? "bg-primary-container/10 border-l-4 border-l-primary"
                              : "hover:bg-surface-container-low border-l-4 border-l-transparent"
                          }`}
                        >
                          <div className="col-span-4 text-xs font-semibold text-on-surface">
                            {field.label}
                          </div>
                          <div
                            className={`col-span-4 text-xs ${
                              isMissing ? "text-error font-medium italic" : "text-on-surface font-medium"
                            }`}
                          >
                            {field.value}
                          </div>
                          <div className="col-span-2 flex justify-center">
                            <span
                              className={`material-symbols-outlined text-[20px] ${
                                isMissing ? "text-error" : "text-emerald-600 fill"
                              }`}
                            >
                              {isMissing ? "error" : "check_circle"}
                            </span>
                          </div>
                          <div
                            className={`col-span-2 text-right text-xs font-bold ${
                              isMissing ? "text-error" : "text-emerald-700"
                            }`}
                          >
                            {field.conf}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-5 border-t border-outline-variant bg-surface flex justify-end">
                    <button
                      type="button"
                      onClick={handleRunComplianceCheck}
                      disabled={isCheckingCompliance}
                      className="bg-primary-container text-on-primary text-sm font-semibold py-3 px-6 rounded-xl hover:bg-primary shadow-sm flex items-center gap-2 cursor-pointer transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isCheckingCompliance ? (
                        <>
                          <span className="inline-block w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                          <span>EVALUATING RULES...</span>
                        </>
                      ) : (
                        <>
                          <span>VIEW COMPLIANCE RESULT</span>
                          <span className="material-symbols-outlined text-[18px]">
                            arrow_forward
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

