"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SideNavBar from "@/components/SideNavBar";
import TopNavBar from "@/components/TopNavBar";
import { getProductAnalysis } from "@/services";
import { ProductAnalysis } from "@/types";

export default function AnalysisPage() {
  const router = useRouter();
  const [activeField, setActiveField] = useState("field-name");
  const [analysisData, setAnalysisData] = useState<ProductAnalysis | null>(null);

  useEffect(() => {
    // Fetch product analysis via mock service (will be replaced by Member 6 backend API)
    getProductAnalysis().then((res) => setAnalysisData(res));
  }, []);

  const fields = analysisData?.fields || [
    { id: "field-name", label: "Product Name", value: "AlphaMed Syringe 5ml", conf: "99%", status: "verified" },
    { id: "field-mfg", label: "Manufacturer", value: "AlphaMed Solutions Ltd", conf: "98%", status: "verified" },
    { id: "field-address", label: "Address", value: "123 Industrial Park, Bangalore", conf: "95%", status: "verified" },
    { id: "field-qty", label: "Net Quantity", value: "5ml", conf: "99%", status: "verified" },
    { id: "field-mrp", label: "MRP", value: "Rs. 45.00 (Incl. of all taxes)", conf: "97%", status: "verified" },
    { id: "field-date", label: "Date of Mfg", value: "Oct 2026", conf: "94%", status: "verified" },
    { id: "field-care", label: "Consumer Care", value: "Not detected", conf: "0%", status: "missing" },
  ];

  const productName = analysisData?.productName || "AlphaMed Syringe 5ml";
  const verifiedCount = analysisData?.verifiedCount ?? 6;
  const missingCount = analysisData?.missingCount ?? 1;

  return (
    <div className="flex h-full w-full">
      <SideNavBar active="scan" />
      <div className="flex-1 ml-[240px] flex flex-col h-screen">
        <TopNavBar title={`Product Analysis — ${productName}`} />
        <main className="flex-1 overflow-hidden p-gutter flex flex-col mt-[64px] bg-[#F8FAFC]">
          <div className="flex-1 flex flex-col lg:flex-row gap-gutter overflow-hidden max-w-[1440px] mx-auto w-full">
            <div className="lg:w-[40%] flex flex-col h-full">
              <div className="bg-white border border-outline-variant rounded-xl p-stack_md flex flex-col h-full shadow-sm">
                <div className="flex justify-between items-center mb-stack_md">
                  <h3 className="text-xs font-semibold uppercase text-secondary">Source Image</h3>
                  <div className="flex gap-2">
                    <button className="p-1 hover:bg-surface-container-low">
                      <span className="material-symbols-outlined text-[20px]">zoom_in</span>
                    </button>
                    <button className="p-1 hover:bg-surface-container-low">
                      <span className="material-symbols-outlined text-[20px]">zoom_out</span>
                    </button>
                  </div>
                </div>
                <div className="flex-1 bg-surface-container-low rounded-lg border border-outline-variant relative overflow-hidden flex items-center justify-center p-4">
                  <div className="w-full h-full flex items-center justify-center text-on-surface-variant text-sm">
                    Product image preview
                  </div>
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
                    onClick={() => router.push("/result")}
                    className="bg-primary-container text-on-primary text-sm font-medium py-2.5 px-6 rounded-lg hover:bg-primary shadow-sm flex items-center gap-2"
                  >
                    VIEW COMPLIANCE RESULT <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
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
