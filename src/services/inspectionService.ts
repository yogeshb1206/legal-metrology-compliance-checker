/**
 * Inspection Service
 * Mock service managing product scanning, OCR analysis, compliance checks, evidence, history, and reporting.
 * 
 * MEMBER 6 BACKEND INTEGRATION NOTE:
 * Replace mock functions with real REST API endpoints:
 * - POST /api/v1/inspections/scan
 * - GET  /api/v1/inspections/:id/status
 * - GET  /api/v1/inspections/:id/analysis
 * - GET  /api/v1/inspections/:id/compliance
 * - GET  /api/v1/inspections/:id/evidence
 * - GET  /api/v1/inspections/history
 * - GET  /api/v1/inspections/:id/report
 */

import { delay } from "./api";
import {
  ScanRequest,
  ScanResponse,
  ProcessingStatus,
  ProductAnalysis,
  ComplianceResult,
  EvidenceData,
  InspectionHistoryItem,
  ReportData,
} from "@/types";

export async function scanProduct(request: ScanRequest): Promise<ScanResponse> {
  await delay(300);
  return {
    success: true,
    inspectionId: "insp-1024",
    message: `Inspection initialized for category: ${request.category}`,
  };
}

export async function getProcessingStatus(inspectionId: string = "insp-1024"): Promise<ProcessingStatus> {
  await delay(100);
  return {
    inspectionId,
    completedSteps: [
      "Image uploaded",
      "Image quality checked",
      "Text extracted",
      "Declarations detected",
    ],
    currentStep: "Checking compliance",
    pendingSteps: ["Generating report"],
    isComplete: true,
  };
}

export async function getProductAnalysis(inspectionId: string = "insp-1024"): Promise<ProductAnalysis> {
  await delay(200);
  return {
    inspectionId,
    productName: "AlphaMed Syringe 5ml",
    verifiedCount: 6,
    missingCount: 1,
    fields: [
      { id: "field-name", label: "Product Name", value: "AlphaMed Syringe 5ml", conf: "99%", status: "verified", boundingBox: { top: "20%", left: "15%", width: "40%", height: "8%" } },
      { id: "field-mfg", label: "Manufacturer", value: "AlphaMed Solutions Ltd", conf: "98%", status: "verified", boundingBox: { top: "30%", left: "15%", width: "40%", height: "8%" } },
      { id: "field-address", label: "Address", value: "123 Industrial Park, Bangalore", conf: "95%", status: "verified", boundingBox: { top: "40%", left: "15%", width: "40%", height: "8%" } },
      { id: "field-qty", label: "Net Quantity", value: "5ml", conf: "99%", status: "verified", boundingBox: { top: "50%", left: "15%", width: "40%", height: "8%" } },
      { id: "field-mrp", label: "MRP", value: "Rs. 45.00 (Incl. of all taxes)", conf: "97%", status: "verified", boundingBox: { top: "60%", left: "15%", width: "40%", height: "8%" } },
      { id: "field-date", label: "Date of Mfg", value: "Oct 2026", conf: "94%", status: "verified", boundingBox: { top: "70%", left: "15%", width: "40%", height: "8%" } },
      { id: "field-care", label: "Consumer Care", value: "Not detected", conf: "0%", status: "missing" },
    ],
  };
}

export async function getComplianceResult(inspectionId: string = "insp-1024"): Promise<ComplianceResult> {
  await delay(200);
  return {
    inspectionId,
    productName: "AlphaMed Syringe 5ml",
    matchScore: 82,
    overallStatus: "NON-COMPLIANT",
    mandatoryCountFound: 5,
    mandatoryCountTotal: 7,
    violationsCount: 1,
    ruleSet: "LMPC Rules 2011",
    declarations: [
      { icon: "label", name: "Product Name", status: "Pass" },
      { icon: "factory", name: "Manufacturer Address", status: "Pass" },
      { icon: "sell", name: "Maximum Retail Price (MRP)", status: "Fail", msg: 'Missing "Inclusive of all taxes"' },
      { icon: "scale", name: "Net Quantity", status: "Pass" },
      { icon: "calendar_month", name: "Date of Mfg", status: "Review", msg: "Format ambiguity" },
    ],
  };
}

export async function getEvidenceData(inspectionId: string = "insp-1024"): Promise<EvidenceData> {
  await delay(200);
  return {
    inspectionId,
    productName: "AlphaMed Syringe 5ml",
    evidenceRegion: {
      top: "60%",
      left: "45%",
      width: "25%",
      height: "15%",
      label: "MRP REGION",
      confidence: "94%",
    },
    violationDetails: {
      title: "MRP declaration could not be verified",
      severity: "HIGH",
      confidence: "94%",
      description: "The extracted MRP value 'Rs. 45.00' was detected, but the mandatory suffix 'Inclusive of all taxes' is missing.",
      actionRequired: "Inspector verification required",
    },
  };
}

export async function getInspectionHistory(): Promise<InspectionHistoryItem[]> {
  await delay(200);
  return [
    {
      id: "1024",
      product: "ABC Biscuit",
      cat: "Packaged Food",
      date: "20/09",
      status: "Non-Compliant",
      class: "bg-status-non-compliant-bg text-status-non-compliant",
      dot: "bg-status-non-compliant",
    },
    {
      id: "1023",
      product: "XYZ Rice",
      cat: "Packaged Food",
      date: "20/09",
      status: "Needs Review",
      class: "bg-status-needs-review-bg text-status-needs-review",
      dot: "bg-status-needs-review",
    },
    {
      id: "1022",
      product: "ABC Soap",
      cat: "Cosmetics",
      date: "19/09",
      status: "Needs Review",
      class: "bg-status-needs-review-bg text-status-needs-review",
      dot: "bg-status-needs-review",
    },
    {
      id: "1021",
      product: "AlphaMed Syringe",
      cat: "Medical",
      date: "18/09",
      status: "Compliant",
      class: "bg-status-compliant-bg text-status-compliant",
      dot: "bg-status-compliant",
    },
  ];
}

export async function getReportData(inspectionId: string = "insp-1024"): Promise<ReportData> {
  await delay(200);
  return {
    inspectionId,
    refCode: "REF-1024-AMS",
    productName: "AlphaMed Syringe 5ml",
    status: "Non-Compliant",
    summaryText: "Review the finalized assessment findings below.",
    metadata: {
      id: "#1024",
      inspector: "J. Rao",
      date: "20/09/2026",
    },
  };
}
