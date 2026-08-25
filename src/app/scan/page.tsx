"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SideNavBar from "@/components/SideNavBar";
import TopNavBar from "@/components/TopNavBar";
import { scanProduct } from "@/services";

export default function ScanProductPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStartInspection = async (file?: File) => {
    setIsSubmitting(true);
    try {
      // Call mock scan service function (will be replaced by Member 6 backend API)
      await scanProduct({ imageFile: file || null, category: selectedCategory || "general" });
      router.push("/processing");
    } catch (error) {
      console.error("Scan submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-full w-full">
      <SideNavBar active="scan" />
      <div className="flex-1 ml-[240px] flex flex-col">
        <TopNavBar title="New Inspection" />
        <main className="mt-[64px] p-margin_desktop overflow-y-auto h-[calc(100vh-64px)]">
          <div className="max-w-[900px] mx-auto w-full flex flex-col min-h-full">
            <div className="mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-primary">Step 1 of 2</span>
                <span className="text-xs text-on-surface-variant">Step 2: Analysis & Report</span>
              </div>
              <div className="w-full bg-surface-container-high rounded-full h-1.5 overflow-hidden">
                <div className="bg-primary h-1.5 rounded-full w-1/2 transition-all duration-500" />
              </div>
              <h3 className="text-xl font-semibold text-on-surface mt-4">Upload Product Image</h3>
              <p className="text-sm text-on-surface-variant mt-1">
                Provide clear, high-resolution imagery of the product packaging for compliance analysis.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter mb-8">
              <div className="group relative flex flex-col items-center justify-center p-8 border-2 border-dashed border-outline-variant hover:border-primary bg-surface hover:bg-surface-container-low rounded-xl transition-all cursor-pointer text-center min-h-[280px]">
                <input
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  type="file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    handleStartInspection(file);
                  }}
                />
                <div className="w-16 h-16 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[32px]">cloud_upload</span>
                </div>
                <h4 className="text-lg font-semibold text-on-surface mb-2 group-hover:text-primary">
                  Upload Image
                </h4>
                <p className="text-sm text-on-surface-variant max-w-[240px]">
                  Drag & drop or click to browse files (JPG, PNG)
                </p>
              </div>
              <button
                onClick={() => handleStartInspection()}
                className="group flex flex-col items-center justify-center p-8 border border-outline-variant hover:border-primary bg-surface hover:bg-surface-container-low rounded-xl shadow-sm hover:shadow-md transition-all text-center min-h-[280px]"
              >
                <div className="w-16 h-16 rounded-full bg-surface-container-high text-on-surface-variant group-hover:bg-primary-container group-hover:text-on-primary-container flex items-center justify-center mb-4 group-hover:scale-110 transition-all">
                  <span className="material-symbols-outlined text-[32px]">photo_camera</span>
                </div>
                <h4 className="text-lg font-semibold text-on-surface mb-2 group-hover:text-primary">
                  Open Camera
                </h4>
                <p className="text-sm text-on-surface-variant max-w-[240px]">
                  Capture the product label directly using your device camera
                </p>
              </button>
            </div>

            <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-sm mb-auto">
              <label className="block text-sm font-medium text-on-surface mb-2" htmlFor="category">
                Product Category <span className="text-error">*</span>
              </label>
              <div className="relative">
                <select
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  value={selectedCategory}
                  className="block w-full h-10 pl-3 pr-10 text-sm text-on-surface bg-surface border border-outline-variant rounded-lg focus:outline-none focus:ring-2 focus:ring-primary appearance-none transition-shadow"
                  id="category"
                >
                  <option value="">Select a category...</option>
                  <option value="food">Packaged Food</option>
                  <option value="cosmetics">Cosmetics</option>
                  <option value="electronics">Electronics</option>
                  <option value="medical">Medical Devices</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-on-surface-variant">
                  <span className="material-symbols-outlined">expand_more</span>
                </div>
              </div>
            </div>

            <div className="pt-8 flex justify-end mt-8 border-t border-outline-variant">
              <button
                onClick={() => handleStartInspection()}
                disabled={!selectedCategory || isSubmitting}
                className={`flex items-center gap-2 text-sm font-medium py-3 px-6 rounded-lg transition-all ${
                  selectedCategory && !isSubmitting
                    ? "bg-primary-container text-on-primary hover:opacity-90 shadow-sm"
                    : "bg-surface-variant text-on-surface-variant cursor-not-allowed"
                }`}
              >
                <span>{isSubmitting ? "PROCESSING..." : "ANALYZE PRODUCT"}</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
