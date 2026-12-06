"use client";

import { useState, useRef, ChangeEvent, DragEvent } from "react";
import {
  UploadCloud,
  Image as ImageIcon,
  Trash2,
  AlertCircle,
  Eye,
  Plus,
} from "lucide-react";

export interface SelectedScreenshotFile {
  id: string;
  file: File;
  previewUrl: string;
  stage: "ENTRY" | "DURING" | "EXIT";
}

interface ScreenshotUploadSectionProps {
  sectionId: string;
  stepNumber: string | number;
  stage: "ENTRY" | "DURING" | "EXIT";
  title: string;
  categoryLabel: string;
  description: string;
  files: SelectedScreenshotFile[];
  onAddFiles: (files: SelectedScreenshotFile[]) => void;
  onRemoveFile: (id: string) => void;
  isUploading?: boolean;
}

export function ScreenshotUploadSection({
  sectionId,
  stepNumber,
  stage,
  title,
  categoryLabel,
  description,
  files,
  onAddFiles,
  onRemoveFile,
  isUploading = false,
}: ScreenshotUploadSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [previewModalUrl, setPreviewModalUrl] = useState<string | null>(null);

  const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
  const maxSizeBytes = 5 * 1024 * 1024; // 5 MB limit per image

  const validateAndAddFiles = (fileList: FileList | File[]) => {
    setErrorMessage(null);
    const newItems: SelectedScreenshotFile[] = [];
    const errors: string[] = [];

    Array.from(fileList).forEach((file) => {
      if (!allowedTypes.includes(file.type)) {
        errors.push(`"${file.name}" has an unsupported format. Use PNG, JPG, JPEG, or WebP.`);
        return;
      }

      if (file.size > maxSizeBytes) {
        errors.push(`"${file.name}" exceeds the 5 MB limit.`);
        return;
      }

      const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      const previewUrl = URL.createObjectURL(file);
      newItems.push({
        id,
        file,
        previewUrl,
        stage,
      });
    });

    if (errors.length > 0) {
      setErrorMessage(errors.join(" "));
    }

    if (newItems.length > 0) {
      onAddFiles(newItems);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndAddFiles(e.target.files);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndAddFiles(e.dataTransfer.files);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getStageBadgeColor = () => {
    switch (stage) {
      case "ENTRY":
        return "bg-primary/10 text-primary border-primary/20";
      case "DURING":
        return "bg-trade-orange/10 text-trade-orange border-trade-orange/20";
      case "EXIT":
        return "bg-trade-green/10 text-trade-green border-trade-green/20";
    }
  };

  return (
    <div
      id={sectionId}
      className="bg-card border border-border rounded-2xl p-6 shadow-sm transition-all duration-200"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-semibold">
              {stepNumber}
            </div>
            {title}
          </h2>
          <p className="text-xs text-muted-foreground mt-1 ml-10">
            {description}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full border ${getStageBadgeColor()}`}
          >
            {categoryLabel} ({files.length})
          </span>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/jpg,image/webp"
        onChange={handleInputChange}
        className="hidden"
      />

      {/* Error alert */}
      {errorMessage && (
        <div className="mb-4 p-3 rounded-lg bg-trade-red/10 border border-trade-red/30 text-trade-red text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Selected Images Grid */}
      {files.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-4">
          {files.map((item) => (
            <div
              key={item.id}
              className="group relative bg-secondary/30 border border-border rounded-xl overflow-hidden shadow-sm flex flex-col transition-all hover:border-primary/50"
            >
              {/* Thumbnail */}
              <div className="relative aspect-video w-full bg-black/40 overflow-hidden flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt={item.file.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Hover actions overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewModalUrl(item.previewUrl)}
                    className="p-2 rounded-lg bg-background/80 hover:bg-background text-foreground backdrop-blur-sm transition-colors cursor-pointer"
                    title="Enlarge Image"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveFile(item.id)}
                    disabled={isUploading}
                    className="p-2 rounded-lg bg-trade-red/80 hover:bg-trade-red text-white backdrop-blur-sm transition-colors cursor-pointer disabled:opacity-50"
                    title="Remove Image"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Card Footer: Name and Size */}
              <div className="p-2.5 flex items-center justify-between text-xs bg-card/60 border-t border-border/60">
                <span className="truncate max-w-[140px] font-medium text-foreground" title={item.file.name}>
                  {item.file.name}
                </span>
                <span className="text-muted-foreground shrink-0">
                  {formatFileSize(item.file.size)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dropzone / Add More Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-2 ${
          isDragging
            ? "border-primary bg-primary/10 scale-[0.99]"
            : "border-border hover:border-primary/50 hover:bg-secondary/30 bg-secondary/10"
        }`}
      >
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary transition-transform duration-200 group-hover:scale-110">
          {files.length > 0 ? <Plus className="w-5 h-5" /> : <UploadCloud className="w-5 h-5" />}
        </div>

        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-foreground">
            {files.length > 0
              ? `Add more ${title.toLowerCase()} (Click or drag & drop)`
              : `Click or drag and drop charts here`}
          </p>
          <p className="text-xs text-muted-foreground">
            PNG, JPG, JPEG, or WebP (max 5 MB each, multiple files supported)
          </p>
        </div>

        <div className="mt-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-secondary text-foreground border border-border">
            <ImageIcon className="w-3.5 h-3.5" />
            Browse from device
          </span>
        </div>
      </div>

      {/* Lightbox Preview Modal */}
      {previewModalUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setPreviewModalUrl(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-card border border-border rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 border-b border-border flex justify-between items-center bg-card">
              <span className="text-sm font-semibold text-foreground">
                {title} Preview
              </span>
              <button
                type="button"
                onClick={() => setPreviewModalUrl(null)}
                className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 bg-secondary rounded-lg"
              >
                Close
              </button>
            </div>
            <div className="p-4 flex items-center justify-center bg-black/60 max-h-[80vh] overflow-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewModalUrl}
                alt="Enlarged preview"
                className="max-h-[75vh] w-auto max-w-full object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
