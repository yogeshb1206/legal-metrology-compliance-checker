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
  CurrentScanSession,
} from "@/types";

const SESSION_STORAGE_KEY = "legalcheck_current_scan";
let inMemorySession: CurrentScanSession | null = null;

export function saveCurrentScanSession(session: CurrentScanSession): void {
  inMemorySession = session;
  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch (e) {
      console.warn("Could not save scan session to sessionStorage:", e);
    }
  }
}

export function getCurrentScanSession(): CurrentScanSession | null {
  if (inMemorySession) return inMemorySession;
  if (typeof window !== "undefined") {
    try {
      const stored = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (stored) {
        inMemorySession = JSON.parse(stored) as CurrentScanSession;
        return inMemorySession;
      }
    } catch (e) {
      console.warn("Could not parse scan session from sessionStorage:", e);
    }
  }
  return null;
}

export function clearCurrentScanSession(): void {
  inMemorySession = null;
  if (typeof window !== "undefined") {
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (e) {
      console.warn("Could not clear scan session from sessionStorage:", e);
    }
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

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

export async function getProductAnalysis(
  inspectionId: string = "insp-1024",
  category?: string
): Promise<ProductAnalysis> {
  await delay(200);

  let productName = "AlphaMed Syringe 5ml";
  let netQty = "5ml";
  let mfgName = "AlphaMed Solutions Ltd";

  const cat = (category || "").toLowerCase();
  if (cat.includes("food")) {
    productName = "NutriCrunch Oat Biscuits 200g";
    netQty = "200g";
    mfgName = "Apex Foods Private Ltd";
  } else if (cat.includes("cosmetic")) {
    productName = "GlowEssence Hydrating Serum 30ml";
    netQty = "30ml";
    mfgName = "PureBeauty Labs India";
  } else if (cat.includes("electronic")) {
    productName = "SmartCharge USB-C Adapter 20W";
    netQty = "1 Unit";
    mfgName = "TechMax Electronics Ltd";
  }

  return {
    inspectionId,
    productName,
    verifiedCount: 6,
    missingCount: 1,
    fields: [
      { id: "field-name", label: "Product Name", value: productName, conf: "99%", status: "verified", boundingBox: { top: "20%", left: "15%", width: "40%", height: "8%" } },
      { id: "field-mfg", label: "Manufacturer", value: mfgName, conf: "98%", status: "verified", boundingBox: { top: "30%", left: "15%", width: "40%", height: "8%" } },
      { id: "field-address", label: "Address", value: "123 Industrial Park, Bangalore", conf: "95%", status: "verified", boundingBox: { top: "40%", left: "15%", width: "40%", height: "8%" } },
      { id: "field-qty", label: "Net Quantity", value: netQty, conf: "99%", status: "verified", boundingBox: { top: "50%", left: "15%", width: "40%", height: "8%" } },
      { id: "field-mrp", label: "MRP", value: "Rs. 45.00 (Incl. of all taxes)", conf: "97%", status: "verified", boundingBox: { top: "60%", left: "15%", width: "40%", height: "8%" } },
      { id: "field-date", label: "Date of Mfg", value: "Oct 2026", conf: "94%", status: "verified", boundingBox: { top: "70%", left: "15%", width: "40%", height: "8%" } },
      { id: "field-care", label: "Consumer Care", value: "Not detected", conf: "0%", status: "missing" },
    ],
  };
}

export async function getComplianceResult(
  inspectionId: string = "insp-1024",
  category?: string
): Promise<ComplianceResult> {
  await delay(200);

  let productName = "AlphaMed Syringe 5ml";
  let ruleSet = "Medical Devices Rules 2017 & LMPC 2011";

  const cat = (category || "").toLowerCase();
  if (cat.includes("food")) {
    productName = "NutriCrunch Oat Biscuits 200g";
    ruleSet = "LMPC Rules 2011 (Packaged Food)";
  } else if (cat.includes("cosmetic")) {
    productName = "GlowEssence Hydrating Serum 30ml";
    ruleSet = "Cosmetics Rules 2020 & LMPC 2011";
  } else if (cat.includes("electronic")) {
    productName = "SmartCharge USB-C Adapter 20W";
    ruleSet = "LMPC Rules 2011 & CRO (Electronics)";
  }

  return {
    inspectionId,
    productName,
    matchScore: 82,
    overallStatus: "NON-COMPLIANT",
    mandatoryCountFound: 5,
    mandatoryCountTotal: 7,
    violationsCount: 1,
    ruleSet,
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
