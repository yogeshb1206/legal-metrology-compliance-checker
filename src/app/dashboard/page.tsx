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
    { name: "Premium Organic Almonds", date: "Oct 25, 2026", status: "Non-Compliant", color: "bg-red-100 text-error" },
    { name: "Alpha Widget Pro", date: "Oct 25, 2026", status: "Compliant", color: "bg-green-100 text-green-700" },
    { name: "Beta Connector", date: "Oct 24, 2026", status: "Needs Review", color: "bg-amber-100 text-amber-700" },
    { name: "Gamma Processor", date: "Oct 24, 2026", status: "Compliant", color: "bg-green-100 text-green-700" },
  ];

  return (
    <div className="flex h-full w-full">
      <SideNavBar active="dashboard" />
      <div className="flex-1 ml-[240px] flex flex-col">
        <TopNavBar title="Dashboard" />
        <main className="mt-[64px] p-margin_desktop overflow-y-auto bg-surface-container-lowest h-[calc(100vh-64px)]">
          <div className="max-w-[1440px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
              <div>
                <h2 className="text-3xl font-bold text-on-surface mb-1">Dashboard</h2>
                <p className="text-sm text-on-surface-variant">
                  Good morning, {data?.inspectorName || "Inspector Sarah Jenkins"} | {data?.currentDate || "October 26, 2026"}
                </p>
              </div>
              <button
                onClick={() => router.push("/scan")}
                className="bg-primary-container text-on-primary px-4 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">add</span>
                New Inspection
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-surface rounded-xl border border-outline-variant p-5 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-sm text-on-surface-variant">Total Inspections</h3>
                  <div className="p-2 bg-surface-container rounded-lg">
                    <span className="material-symbols-outlined">assessment</span>
                  </div>
                </div>
                <div className="text-3xl font-bold mb-2">
                  {data ? data.stats.totalInspections.toLocaleString() : "1,284"}
                </div>
                <div className="text-xs text-secondary">
                  {data?.stats.totalChangeText || "+12% from last month"}
                </div>
              </div>
              <div className="bg-surface rounded-xl border border-outline-variant p-5 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-sm text-on-surface-variant">Compliant</h3>
                  <div className="p-2 bg-green-50 rounded-lg text-green-700">
                    <span className="material-symbols-outlined fill">check_circle</span>
                  </div>
                </div>
                <div className="text-3xl font-bold mb-2">
                  {data ? data.stats.compliant : "921"}
                </div>
                <div className="text-xs text-green-600">
                  {data?.stats.compliantPercentage || "71.7% of total"}
                </div>
              </div>
              <div className="bg-surface rounded-xl border border-outline-variant p-5 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-sm text-on-surface-variant">Non-Compliant</h3>
                  <div className="p-2 bg-red-50 rounded-lg text-error">
                    <span className="material-symbols-outlined fill">error</span>
                  </div>
                </div>
                <div className="text-3xl font-bold mb-2">
                  {data ? data.stats.nonCompliant : "281"}
                </div>
                <div className="text-xs text-error">
                  {data?.stats.nonCompliantSubtitle || "Requires action"}
                </div>
              </div>
              <div className="bg-surface rounded-xl border border-outline-variant p-5 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-sm text-on-surface-variant">Needs Review</h3>
                  <div className="p-2 bg-amber-50 rounded-lg text-amber-700">
                    <span className="material-symbols-outlined fill">visibility</span>
                  </div>
                </div>
                <div className="text-3xl font-bold mb-2">
                  {data ? data.stats.needsReview : "82"}
                </div>
                <div className="text-xs text-amber-600">
                  {data?.stats.needsReviewSubtitle || "Awaiting supervisor"}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-surface rounded-xl border border-outline-variant p-6 shadow-sm">
                <h3 className="text-xl font-semibold text-on-surface mb-6">Violations by Category</h3>
                <div className="space-y-6">
                  {violationBars.map((bar) => (
                    <div key={bar.label}>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium">{bar.label}</span>
                        <span className="text-sm text-on-surface-variant">{bar.value}</span>
                      </div>
                      <div className="w-full bg-surface-container rounded-full h-2">
                        <div className={`${bar.color} h-2 rounded-full`} style={{ width: bar.width }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5 bg-surface rounded-xl border border-outline-variant overflow-hidden flex flex-col shadow-sm">
                <div className="p-6 border-b border-outline-variant bg-surface-bright flex justify-between items-center">
                  <h3 className="text-xl font-semibold text-on-surface">Recent Inspections</h3>
                  <Link href="/history" className="text-primary text-xs font-medium hover:underline">
                    View All
                  </Link>
                </div>
                <ul className="divide-y divide-outline-variant overflow-y-auto max-h-[320px]">
                  {recentInspections.map((item) => (
                    <li key={item.name} className="p-4 hover:bg-surface-container-lowest flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-on-surface">{item.name}</p>
                        <p className="text-xs text-on-surface-variant mt-1">{item.date}</p>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${item.color}`}>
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
