"use client";

import { useState, useRef, ChangeEvent } from "react";
import {
  BarChart3,
  Maximize2,
  X,
  ExternalLink,
  Plus,
  Trash2,
  UploadCloud,
  AlertCircle,
  FileImage,
} from "lucide-react";
import { getErrorMessage } from "@/lib/trade-helpers";

export interface TradeScreenshotItem {
  id: string;
  tradeId: string;
  storagePath: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  stage: "ENTRY" | "DURING" | "EXIT" | string;
  createdAt: string | Date;
  signedUrl: string | null;
}

interface TradeScreenshotsViewProps {
  tradeId: string;
  initialScreenshots?: TradeScreenshotItem[];
  legacyScreenshotsJson?: string | null;
}

export function TradeScreenshotsView({
  tradeId,
  initialScreenshots = [],
  legacyScreenshotsJson,
}: TradeScreenshotsViewProps) {
  const [screenshots, setScreenshots] = useState<TradeScreenshotItem[]>(initialScreenshots);
  const [activeModalImage, setActiveModalImage] = useState<{
    url: string;
    title: string;
    stage?: string;
  } | null>(null);

  // Add screenshot state
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedStage, setSelectedStage] = useState<"ENTRY" | "DURING" | "EXIT">("ENTRY");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Parse legacy screenshots if any exist
  const legacyUrls: { title: string; url: string }[] = [];
  if (legacyScreenshotsJson) {
    try {
      const parsed =
        typeof legacyScreenshotsJson === "string"
          ? JSON.parse(legacyScreenshotsJson)
          : legacyScreenshotsJson;
      if (typeof parsed === "object" && parsed !== null) {
        if (Array.isArray(parsed)) {
          parsed.forEach((url, i) => {
            if (url) legacyUrls.push({ title: `Legacy Screenshot #${i + 1}`, url });
          });
        } else {
          if (parsed.before) legacyUrls.push({ title: "Legacy Before Setup", url: parsed.before });
          if (parsed.after) legacyUrls.push({ title: "Legacy After Result", url: parsed.after });
        }
      }
    } catch {
      if (typeof legacyScreenshotsJson === "string" && legacyScreenshotsJson.startsWith("/")) {
        legacyUrls.push({ title: "Legacy Chart", url: legacyScreenshotsJson });
      }
    }
  }

  // Group screenshots by stage
  const entryScreenshots = screenshots.filter((s) => s.stage === "ENTRY");
  const duringScreenshots = screenshots.filter((s) => s.stage === "DURING");
  const exitScreenshots = screenshots.filter((s) => s.stage === "EXIT");

  const totalCount = screenshots.length + legacyUrls.length;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFiles(Array.from(e.target.files));
      setUploadError(null);
    }
  };

  const handleUploadNew = async () => {
    if (selectedFiles.length === 0) return;
    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("stage", selectedStage);
      selectedFiles.forEach((file) => formData.append("file", file));

      const res = await fetch(`/api/trades/${tradeId}/screenshots`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload screenshots");
      }

      setScreenshots((prev) => [...prev, ...data.screenshots]);
      setSelectedFiles([]);
      setShowAddModal(false);
    } catch (err: unknown) {
      setUploadError(getErrorMessage(err, "Upload failed"));
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (screenshotId: string) => {
    if (!confirm("Are you sure you want to permanently delete this screenshot?")) return;

    setDeletingId(screenshotId);
    try {
      const res = await fetch(`/api/screenshots/${screenshotId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Failed to delete screenshot");
      }

      setScreenshots((prev) => prev.filter((s) => s.id !== screenshotId));
    } catch (err: unknown) {
      alert(getErrorMessage(err, "Could not delete screenshot"));
    } finally {
      setDeletingId(null);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const renderScreenshotCard = (item: TradeScreenshotItem) => {
    const isDeleting = deletingId === item.id;
    const url = item.signedUrl || "";

    return (
      <div
        key={item.id}
        className="group relative bg-secondary/30 border border-border rounded-xl overflow-hidden shadow-sm flex flex-col transition-all hover:border-primary/50"
      >
        <div className="relative aspect-video w-full bg-black/40 overflow-hidden flex items-center justify-center">
          {url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={url}
              alt={item.fileName}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="text-muted-foreground flex flex-col items-center">
              <FileImage className="w-8 h-8 opacity-40 mb-1" />
              <span className="text-xs">Storage path recorded</span>
            </div>
          )}

          {/* Hover actions overlay */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            {url && (
              <button
                type="button"
                onClick={() =>
                  setActiveModalImage({
                    url,
                    title: item.fileName,
                    stage: item.stage,
                  })
                }
                className="p-2 rounded-lg bg-background/80 hover:bg-background text-foreground backdrop-blur-sm transition-colors cursor-pointer"
                title="Enlarge"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => handleDelete(item.id)}
              disabled={isDeleting}
              className="p-2 rounded-lg bg-trade-red/80 hover:bg-trade-red text-white backdrop-blur-sm transition-colors cursor-pointer disabled:opacity-50"
              title="Delete Screenshot"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-2.5 flex items-center justify-between text-xs bg-card/60 border-t border-border/60">
          <span className="truncate max-w-[150px] font-medium" title={item.fileName}>
            {item.fileName}
          </span>
          <span className="text-muted-foreground shrink-0">{formatFileSize(item.fileSize)}</span>
        </div>
      </div>
    );
  };

  return (
    <>
      <section className="bg-card border border-border rounded-2xl p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Trade Screenshots
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {totalCount === 0 ? "No screenshots attached" : `${totalCount} screenshot(s) saved`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Screenshot
          </button>
        </div>

        {totalCount === 0 ? (
          <div className="aspect-video bg-secondary/20 rounded-xl border border-dashed border-border flex flex-col items-center justify-center p-6 text-center">
            <BarChart3 className="w-10 h-10 text-muted-foreground opacity-40 mb-2" />
            <p className="text-sm font-medium text-foreground">No screenshots for this trade</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs">
              Click &quot;Add Screenshot&quot; above to attach Entry, During, or Exit chart analysis.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Category A: Entry */}
            {entryScreenshots.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                    ENTRY SETUP ({entryScreenshots.length})
                  </span>
                  <span className="text-xs text-muted-foreground">Pre-trade analysis</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {entryScreenshots.map(renderScreenshotCard)}
                </div>
              </div>
            )}

            {/* Category B: During */}
            {duringScreenshots.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-border/50">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-trade-orange/10 text-trade-orange border border-trade-orange/20">
                    DURING TRADE ({duringScreenshots.length})
                  </span>
                  <span className="text-xs text-muted-foreground">Trade progression</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {duringScreenshots.map(renderScreenshotCard)}
                </div>
              </div>
            )}

            {/* Category C: Exit */}
            {exitScreenshots.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-border/50">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-trade-green/10 text-trade-green border border-trade-green/20">
                    EXIT RESULT ({exitScreenshots.length})
                  </span>
                  <span className="text-xs text-muted-foreground">Final outcome</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {exitScreenshots.map(renderScreenshotCard)}
                </div>
              </div>
            )}

            {/* Legacy screenshots */}
            {legacyUrls.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-border/50">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-secondary text-muted-foreground border border-border">
                    LEGACY SCREENSHOTS ({legacyUrls.length})
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {legacyUrls.map((leg, idx) => (
                    <div
                      key={idx}
                      className="group relative bg-secondary/30 border border-border rounded-xl overflow-hidden shadow-sm"
                    >
                      <div
                        onClick={() => setActiveModalImage({ url: leg.url, title: leg.title })}
                        className="aspect-video w-full bg-black/40 cursor-pointer overflow-hidden flex items-center justify-center"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={leg.url}
                          alt={leg.title}
                          className="w-full h-full object-cover transition-transform group-hover:scale-105"
                        />
                      </div>
                      <div className="p-2 text-xs font-medium text-foreground">{leg.title}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Add Screenshot Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="relative max-w-lg w-full bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h4 className="text-lg font-bold">Add Trade Screenshot</h4>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-muted-foreground hover:text-foreground rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {uploadError && (
              <div className="p-3 rounded-lg bg-trade-red/10 border border-trade-red/30 text-trade-red text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Stage Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Screenshot Category
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["ENTRY", "DURING", "EXIT"] as const).map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => setSelectedStage(stage)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      selectedStage === stage
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "bg-secondary text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    {stage === "ENTRY" ? "Entry Setup" : stage === "DURING" ? "During Trade" : "Exit Result"}
                  </button>
                ))}
              </div>
            </div>

            {/* File Dropzone */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-border hover:border-primary/50 bg-secondary/10 rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center gap-2"
            >
              <UploadCloud className="w-8 h-8 text-primary opacity-80" />
              <div className="text-xs">
                <p className="font-semibold text-foreground">Click to select images</p>
                <p className="text-muted-foreground mt-0.5">PNG, JPG, JPEG, WebP (Max 5 MB each)</p>
              </div>
              {selectedFiles.length > 0 && (
                <div className="mt-2 text-xs font-semibold text-primary">
                  {selectedFiles.length} file(s) selected
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                disabled={isUploading}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-border hover:bg-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUploadNew}
                disabled={isUploading || selectedFiles.length === 0}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-sm disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
              >
                {isUploading ? "Uploading..." : "Upload Screenshot(s)"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enlarged Lightbox Modal */}
      {activeModalImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActiveModalImage(null)}
        >
          <div
            className="relative max-w-5xl w-full max-h-[92vh] bg-card border border-border rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-card/90 backdrop-blur-md">
              <div className="flex items-center gap-2 truncate">
                {activeModalImage.stage && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-md bg-primary/10 text-primary border border-primary/20">
                    {activeModalImage.stage}
                  </span>
                )}
                <span className="font-semibold text-sm text-foreground truncate">
                  {activeModalImage.title}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={activeModalImage.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                  title="Open in new tab"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setActiveModalImage(null)}
                  className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Image Body */}
            <div className="p-4 flex items-center justify-center overflow-auto bg-black/60 max-h-[calc(92vh-70px)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeModalImage.url}
                alt={activeModalImage.title}
                className="max-h-[82vh] w-auto max-w-full object-contain rounded-lg shadow-lg"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
