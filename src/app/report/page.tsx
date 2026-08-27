"use client";

import { useEffect, useState } from "react";
import SideNavBar from "@/components/SideNavBar";
import TopNavBar from "@/components/TopNavBar";
import { getReportData } from "@/services";
import { ReportData } from "@/types";

export default function ReportPage() {
  const [report, setReport] = useState<ReportData | null>(null);

  useEffect(() => {
    // Fetch inspection report data via mock service (will be replaced by Member 6 backend API)
    getReportData().then((res) => setReport(res));
  }, []);

  const productName = report?.productName || "AlphaMed Syringe 5ml";
  const refCode = report?.refCode || "REF-1024-AMS";
  const status = report?.status || "Non-Compliant";
  const meta = report?.metadata || { id: "#1024", inspector: "J. Rao", date: "20/09/2026" };

  return (
    <div className="flex h-full w-full bg-background font-sans">
      <SideNavBar active="reports" />
      <div className="flex-1 ml-[240px] flex flex-col h-screen">
        <TopNavBar title="Final Inspection Report" />
        <main className="mt-[64px] p-6 lg:p-8 overflow-y-auto bg-surface-container-lowest flex flex-col items-center flex-1">
          <div className="w-full max-w-4xl space-y-6">
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-bold text-on-surface tracking-tight">
                Inspection Assessment Report — {productName}
              </h2>
              <p className="text-xs text-on-surface-variant font-medium">
                Official regulatory report document generated under LMPC Rules 2011.
              </p>
            </div>

            <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 shadow-xs">
              <span className="material-symbols-outlined text-emerald-600 text-[22px] fill">
                check_circle
              </span>
              <span className="text-xs font-semibold">
                Report generated successfully and finalized in the official inspection registry.
              </span>
            </div>

            <div className="flex flex-col items-center gap-8 mt-2 pb-12">
              <div className="w-full max-w-[600px] aspect-[1/1.414] bg-surface border border-outline-variant rounded-2xl shadow-md p-8 md:p-10 flex flex-col relative transition-all">
                <div className="flex justify-between border-b border-outline-variant/60 pb-4 mb-6">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                      Compliance Inspection Report
                    </span>
                    <span className="text-xs font-mono font-semibold text-primary">{refCode}</span>
                  </div>
                  <div className="w-9 h-9 bg-primary-container/10 text-primary rounded-xl flex items-center justify-center border border-primary/20">
                    <span className="material-symbols-outlined text-[18px]">assured_workload</span>
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-xl font-bold text-on-surface tracking-tight mb-3">
                    {productName}
                  </h3>
                  <span className="bg-error text-on-error text-[11px] px-3 py-1 rounded-full uppercase font-bold tracking-wider inline-block shadow-xs">
                    {status}
                  </span>
                </div>

                <div className="flex-1 space-y-5">
                  <div className="space-y-2.5">
                    <div className="w-1/3 h-3 bg-surface-container-high rounded-full" />
                    <div className="w-full h-2 bg-surface-container rounded-full" />
                    <div className="w-4/5 h-2 bg-surface-container rounded-full" />
                  </div>
                  <div className="bg-red-50/60 border border-red-200 rounded-xl p-4 space-y-2.5">
                    <div className="w-1/2 h-3 bg-error/20 rounded-full" />
                    <div className="space-y-1.5">
                      <div className="w-full h-2 bg-error/10 rounded-full" />
                      <div className="w-3/4 h-2 bg-error/10 rounded-full" />
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-8 left-8 right-8 flex justify-between border-t border-outline-variant/60 pt-4">
                  <div className="w-28 h-2 bg-surface-container-high rounded-full" />
                  <div className="w-10 h-2 bg-surface-container-high rounded-full" />
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 w-full max-w-[600px]">
                <button
                  type="button"
                  className="bg-primary-container text-on-primary px-6 py-3 rounded-xl text-xs font-semibold hover:bg-primary transition-all shadow-sm active:scale-[0.99] cursor-pointer"
                >
                  VIEW FULL REPORT
                </button>
                <button
                  type="button"
                  className="bg-surface border border-outline-variant text-on-surface px-5 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 hover:bg-surface-container-low transition-all shadow-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                  <span>DOWNLOAD PDF</span>
                </button>
                <button
                  type="button"
                  className="bg-surface border border-outline-variant text-on-surface px-5 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 hover:bg-surface-container-low transition-all shadow-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">description</span>
                  <span>EDITABLE COPY</span>
                </button>
              </div>

              <div className="w-full max-w-[600px] bg-surface border border-outline-variant rounded-2xl p-6 shadow-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-secondary mb-4 border-b border-outline-variant/60 pb-2">
                  Document Metadata
                </h3>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-on-surface-variant">Inspection ID</p>
                    <p className="font-semibold font-mono text-on-surface mt-0.5">{meta.id}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-on-surface-variant">Inspector</p>
                    <p className="font-semibold text-on-surface mt-0.5">{meta.inspector}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-on-surface-variant">Filing Date</p>
                    <p className="font-semibold text-on-surface mt-0.5">{meta.date}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

