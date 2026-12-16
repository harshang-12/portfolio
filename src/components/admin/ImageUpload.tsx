"use client";
import { useState, useRef } from "react";
import Image from "next/image";
import { Upload, Trash2, Image as ImageIcon, FileText, ExternalLink } from "lucide-react";

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
  accept?: string;
}

export default function ImageUpload({
  value,
  onChange,
  label = "Image / Icon",
  hint,
  accept = "image/*,image/svg+xml",
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    // Delete previous uploaded file if it exists
    if (value && value.startsWith("/public/")) {
      try {
        await fetch("/api/upload/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: value }),
        });
      } catch {}
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        onChange(data.url);
      } else {
        const err = await res.json();
        setError(err.error || "Upload failed");
      }
    } catch {
      setError("Upload error. Please try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const isPdfOnly = accept.includes("pdf") && !accept.includes("image");
  const isPdfValue = Boolean(value && value.toLowerCase().endsWith(".pdf"));

  const handleClear = async () => {
    if (value && value.startsWith("/public/")) {
      if (!confirm("Delete this file from the server?")) return;
      try {
        await fetch("/api/upload/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: value }),
        });
      } catch {}
    }
    onChange("");
  };

  return (
    <div className="w-full min-w-0">
      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{label}</label>
      {hint && <p className="text-[10px] text-slate-500 mb-3">{hint}</p>}

      <div className="flex items-start gap-3 min-w-0">
        {/* Preview */}
        <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center overflow-hidden shrink-0">
          {value ? (
            isPdfValue ? (
              <div className="flex flex-col items-center justify-center text-indigo-400">
                <FileText className="h-6 w-6" />
                <span className="text-[9px] font-bold uppercase mt-0.5">PDF</span>
              </div>
            ) : (
              <Image src={value} alt="preview" fill sizes="64px" unoptimized className="object-contain p-1" />
            )
          ) : isPdfOnly ? (
            <FileText className="h-6 w-6 text-slate-600" />
          ) : (
            <ImageIcon className="h-6 w-6 text-slate-600" />
          )}
        </div>

        {/* Controls */}
        <div className="flex-1 min-w-0 space-y-2">
          <label className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold uppercase tracking-wider cursor-pointer transition-all w-full ${
            uploading
              ? "bg-slate-900 border-white/5 text-slate-500 cursor-wait"
              : "bg-slate-900 border-white/10 text-slate-300 hover:border-indigo-500/30 hover:text-indigo-300"
          }`}>
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Uploading…" : "Upload File"}
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>

          {value && (
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[10px] text-slate-500 font-mono truncate min-w-0 flex-1 bg-slate-950 px-2 py-1 rounded">{value}</span>
              {isPdfValue && (
                <a
                  href={value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg bg-slate-900 border border-white/10 text-slate-400 hover:text-indigo-300 transition-colors shrink-0"
                  title="Open PDF"
                >
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <button
                type="button"
                onClick={handleClear}
                className="p-1.5 rounded-lg bg-red-950/30 border border-red-500/10 text-red-400 hover:bg-red-900/30 transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          )}

          {error && <p className="text-[10px] text-red-400">{error}</p>}
        </div>
      </div>
    </div>
  );
}
