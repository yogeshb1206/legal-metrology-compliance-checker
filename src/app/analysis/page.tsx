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
      <div className="flex h-full w-full">
        <SideNavBar active="scan" />
        <div className="flex-1 ml-[240px] flex flex-col h-screen">
          <TopNavBar title="Product Analysis" />
          <main className="flex-1 overflow-hidden p-gutter flex items-center justify-center mt-[64px] bg-[#F8FAFC]">
            <div className="w-full max-w-[500px] bg-white border border-outline-variant rounded-xl shadow-lg p-gutter text-center">
              <div className="w-16 h-16 rounded-full bg-error-container text-on-error-container flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-[32px]">info</span>
              </div>
              <h1 className="text-xl font-semibold text-on-surface mb-2">No Active Inspection</h1>
              <p className="text-sm text-on-surface-variant mb-6">
                No inspection scan was found. Please select or capture a product image on the Scan page to view analysis.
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
    <div className="flex h-full w-full">
      <SideNavBar active="scan" />
      <div className="flex-1 ml-[240px] flex flex-col h-screen">
        <TopNavBar title={`Product Analysis — ${productName}`} />
        <main className="flex-1 overflow-hidden p-gutter flex flex-col mt-[64px] bg-[#F8FAFC]">
          {errorMsg ? (
            <div className="w-full max-w-[600px] mx-auto p-4 rounded-xl bg-error-container text-on-error-container border border-error/20 text-center my-auto">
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
            <div className="flex-1 flex flex-col lg:flex-row gap-gutter overflow-hidden max-w-[1440px] mx-auto w-full">
              <div className="lg:w-[40%] flex flex-col h-full">
                <div className="bg-white border border-outline-variant rounded-xl p-stack_md flex flex-col h-full shadow-sm">
                  <div className="flex justify-between items-center mb-stack_md">
                    <div>
                      <h3 className="text-xs font-semibold uppercase text-secondary">Source Image</h3>
                      <p className="text-[11px] text-on-surface-variant font-medium mt-0.5">
                        Category: <span className="text-primary font-semibold">{categoryName}</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" className="p-1 hover:bg-surface-container-low rounded">
                        <span className="material-symbols-outlined text-[20px]">zoom_in</span>
                      </button>
                      <button type="button" className="p-1 hover:bg-surface-container-low rounded">
                        <span className="material-symbols-outlined text-[20px]">zoom_out</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex-1 bg-surface-container-low rounded-lg border border-outline-variant relative overflow-hidden flex items-center justify-center p-4">
                    {session?.previewUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={session.previewUrl}
                        alt={productName}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-on-surface-variant text-sm">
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
              <div className="lg:w-[60%] flex flex-col h-full">
                <div className="bg-white border border-outline-variant rounded-xl flex-1 flex flex-col overflow-hidden shadow-sm">
                  <div className="p-stack_md bg-[#F1F5F9] border-b border-outline-variant flex justify-between items-center">
                    <div>
                      <h3 className="text-xs font-bold uppercase text-primary-container">Extracted Information</h3>
                      <p className="text-sm text-on-surface-variant">Hover fields to highlight on image</p>
                    </div>
                    <div className="flex gap-2">
                      <span className="px-2 py-1 rounded bg-[#F0FDF4] text-[#166534] text-[11px] font-bold border border-[#BBF7D0]">
                        {verifiedCount} Verified
                      </span>
                      <span className="px-2 py-1 rounded bg-[#FEF2F2] text-[#991B1B] text-[11px] font-bold border border-[#FECACA]">
                        {missingCount} Missing
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    <div className="grid grid-cols-12 px-stack_md py-2 border-b border-outline-variant bg-[#F8FAFC] text-xs text-secondary uppercase sticky top-0">
                      <div className="col-span-3">Field</div>
                      <div className="col-span-5">Value</div>
                      <div className="col-span-2 text-center">Status</div>
                      <div className="col-span-2 text-right">Conf</div>
                    </div>
                    {fields.map((field) => (
                      <div
                        key={field.id}
                        onMouseEnter={() => setActiveField(field.id)}
                        className={`grid grid-cols-12 px-stack_md py-4 border-b border-outline-variant cursor-pointer transition-colors ${
                          activeField === field.id
                            ? "bg-[#F1F5F9] border-l-4 border-l-primary"
                            : "border-l-4 border-l-transparent"
                        }`}
                      >
                        <div className="col-span-3 text-sm text-on-surface-variant">{field.label}</div>
                        <div className={`col-span-5 text-sm ${field.status === "missing" ? "text-error italic" : "text-on-surface"}`}>
                          {field.value}
                        </div>
                        <div className="col-span-2 flex justify-center">
                          <span className={`material-symbols-outlined ${field.status === "missing" ? "text-error" : "text-green-600"}`}>
                            {field.status === "missing" ? "error" : "check_circle"}
                          </span>
                        </div>
                        <div className={`col-span-2 text-right font-semibold ${field.status === "missing" ? "text-error" : "text-green-600"}`}>
                          {field.conf}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-stack_md border-t border-outline-variant bg-white flex justify-end">
                    <button
                      type="button"
                      onClick={handleRunComplianceCheck}
                      disabled={isCheckingCompliance}
                      className="bg-primary-container text-on-primary text-sm font-medium py-2.5 px-6 rounded-lg hover:bg-primary shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isCheckingCompliance ? (
                        <>
                          <span className="inline-block w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                          <span>CHECKING COMPLIANCE...</span>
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


