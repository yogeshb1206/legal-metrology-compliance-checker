/**
 * Dashboard Service
 * Mock service providing overview statistics, charts, and recent inspection logs.
 * 
 * MEMBER 6 BACKEND INTEGRATION NOTE:
 * Replace mock implementation with actual GET /api/v1/dashboard request.
 */

import { delay } from "./api";
import { DashboardData } from "@/types";

export async function getDashboardData(): Promise<DashboardData> {
  await delay(200);

  return {
    inspectorName: "Inspector Sarah Jenkins",
    currentDate: "October 26, 2026",
    stats: {
      totalInspections: 1284,
      totalChangeText: "+12% from last month",
      compliant: 921,
      compliantPercentage: "71.7% of total",
      nonCompliant: 281,
      nonCompliantSubtitle: "Requires action",
      needsReview: 82,
      needsReviewSubtitle: "Awaiting supervisor",
    },
    violationsByCategory: [
      { label: "MRP Declaration", value: 112, color: "bg-error", width: "100%" },
      { label: "Missing Information", value: 84, color: "bg-error", width: "75%" },
      { label: "Font Size Issues", value: 52, color: "bg-amber-500", width: "46%" },
      { label: "Readability", value: 33, color: "bg-amber-500", width: "29%" },
    ],
    recentInspections: [
      { name: "Premium Organic Almonds", date: "Oct 25, 2026", status: "Non-Compliant", color: "bg-red-100 text-error" },
      { name: "Alpha Widget Pro", date: "Oct 25, 2026", status: "Compliant", color: "bg-green-100 text-green-700" },
      { name: "Beta Connector", date: "Oct 24, 2026", status: "Needs Review", color: "bg-amber-100 text-amber-700" },
      { name: "Gamma Processor", date: "Oct 24, 2026", status: "Compliant", color: "bg-green-100 text-green-700" },
    ],
  };
}
