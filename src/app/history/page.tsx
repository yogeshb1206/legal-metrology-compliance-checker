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
    <div className="flex h-full w-full">
      <SideNavBar active="history" />
      <div className="flex-1 ml-[240px] flex flex-col h-screen">
        <TopNavBar title="Inspection History" />
        <main className="mt-[64px] p-margin_desktop overflow-y-auto bg-[#F8FAFC]">
          <div className="max-w-[1440px] mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
              <div>
                <h2 className="text-2xl font-bold">Inspection History</h2>
                <p className="text-on-surface-variant">342 total inspections found</p>
              </div>
              <button
                onClick={() => router.push("/scan")}
                className="bg-primary-container text-on-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 h-10 shadow-sm"
              >
                <span className="material-symbols-outlined text-[20px]">add</span>
                New Inspection
              </button>
            </div>
            <div className="bg-white border border-outline-variant rounded-xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-outline-variant flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
                    search
                  </span>
                  <input
                    className="w-full pl-10 pr-4 py-2 border border-outline-variant rounded-lg bg-surface text-sm h-10"
                    placeholder="Search product name or ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilter("All")}
                    className={`px-3 py-1 rounded-lg text-sm ${
                      filter === "All"
                        ? "bg-primary-container text-on-primary"
                        : "border hover:bg-gray-50 text-on-surface"
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setFilter("Compliant")}
                    className={`px-3 py-1 rounded-lg text-sm ${
                      filter === "Compliant"
                        ? "bg-primary-container text-on-primary"
                        : "border hover:bg-gray-50 text-on-surface"
                    }`}
                  >
                    Compliant
                  </button>
                  <button
                    onClick={() => setFilter("Non-Compliant")}
                    className={`px-3 py-1 rounded-lg text-sm ${
                      filter === "Non-Compliant"
                        ? "bg-primary-container text-on-primary"
                        : "border hover:bg-gray-50 text-on-surface"
                    }`}
                  >
                    Non-Compliant
                  </button>
                </div>
              </div>
              <table className="w-full text-left">
                <thead className="bg-[#F1F5F9] border-b border-outline-variant">
                  <tr>
                    <th className="p-4 text-xs uppercase font-bold">ID</th>
                    <th className="p-4 text-xs uppercase font-bold">Product</th>
                    <th className="p-4 text-xs uppercase font-bold">Category</th>
                    <th className="p-4 text-xs uppercase font-bold">Date</th>
                    <th className="p-4 text-xs uppercase font-bold">Status</th>
                    <th className="p-4 text-xs uppercase font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {filteredData.map((row) => (
                    <tr key={row.id} className="hover:bg-surface-container-lowest transition-colors">
                      <td className="p-4 font-medium">{row.id}</td>
                      <td className="p-4">{row.product}</td>
                      <td className="p-4 text-on-surface-variant">{row.cat}</td>
                      <td className="p-4">{row.date}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs ${row.class}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${row.dot}`} />
                          {row.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button onClick={() => router.push("/report")} className="text-on-surface-variant hover:text-primary">
                          <span className="material-symbols-outlined text-[20px]">visibility</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
