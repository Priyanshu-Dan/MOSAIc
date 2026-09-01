"use client";

import { useState } from "react";

export interface UploadResult {
  status: string;
  document_id: string;
  chunks_processed?: number;
  chunks_stored?: number;
}

interface UploadState {
  loading: boolean;
  error: string | null;
  result: UploadResult | null;
  step: "idle" | "uploading" | "processing" | "extracting" | "completed";
}

export function useUpload() {
  const [state, setState] = useState<UploadState>({
    loading: false,
    error: null,
    result: null,
    step: "idle",
  });

  const upload = async (file: File): Promise<UploadResult> => {
    setState({ loading: true, error: null, result: null, step: "uploading" });
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      setTimeout(() => {
        setState((s) => s.loading ? { ...s, step: "processing" } : s);
      }, 1500);
      setTimeout(() => {
        setState((s) => s.loading ? { ...s, step: "extracting" } : s);
      }, 4000);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message ?? data?.detail ?? `Upload failed (${res.status})`);
      
      setState({ loading: false, error: null, result: data, step: "completed" });
      return data as UploadResult;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error during upload";
      setState({ loading: false, error: message, result: null, step: "idle" });
      throw err;
    }
  };
  
  const uploadUrl = async (url: string): Promise<UploadResult> => {
    setState({ loading: true, error: null, result: null, step: "processing" });
    try {
      setTimeout(() => {
        setState((s) => s.loading ? { ...s, step: "extracting" } : s);
      }, 2000);

      const res = await fetch("/api/url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message ?? data?.detail ?? `Upload failed (${res.status})`);
      
      setState({ loading: false, error: null, result: data, step: "completed" });
      return data as UploadResult;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error during url ingestion";
      setState({ loading: false, error: message, result: null, step: "idle" });
      throw err;
    }
  };

  const reset = () => setState({ loading: false, error: null, result: null, step: "idle" });

  return { ...state, upload, uploadUrl, reset };
}
