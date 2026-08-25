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
    <div className="flex h-full w-full">
      <SideNavBar active="reports" />
      <div className="flex-1 ml-[240px] flex flex-col h-screen">
        <TopNavBar title="Final Inspection Report" />
        <main className="mt-[64px] p-margin_desktop overflow-y-auto bg-background flex flex-col items-center">
          <div className="w-full max-w-4xl space-y-6">
            <div className="text-center space-y-1">
              <h1 className="text-xl font-semibold text-on-surface">Inspection Report — {productName}</h1>
              <p className="text-on-surface-variant">Review the finalized assessment findings below.</p>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded-lg p-4 flex items-center gap-3">
              <span className="material-symbols-outlined text-primary-container fill">check_circle</span>
              <span className="text-sm font-medium">Report generated successfully and finalized in the registry.</span>
            </div>
            <div className="flex flex-col items-center gap-8 mt-4">
              <div className="w-full max-w-[600px] aspect-[1/1.414] bg-white border border-outline-variant elevation-2 p-10 flex flex-col relative">
                <div className="flex justify-between border-b border-surface-variant pb-4 mb-6">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase tracking-wider text-on-surface-variant">Compliance Report</span>
                    <span className="text-[10px] text-outline">{refCode}</span>
                  </div>
                  <div className="h-8 w-8 bg-surface-container rounded flex items-center justify-center border border-surface-variant">
                    <span className="material-symbols-outlined text-on-surface-variant text-[16px]">assured_workload</span>
                  </div>
                </div>
                <div className="mb-8">
                  <h2 className="text-2xl font-bold mb-4">{productName}</h2>
                  <span className="bg-error text-on-error text-[10px] px-3 py-1.5 rounded-full uppercase font-bold">
                    {status}
                  </span>
                </div>
                <div className="flex-1 space-y-6">
                  <div className="space-y-3">
                    <div className="w-1/3 h-3 bg-surface-variant rounded-full" />
                    <div className="w-full h-2 bg-surface-container rounded-full" />
                    <div className="w-4/5 h-2 bg-surface-container rounded-full" />
                  </div>
                  <div className="bg-error-container/20 border border-error-container rounded p-4 space-y-3">
                    <div className="w-1/2 h-3 bg-error-container rounded-full" />
                    <div className="space-y-2">
                      <div className="w-full h-2 bg-on-error-container/10 rounded-full" />
                      <div className="w-3/4 h-2 bg-on-error-container/10 rounded-full" />
                    </div>
                  </div>
                </div>
                <div className="absolute bottom-10 left-10 right-10 flex justify-between border-t border-surface-variant pt-4">
                  <div className="w-24 h-2 bg-surface-variant rounded-full" />
                  <div className="w-8 h-2 bg-surface-variant rounded-full" />
                </div>
              </div>
              <div className="flex flex-wrap justify-center gap-4 w-full max-w-[600px]">
                <button className="bg-primary-container text-on-primary px-6 py-3 rounded-lg text-sm font-medium hover:bg-primary shadow-sm">
                  VIEW REPORT
                </button>
                <button className="bg-white border border-outline-variant px-6 py-3 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-gray-50">
                  <span className="material-symbols-outlined">picture_as_pdf</span> PDF
                </button>
                <button className="bg-white border border-outline-variant px-6 py-3 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-gray-50">
                  <span className="material-symbols-outlined">description</span> EDITABLE
                </button>
              </div>
              <div className="w-full max-w-[600px] bg-white border border-outline-variant rounded-xl p-6 shadow-sm">
                <h3 className="text-xs uppercase tracking-wider text-on-surface-variant mb-4 border-b pb-2">Metadata</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] text-on-surface-variant">ID</p>
                    <p className="font-medium">{meta.id}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-on-surface-variant">Inspector</p>
                    <p className="font-medium">{meta.inspector}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-on-surface-variant">Date</p>
                    <p className="font-medium">{meta.date}</p>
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
