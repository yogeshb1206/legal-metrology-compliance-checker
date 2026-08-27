"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import SideNavBar from "@/components/SideNavBar";
import TopNavBar from "@/components/TopNavBar";
import {
  scanProduct,
  saveCurrentScanSession,
  fileToDataUrl,
} from "@/services";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB limit in bytes
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

const CATEGORY_LABELS: Record<string, string> = {
  food: "Packaged Food",
  cosmetics: "Cosmetics",
  electronics: "Electronics",
  medical: "Medical Devices",
};

export default function ScanProductPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Camera state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  const validateFile = (file: File): string | null => {
    const fileType = file.type.toLowerCase();
    const fileName = file.name.toLowerCase();

    const isTypeValid =
      ALLOWED_TYPES.includes(fileType) ||
      ALLOWED_EXTENSIONS.some((ext) => fileName.endsWith(ext));

    if (!isTypeValid) {
      return "Unsupported file format. Please select a JPG, JPEG, PNG, or WEBP image.";
    }

    if (file.size > MAX_FILE_SIZE) {
      return "File size exceeds 10 MB limit. Please select a smaller image file.";
    }

    return null;
  };

  const handleFileSelect = (file: File | undefined) => {
    if (!file) return;

    const validationError = validateFile(file);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage(null);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    const newUrl = URL.createObjectURL(file);
    setPreviewUrl(newUrl);
  };

  const stopCameraStream = (stream: MediaStream | null) => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
  };

  const handleCloseCamera = () => {
    stopCameraStream(cameraStream);
    setCameraStream(null);
    setIsCameraActive(false);
  };

  const handleStartCamera = async () => {
    setErrorMessage(null);

    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setErrorMessage(
        "Camera access is not supported on this browser or device."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });
      setCameraStream(stream);
      setIsCameraActive(true);
    } catch (error: unknown) {
      console.error("Camera access error:", error);
      const err = error instanceof Error ? error : (error as { name?: string; message?: string });
      if (
        err.name === "NotAllowedError" ||
        err.name === "PermissionDeniedError"
      ) {
        setErrorMessage(
          "Camera permission denied. Please allow camera access in your browser settings."
        );
      } else if (
        err.name === "NotFoundError" ||
        err.name === "DevicesNotFoundError"
      ) {
        setErrorMessage("No camera device was found on your system.");
      } else {
        setErrorMessage(
          `Unable to access camera: ${err.message || "Unknown error"}`
        );
      }
    }
  };

  // Attach stream to video element when active
  useEffect(() => {
    if (isCameraActive && cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
      videoRef.current.play().catch((err) => {
        console.error("Error playing video stream:", err);
      });
    }
  }, [isCameraActive, cameraStream]);

  // Clean up camera stream on unmount or stream change
  useEffect(() => {
    return () => {
      stopCameraStream(cameraStream);
    };
  }, [cameraStream]);

  const handleCapturePhoto = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setErrorMessage("Failed to capture image context.");
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setErrorMessage("Failed to process captured photo.");
          return;
        }

        const timestamp = new Date().getTime();
        const capturedFile = new File(
          [blob],
          `camera_capture_${timestamp}.jpg`,
          {
            type: "image/jpeg",
            lastModified: Date.now(),
          }
        );

        handleCloseCamera();
        handleFileSelect(capturedFile);
      },
      "image/jpeg",
      0.92
    );
  };

  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const isAnalyzeEnabled = Boolean(
    selectedFile && selectedCategory && !isSubmitting && !errorMessage
  );

  const handleStartInspection = async () => {
    if (!selectedFile) {
      setErrorMessage("Please select or capture a product image before analysis.");
      return;
    }
    if (!selectedCategory) {
      setErrorMessage("Please select a product category.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await scanProduct({
        imageFile: selectedFile,
        category: selectedCategory,
      });

      if (response && response.success) {
        let persistentPreviewUrl: string | null = previewUrl;
        try {
          persistentPreviewUrl = await fileToDataUrl(selectedFile);
        } catch (e) {
          console.warn("Falling back to object URL for scan session preview:", e);
        }

        saveCurrentScanSession({
          inspectionId: response.inspectionId || "insp-1024",
          category: selectedCategory,
          categoryLabel: CATEGORY_LABELS[selectedCategory] || selectedCategory,
          fileName: selectedFile.name,
          fileSize: selectedFile.size,
          previewUrl: persistentPreviewUrl,
          timestamp: Date.now(),
        });

        router.push("/processing");
      } else {
        setErrorMessage(
          response?.message || "Failed to analyze product. Please try again."
        );
      }
    } catch (error) {
      console.error("Scan submission error:", error);
      setErrorMessage(
        "An unexpected error occurred during analysis submission. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-full w-full bg-background font-sans">
      <SideNavBar active="scan" />
      <div className="flex-1 ml-[240px] flex flex-col">
        <TopNavBar title="New Inspection" />
        <main className="mt-[64px] p-6 lg:p-8 overflow-y-auto h-[calc(100vh-64px)]">
          <div className="max-w-[900px] mx-auto w-full flex flex-col min-h-full">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Step 1 of 2: Package Scan
                </span>
                <span className="text-xs font-medium text-on-surface-variant">
                  Step 2: Legal Analysis & Report
                </span>
              </div>
              <div className="w-full bg-surface-container-high rounded-full h-2 overflow-hidden">
                <div className="bg-primary h-2 rounded-full w-1/2 transition-all duration-500" />
              </div>
              <h2 className="text-2xl font-bold text-on-surface mt-4 tracking-tight">
                Upload Product Packaging Image
              </h2>
              <p className="text-sm text-on-surface-variant mt-1">
                Provide clear, high-resolution imagery of the front or back package declarations for Legal Metrology verification.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-6 p-4 rounded-2xl bg-error-container/80 text-on-error-container border border-error/30 flex items-start gap-3 text-sm shadow-xs animate-in fade-in duration-200">
                <span className="material-symbols-outlined text-[22px] text-error shrink-0 mt-0.5">
                  error
                </span>
                <div className="flex-1">
                  <p className="font-semibold text-error leading-snug">Notice</p>
                  <p className="mt-0.5 text-xs text-on-error-container/90">{errorMessage}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  className="text-xs font-semibold text-error hover:underline cursor-pointer px-2 py-1"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div className="mb-6">
              {isCameraActive ? (
                <div className="relative flex flex-col items-center justify-center p-6 border-2 border-primary bg-surface rounded-2xl shadow-sm min-h-[340px]">
                  <div className="relative w-full max-w-[640px] h-[300px] md:h-[360px] rounded-xl overflow-hidden bg-black flex items-center justify-center border border-outline-variant shadow-inner">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute top-3 left-3 bg-surface/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-semibold text-primary flex items-center gap-2 border border-outline-variant shadow-xs">
                      <span className="w-2.5 h-2.5 rounded-full bg-error animate-pulse" />
                      <span>Live Camera Viewfinder</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-4 mt-6 w-full">
                    <button
                      type="button"
                      onClick={handleCapturePhoto}
                      className="flex items-center gap-2 py-3 px-6 bg-primary text-on-primary text-sm font-semibold rounded-xl shadow-sm hover:bg-primary-container transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        photo_camera
                      </span>
                      <span>CAPTURE PHOTO</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseCamera}
                      className="py-3 px-5 bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-sm font-semibold rounded-xl transition-colors border border-outline-variant cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : previewUrl && selectedFile ? (
                <div className="relative flex flex-col md:flex-row items-center gap-6 p-6 border-2 border-primary/40 bg-surface rounded-2xl shadow-sm min-h-[280px]">
                  <div className="relative w-full md:w-1/2 h-56 rounded-xl overflow-hidden bg-surface-container-high border border-outline-variant flex items-center justify-center shadow-inner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Selected product preview"
                      className="w-full h-full object-contain p-2"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between h-full w-full">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200 mb-3">
                        <span className="material-symbols-outlined text-[16px] fill">
                          check_circle
                        </span>
                        <span>Image Loaded & Verified</span>
                      </div>
                      <h4
                        className="text-base font-bold text-on-surface truncate max-w-[280px]"
                        title={selectedFile.name}
                      >
                        {selectedFile.name}
                      </h4>
                      <p className="text-xs text-on-surface-variant mt-1 font-medium">
                        Size: {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB &bull; Ready for scan
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 mt-6">
                      <label className="flex-1 text-center py-2.5 px-3 bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-semibold rounded-xl cursor-pointer transition-colors border border-outline-variant">
                        Change File
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => handleFileSelect(e.target.files?.[0])}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={handleStartCamera}
                        className="flex-1 py-2.5 px-3 bg-secondary-container hover:bg-secondary-container/80 text-on-secondary-container text-xs font-semibold rounded-xl transition-colors border border-outline-variant flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          photo_camera
                        </span>
                        <span>Retake Camera</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="py-2.5 px-3 bg-red-50 hover:bg-red-100 text-error text-xs font-semibold rounded-xl transition-colors border border-red-200 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      handleFileSelect(file);
                    }}
                    className="group relative flex flex-col items-center justify-center p-8 border-2 border-dashed border-outline-variant hover:border-primary bg-surface hover:bg-surface-container-low rounded-2xl transition-all cursor-pointer text-center min-h-[280px] shadow-xs"
                  >
                    <input
                      ref={fileInputRef}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        handleFileSelect(file);
                      }}
                    />
                    <div className="w-16 h-16 rounded-2xl bg-primary-container/10 text-primary flex items-center justify-center mb-4 group-hover:scale-105 transition-transform shadow-xs">
                      <span className="material-symbols-outlined text-[32px]">
                        cloud_upload
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-on-surface mb-1.5 group-hover:text-primary transition-colors">
                      Upload Image File
                    </h4>
                    <p className="text-xs text-on-surface-variant max-w-[240px] leading-relaxed">
                      Drag & drop or click to browse image files (JPG, PNG, WEBP up to 10MB)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleStartCamera}
                    className="group flex flex-col items-center justify-center p-8 border border-outline-variant hover:border-primary bg-surface hover:bg-surface-container-low rounded-2xl shadow-xs hover:shadow-sm transition-all text-center min-h-[280px] cursor-pointer"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-surface-container-high text-on-surface-variant group-hover:bg-primary-container group-hover:text-on-primary flex items-center justify-center mb-4 group-hover:scale-105 transition-all shadow-xs">
                      <span className="material-symbols-outlined text-[32px]">
                        photo_camera
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-on-surface mb-1.5 group-hover:text-primary transition-colors">
                      Open Camera
                    </h4>
                    <p className="text-xs text-on-surface-variant max-w-[240px] leading-relaxed">
                      Capture the product packaging label directly using your device camera
                    </p>
                  </button>
                </div>
              )}
            </div>

            <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-xs mb-auto">
              <label
                className="block text-xs font-bold uppercase tracking-wider text-on-surface mb-2"
                htmlFor="category"
              >
                Product Category <span className="text-error">*</span>
              </label>
              <div className="relative">
                <select
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  value={selectedCategory}
                  className="block w-full h-11 pl-3.5 pr-10 text-sm text-on-surface bg-surface border border-outline-variant rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-container/20 focus:border-primary-container appearance-none transition-all shadow-xs font-medium cursor-pointer"
                  id="category"
                >
                  <option value="">Select a product category...</option>
                  <option value="food">Packaged Food</option>
                  <option value="cosmetics">Cosmetics</option>
                  <option value="electronics">Electronics</option>
                  <option value="medical">Medical Devices</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-on-surface-variant">
                  <span className="material-symbols-outlined text-[20px]">expand_more</span>
                </div>
              </div>
            </div>

            <div className="pt-6 flex justify-end mt-8 border-t border-outline-variant/60">
              <button
                type="button"
                onClick={handleStartInspection}
                disabled={!isAnalyzeEnabled}
                className={`flex items-center gap-2 text-sm font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-sm ${
                  isAnalyzeEnabled
                    ? "bg-primary-container text-on-primary hover:bg-primary cursor-pointer active:scale-[0.99]"
                    : "bg-surface-variant text-on-surface-variant cursor-not-allowed opacity-60"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <span className="inline-block w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                    <span>PROCESSING...</span>
                  </>
                ) : (
                  <>
                    <span>ANALYZE PRODUCT</span>
                    <span className="material-symbols-outlined text-[20px]">
                      arrow_forward
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
