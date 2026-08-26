/**
 * LegalCheck - TypeScript Interfaces & Types
 * Member 1 Frontend Service Layer Architecture
 */

// ==========================================
// 1. Authentication Types
// ==========================================
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  agency?: string;
}

export interface LoginCredentials {
  email: string;
  password?: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  success: boolean;
  user: User;
  token?: string;
  message?: string;
}

// ==========================================
// 2. Dashboard Types
// ==========================================
export interface DashboardStats {
  totalInspections: number;
  totalChangeText: string;
  compliant: number;
  compliantPercentage: string;
  nonCompliant: number;
  nonCompliantSubtitle: string;
  needsReview: number;
  needsReviewSubtitle: string;
}

export interface ViolationCategory {
  label: string;
  value: number;
  color: string;
  width: string;
}

export interface RecentInspection {
  name: string;
  date: string;
  status: "Non-Compliant" | "Compliant" | "Needs Review";
  color: string;
}

export interface DashboardData {
  inspectorName: string;
  currentDate: string;
  stats: DashboardStats;
  violationsByCategory: ViolationCategory[];
  recentInspections: RecentInspection[];
}

// ==========================================
// 3. Scan & Processing Types
// ==========================================
export interface ScanRequest {
  imageFile?: File | null;
  category: string;
}

export interface ScanResponse {
  success: boolean;
  inspectionId: string;
  message: string;
}

export interface CurrentScanSession {
  inspectionId: string;
  category: string;
  categoryLabel?: string;
  fileName: string;
  fileSize: number;
  previewUrl?: string | null;
  timestamp: number;
}

export interface ProcessingStatusStep {
  label: string;
  isCompleted: boolean;
}

export interface ProcessingStatus {
  inspectionId: string;
  completedSteps: string[];
  currentStep: string;
  pendingSteps: string[];
  isComplete: boolean;
}

// ==========================================
// 4. Product Analysis Types
// ==========================================
export interface AnalysisField {
  id: string;
  label: string;
  value: string;
  conf: string;
  status: "verified" | "missing" | "flagged";
  boundingBox?: {
    top: string;
    left: string;
    width: string;
    height: string;
  };
}

export interface ProductAnalysis {
  inspectionId: string;
  productName: string;
  verifiedCount: number;
  missingCount: number;
  fields: AnalysisField[];
}

// ==========================================
// 5. Compliance Result Types
// ==========================================
export interface DeclarationItem {
  icon: string;
  name: string;
  status: "Pass" | "Fail" | "Review";
  msg?: string;
}

export interface ComplianceResult {
  inspectionId: string;
  productName: string;
  matchScore: number; // e.g. 82%
  overallStatus: "COMPLIANT" | "NON-COMPLIANT" | "NEEDS REVIEW";
  mandatoryCountFound: number;
  mandatoryCountTotal: number;
  violationsCount: number;
  ruleSet: string; // e.g. "LMPC Rules 2011"
  declarations: DeclarationItem[];
}

// ==========================================
// 6. Evidence Types
// ==========================================
export interface EvidenceRegion {
  top: string;
  left: string;
  width: string;
  height: string;
  label: string;
  confidence: string;
}

export interface ViolationDetail {
  title: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  confidence: string;
  description: string;
  actionRequired: string;
}

export interface EvidenceData {
  inspectionId: string;
  productName: string;
  evidenceRegion: EvidenceRegion;
  violationDetails: ViolationDetail;
}

// ==========================================
// 7. Inspection History Types
// ==========================================
export interface InspectionHistoryItem {
  id: string;
  product: string;
  cat: string;
  date: string;
  status: "Non-Compliant" | "Needs Review" | "Compliant";
  class: string;
  dot: string;
}

// ==========================================
// 8. Report Types
// ==========================================
export interface ReportMetadata {
  id: string;
  inspector: string;
  date: string;
}

export interface ReportData {
  inspectionId: string;
  refCode: string;
  productName: string;
  status: "Non-Compliant" | "Compliant" | "Needs Review";
  summaryText: string;
  metadata: ReportMetadata;
}
