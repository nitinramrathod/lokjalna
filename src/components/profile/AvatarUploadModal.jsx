"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Check, ImagePlus, Loader2, RefreshCw, Upload, X } from "lucide-react";

export default function AvatarUploadModal({ open, onClose, onSave, currentImage }) {
  const [mode, setMode] = useState("choose"); // choose | camera | preview
  const [previewUrl, setPreviewUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!open) {
      stopCamera();
      setMode("choose");
      setPreviewUrl("");
      setSelectedFile(null);
      setError("");
    }
    return () => stopCamera();
  }, [open]);

  const startCamera = async () => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access is not supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 640 } },
      });
      streamRef.current = stream;
      setMode("camera");
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setError("Could not access camera. Please allow camera permission or select a file.");
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    const size = Math.min(video.videoWidth || 640, video.videoHeight || 640);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const sx = ((video.videoWidth || size) - size) / 2;
    const sy = ((video.videoHeight || size) - size) / 2;
    ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `avatar-${Date.now()}.jpg`, { type: "image/jpeg" });
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        stopCamera();
        setMode("preview");
      },
      "image/jpeg",
      0.9
    );
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must be under 2 MB.");
      return;
    }
    setError("");
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setMode("preview");
  };

  const handleSave = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setError("");
    try {
      await onSave(selectedFile);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to upload avatar.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Update Profile Avatar"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md rounded-3xl border border-white/40 dark:border-zinc-700/70 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl p-6 shadow-[0_24px_60px_rgba(0,0,0,0.25)]"
          >
            <div className="flex items-center justify-between border-b border-zinc-200/80 dark:border-zinc-800 pb-3 mb-5">
              <h2 className="font-serif text-xl font-bold text-zinc-900 dark:text-zinc-50">
                Update Profile Photo
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="p-1.5 rounded-full hover:bg-zinc-200/60 dark:hover:bg-zinc-800 text-zinc-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-300 bg-red-50 dark:bg-red-950/40 dark:border-red-800 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
                {error}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {mode === "choose" && (
              <div className="space-y-4">
                {currentImage && (
                  <div className="flex justify-center mb-2">
                    <img
                      src={currentImage}
                      alt="Current avatar"
                      referrerPolicy="no-referrer"
                      className="w-24 h-24 rounded-full object-cover border-2 border-brand/30 shadow-md"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/80 dark:bg-zinc-800/70 p-5 hover:border-brand hover:bg-brand/5 transition-all"
                  >
                    <div className="w-11 h-11 rounded-full bg-brand/10 text-brand flex items-center justify-center">
                      <ImagePlus className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                      Select Image
                    </span>
                    <span className="text-[11px] text-zinc-500">From device</span>
                  </button>

                  <button
                    type="button"
                    onClick={startCamera}
                    className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/80 dark:bg-zinc-800/70 p-5 hover:border-brand hover:bg-brand/5 transition-all"
                  >
                    <div className="w-11 h-11 rounded-full bg-brand/10 text-brand flex items-center justify-center">
                      <Camera className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                      Capture Photo
                    </span>
                    <span className="text-[11px] text-zinc-500">Use camera</span>
                  </button>
                </div>
              </div>
            )}

            {mode === "camera" && (
              <div className="space-y-4">
                <div className="relative overflow-hidden rounded-2xl bg-black aspect-square max-h-72 mx-auto">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      stopCamera();
                      setMode("choose");
                    }}
                    className="px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 text-sm font-medium"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={capturePhoto}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold"
                  >
                    <Camera className="w-4 h-4" />
                    Capture Snapshot
                  </button>
                </div>
              </div>
            )}

            {mode === "preview" && (
              <div className="space-y-5">
                <div className="flex justify-center">
                  <img
                    src={previewUrl}
                    alt="New avatar preview"
                    className="w-36 h-36 rounded-full object-cover border-4 border-brand/30 shadow-lg"
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => setMode("choose")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 text-sm font-medium"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Change
                  </button>
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={handleSave}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold disabled:opacity-60"
                  >
                    {uploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    {uploading ? "Uploading..." : "Save Photo"}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
