"use client";

import { useCallback, useRef, useState } from "react";
import { Upload, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUpload } from "@/hooks/use-upload";
import { Button } from "@/components/ui/button";

const ALLOWED_EXT = [".pdf", ".txt", ".md", ".csv", ".docx", ".png", ".jpg", ".jpeg", ".pptx"];

interface UploadZoneProps {
  onSuccess?: (result: { document_id: string; chunks_processed: number }) => void;
  className?: string;
}

export function UploadZone({ onSuccess, className }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { loading, error, result, upload, reset } = useUpload();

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
          Document processed
        </p>
        <p className="text-xs text-muted-foreground mb-4">
          {result.chunks_processed} chunks indexed
        </p>
        <Button variant="outline" size="sm" onClick={reset}>
          Upload another
        </Button>
      </div>
    );
  }

  return (
    <div className={className}>
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload document — click or drag a file here"
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !loading && inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && !loading && inputRef.current?.click()}
        className={cn(
          "relative cursor-pointer rounded-xl border-2 border-dashed p-10 text-center",
          "transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          dragging
            ? "scale-[1.01] border-[color:var(--mosaic-teal)] bg-[color:var(--mosaic-teal-subtle)]"
            : "border-border bg-card hover:border-[color:var(--mosaic-teal)]/50 hover:bg-[color:var(--mosaic-teal-subtle)]"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_EXT.join(",")}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
          className="hidden"
          disabled={loading}
        />

        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="size-8 animate-spin" style={{ color: "var(--mosaic-teal)" }} />
            <p className="text-sm font-medium text-foreground">Processing document…</p>
            <p className="text-xs text-muted-foreground">Parsing · Chunking · Embedding</p>
          </div>
        ) : (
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
                PDF · DOCX · TXT · MD · CSV · PNG · JPG · PPTX
              </p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2">
          <XCircle className="size-4 flex-shrink-0 text-destructive" />
          <p className="text-xs text-destructive">{error}</p>
        </div>
      )}
    </div>
  );
}
