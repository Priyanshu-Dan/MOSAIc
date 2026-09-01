"use client";

import { useCallback, useRef, useState } from "react";
import { Upload, CheckCircle2, XCircle, Loader2, Link as LinkIcon, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUpload, UploadResult } from "@/hooks/use-upload";
import { Button } from "@/components/ui/button";

const ALLOWED_EXT = [".pdf", ".txt", ".md", ".csv", ".docx", ".png", ".jpg", ".jpeg", ".pptx"];

interface UploadZoneProps {
  onSuccess?: (result: UploadResult) => void;
  className?: string;
}

export function UploadZone({ onSuccess, className }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [activeTab, setActiveTab] = useState<"file" | "url">("file");
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { loading, error, result, step, upload, uploadUrl, reset } = useUpload();

  const handleFile = useCallback(
    async (file: File) => {
      const ext = "." + (file.name.split(".").pop() ?? "").toLowerCase();
      if (!ALLOWED_EXT.includes(ext)) {
        return;
      }
      try {
        const r = await upload(file);
        onSuccess?.(r);
      } catch (_) {
        // error surfaced via state
      }
    },
    [upload, onSuccess]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );
  
  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    try {
      const r = await uploadUrl(urlInput.trim());
      onSuccess?.(r);
    } catch (_) {}
  };

  if (result) {
    return (
      <div
        className={cn(
          "rounded-xl border p-6 text-center",
          "border-[color:var(--mosaic-teal)] bg-[color:var(--mosaic-teal-subtle)]",
          className
        )}
      >
        <CheckCircle2 className="mx-auto mb-3 size-8" style={{ color: "var(--mosaic-teal)" }} />
        <p className="text-sm font-medium text-foreground mb-1">
          Document processed successfully
        </p>
        <p className="text-xs text-muted-foreground mb-4">
          {result.chunks_stored ?? result.chunks_processed ?? 0} chunks indexed and stored.
        </p>
        <Button variant="outline" size="sm" onClick={() => {
          setUrlInput("");
          reset();
        }}>
          Upload another
        </Button>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="mb-4 flex items-center justify-center gap-2">
        <button
          onClick={() => setActiveTab("file")}
          disabled={loading}
          className={cn(
            "flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
            activeTab === "file" 
              ? "bg-[color:var(--mosaic-teal-subtle)] text-[color:var(--mosaic-teal)]" 
              : "bg-transparent text-muted-foreground hover:bg-card"
          )}
        >
          <FileText className="size-3.5" />
          File Upload
        </button>
        <button
          onClick={() => setActiveTab("url")}
          disabled={loading}
          className={cn(
            "flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
            activeTab === "url" 
              ? "bg-[color:var(--mosaic-teal-subtle)] text-[color:var(--mosaic-teal)]" 
              : "bg-transparent text-muted-foreground hover:bg-card"
          )}
        >
          <LinkIcon className="size-3.5" />
          Web URL
        </button>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label="Upload document"
        onDragOver={(e) => { e.preventDefault(); if (activeTab === "file") setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => activeTab === "file" && handleDrop(e)}
        onClick={() => activeTab === "file" && !loading && inputRef.current?.click()}
        className={cn(
          "relative rounded-xl border-2 border-dashed p-10 text-center transition-all duration-200",
          activeTab === "file" && !loading ? "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" : "",
          dragging
            ? "scale-[1.01] border-[color:var(--mosaic-teal)] bg-[color:var(--mosaic-teal-subtle)]"
            : "border-border bg-card hover:border-[color:var(--mosaic-teal)]/50 hover:bg-[color:var(--mosaic-teal-subtle)]"
        )}
      >
        {activeTab === "file" && (
          <input
            ref={inputRef}
            type="file"
            accept={ALLOWED_EXT.join(",")}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            className="hidden"
            disabled={loading}
          />
        )}

        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="size-8 animate-spin" style={{ color: "var(--mosaic-teal)" }} />
            <p className="text-sm font-medium text-foreground capitalize">
              {step}...
            </p>
            <p className="text-xs text-muted-foreground">
              Please wait while mosAIc securely processes your content.
            </p>
          </div>
        ) : activeTab === "file" ? (
          <div className="flex flex-col items-center gap-3">
            <div
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-xl transition-colors duration-200",
                dragging ? "bg-[color:var(--mosaic-teal)] text-white" : "bg-muted text-muted-foreground"
              )}
            >
              <Upload className="size-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                {dragging ? "Drop to upload" : "Drop a file or click to browse"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                PDF &bull; DOCX &bull; TXT &bull; MD &bull; CSV &bull; PNG &bull; JPG &bull; PPTX
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUrlSubmit} className="flex flex-col items-center gap-3 max-w-sm mx-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-muted-foreground mb-2">
              <LinkIcon className="size-5" />
            </div>
            <p className="text-sm font-medium text-foreground">Import from Web</p>
            <div className="flex w-full gap-2 mt-2">
              <input 
                type="url" 
                placeholder="https://example.com/article" 
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                required
                className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--mosaic-teal)]"
              />
              <Button type="submit" disabled={!urlInput.trim()}>
                Fetch
              </Button>
            </div>
          </form>
        )}
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-3">
          <XCircle className="size-4 flex-shrink-0 text-destructive mt-0.5" />
          <div className="flex flex-col text-left">
            <p className="text-sm font-medium text-destructive">Processing failed</p>
            <p className="text-xs text-destructive/90 break-words">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
