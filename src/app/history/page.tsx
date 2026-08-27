"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SideNavBar from "@/components/SideNavBar";
import TopNavBar from "@/components/TopNavBar";
import { getInspectionHistory } from "@/services";
import { InspectionHistoryItem } from "@/types";

export default function HistoryPage() {
  const router = useRouter();
  const [historyList, setHistoryList] = useState<InspectionHistoryItem[]>([]);
  const [filter, setFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    // Fetch inspection history via mock service (will be replaced by Member 6 backend API)
    getInspectionHistory().then((res) => setHistoryList(res));
  }, []);

  const filteredData = historyList.filter((item) => {
    const matchesFilter =
      filter === "All" || item.status.toLowerCase() === filter.toLowerCase();
    const matchesSearch =
      item.product.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="flex h-full w-full bg-background font-sans">
      <SideNavBar active="history" />
      <div className="flex-1 ml-[240px] flex flex-col h-screen">
        <TopNavBar title="Inspection History" />
        <main className="mt-[64px] p-6 lg:p-8 overflow-y-auto bg-surface-container-lowest flex-1">
          <div className="max-w-[1440px] mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
              <div>
                <h2 className="text-2xl font-bold text-on-surface tracking-tight mb-1">
                  Inspection Registry
                </h2>
                <p className="text-xs text-on-surface-variant font-medium">
                  {filteredData.length} of {historyList.length || 342} total inspections shown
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

            <div className="bg-surface border border-outline-variant rounded-2xl shadow-xs overflow-hidden">
              <div className="p-4 border-b border-outline-variant bg-surface-bright flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96">
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                    search
                  </span>
                  <input
                    className="w-full pl-10 pr-4 py-2 border border-outline-variant rounded-xl bg-surface text-xs font-medium text-on-surface placeholder-outline focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 transition-all shadow-xs"
                    placeholder="Search product name or ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-1.5 bg-surface-container p-1 rounded-xl border border-outline-variant/60">
                  {["All", "Compliant", "Non-Compliant"].map((tab) => {
                    const isActive = filter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setFilter(tab)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          isActive
                            ? "bg-primary-container text-on-primary shadow-xs"
                            : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-high/50 border-b border-outline-variant text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-5">ID</th>
                      <th className="py-3.5 px-5">Product Name</th>
                      <th className="py-3.5 px-5">Category</th>
                      <th className="py-3.5 px-5">Date</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/60 text-xs">
                    {filteredData.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-on-surface-variant font-medium">
                          No matching inspection records found.
                        </td>
                      </tr>
                    ) : (
                      filteredData.map((row) => (
                        <tr
                          key={row.id}
                          className="hover:bg-surface-container-lowest transition-colors font-medium text-on-surface"
                        >
                          <td className="py-4 px-5 font-mono text-xs text-primary font-semibold">
                            {row.id}
                          </td>
                          <td className="py-4 px-5 font-semibold text-on-surface">
                            {row.product}
                          </td>
                          <td className="py-4 px-5 text-on-surface-variant">
                            {row.cat}
                          </td>
                          <td className="py-4 px-5 text-on-surface-variant">
                            {row.date}
                          </td>
                          <td className="py-4 px-5">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${row.class}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${row.dot}`} />
                              <span>{row.status}</span>
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => router.push("/report")}
                              className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container-high rounded-lg transition-colors cursor-pointer"
                              title="View Report"
                            >
                              <span className="material-symbols-outlined text-[20px]">
                                visibility
                              </span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

