"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SideNavBar from "@/components/SideNavBar";
import TopNavBar from "@/components/TopNavBar";
import { getDashboardData } from "@/services";
import { DashboardData } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    // Fetch dashboard data via mock service (will be replaced by Member 6 backend API)
    getDashboardData().then((res) => setData(res));
  }, []);

  const violationBars = data?.violationsByCategory || [
    { label: "MRP Declaration", value: 112, color: "bg-error", width: "100%" },
    { label: "Missing Information", value: 84, color: "bg-error", width: "75%" },
    { label: "Font Size Issues", value: 52, color: "bg-amber-500", width: "46%" },
    { label: "Readability", value: 33, color: "bg-amber-500", width: "29%" },
  ];

  const recentInspections = data?.recentInspections || [
    { name: "Premium Organic Almonds", date: "Oct 25, 2026", status: "Non-Compliant", color: "bg-red-50 text-error border-red-200" },
    { name: "Alpha Widget Pro", date: "Oct 25, 2026", status: "Compliant", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    { name: "Beta Connector", date: "Oct 24, 2026", status: "Needs Review", color: "bg-amber-50 text-amber-800 border-amber-200" },
    { name: "Gamma Processor", date: "Oct 24, 2026", status: "Compliant", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  ];

  return (
    <div className="flex h-full w-full bg-background font-sans">
      <SideNavBar active="dashboard" />
      <div className="flex-1 ml-[240px] flex flex-col">
        <TopNavBar title="Dashboard" />
        <main className="mt-[64px] p-6 lg:p-8 overflow-y-auto bg-surface-container-lowest h-[calc(100vh-64px)]">
          <div className="max-w-[1440px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 pb-2">
              <div>
                <h2 className="text-2xl font-bold text-on-surface tracking-tight mb-1">
                  Dashboard Overview
                </h2>
                <p className="text-sm text-on-surface-variant flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-primary">badge</span>
                  <span>Good morning, {data?.inspectorName || "Inspector Sarah Jenkins"}</span>
                  <span className="text-outline">&bull;</span>
                  <span>{data?.currentDate || "October 26, 2026"}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => router.push("/scan")}
                className="bg-primary-container text-on-primary px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary transition-all duration-200 flex items-center gap-2 shadow-sm active:scale-[0.99] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">add</span>
                <span>New Inspection</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              <div className="bg-surface rounded-2xl border border-outline-variant p-5 shadow-xs hover:shadow-sm transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                    Total Inspections
                  </span>
                  <div className="w-9 h-9 bg-primary-container/10 text-primary rounded-xl flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">assessment</span>
                  </div>
                </div>
                <div className="text-3xl font-bold text-on-surface tracking-tight mb-1">
                  {data ? data.stats.totalInspections.toLocaleString() : "1,284"}
                </div>
                <div className="text-xs text-secondary font-medium">
                  {data?.stats.totalChangeText || "+12% from last month"}
                </div>
              </div>

              <div className="bg-surface rounded-2xl border border-outline-variant p-5 shadow-xs hover:shadow-sm transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                    Compliant
                  </span>
                  <div className="w-9 h-9 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center border border-emerald-200">
                    <span className="material-symbols-outlined text-[20px] fill">check_circle</span>
                  </div>
                </div>
                <div className="text-3xl font-bold text-on-surface tracking-tight mb-1">
                  {data ? data.stats.compliant : "921"}
                </div>
                <div className="text-xs text-emerald-700 font-medium">
                  {data?.stats.compliantPercentage || "71.7% of total"}
                </div>
              </div>

              <div className="bg-surface rounded-2xl border border-outline-variant p-5 shadow-xs hover:shadow-sm transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                    Non-Compliant
                  </span>
                  <div className="w-9 h-9 bg-red-50 text-error rounded-xl flex items-center justify-center border border-red-200">
                    <span className="material-symbols-outlined text-[20px] fill">error</span>
                  </div>
                </div>
                <div className="text-3xl font-bold text-on-surface tracking-tight mb-1">
                  {data ? data.stats.nonCompliant : "281"}
                </div>
                <div className="text-xs text-error font-medium">
                  {data?.stats.nonCompliantSubtitle || "Requires action"}
                </div>
              </div>

              <div className="bg-surface rounded-2xl border border-outline-variant p-5 shadow-xs hover:shadow-sm transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                    Needs Review
                  </span>
                  <div className="w-9 h-9 bg-amber-50 text-amber-700 rounded-xl flex items-center justify-center border border-amber-200">
                    <span className="material-symbols-outlined text-[20px] fill">visibility</span>
                  </div>
                </div>
                <div className="text-3xl font-bold text-on-surface tracking-tight mb-1">
                  {data ? data.stats.needsReview : "82"}
                </div>
                <div className="text-xs text-amber-700 font-medium">
                  {data?.stats.needsReviewSubtitle || "Awaiting supervisor"}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-surface rounded-2xl border border-outline-variant p-6 shadow-xs">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-base font-semibold text-on-surface tracking-tight">
                    Violations by Category
                  </h3>
                  <span className="text-xs text-on-surface-variant font-medium">
                    Rule set: LMPC 2011
                  </span>
                </div>
                <div className="space-y-5">
                  {violationBars.map((bar) => (
                    <div key={bar.label}>
                      <div className="flex justify-between items-center mb-2 text-xs font-medium">
                        <span className="text-on-surface font-semibold">{bar.label}</span>
                        <span className="text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full border border-outline-variant/60">
                          {bar.value} issues
                        </span>
                      </div>
                      <div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`${bar.color} h-2.5 rounded-full transition-all duration-500`}
                          style={{ width: bar.width }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-surface rounded-2xl border border-outline-variant overflow-hidden flex flex-col shadow-xs">
                <div className="p-5 border-b border-outline-variant bg-surface-bright flex justify-between items-center">
                  <h3 className="text-base font-semibold text-on-surface tracking-tight">
                    Recent Inspections
                  </h3>
                  <Link
                    href="/history"
                    className="text-primary text-xs font-semibold hover:underline flex items-center gap-1"
                  >
                    <span>View All</span>
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </Link>
                </div>
                <ul className="divide-y divide-outline-variant/60 overflow-y-auto max-h-[320px]">
                  {recentInspections.map((item) => (
                    <li
                      key={item.name}
                      className="p-4 hover:bg-surface-container-lowest transition-colors flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-on-surface">{item.name}</p>
                        <p className="text-xs text-on-surface-variant mt-0.5">{item.date}</p>
                      </div>
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${item.color}`}
                      >
                        {item.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

