"use client";

import { useState } from "react";

interface UploadResult {
  status: string;
  document_id: string;
  chunks_processed: number;
}

interface UploadState {
  loading: boolean;
  error: string | null;
  result: UploadResult | null;
}

export function useUpload() {
  const [state, setState] = useState<UploadState>({
    loading: false,
    error: null,
    result: null,
  });

  const upload = async (file: File): Promise<UploadResult> => {
    setState({ loading: true, error: null, result: null });
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail ?? `Upload failed (${res.status})`);
      setState({ loading: false, error: null, result: data });
      return data as UploadResult;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error during upload";
      setState({ loading: false, error: message, result: null });
      throw err;
    }
  };

  const reset = () => setState({ loading: false, error: null, result: null });

  return { ...state, upload, reset };
}
