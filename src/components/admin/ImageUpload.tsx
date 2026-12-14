"use client";
import { useState, useRef } from "react";
import { Upload, Trash2, Image as ImageIcon } from "lucide-react";

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
}

export default function ImageUpload({ value, onChange, label = "Image / Icon", hint }: ImageUploadProps) {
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

  const handleClear = async () => {
    if (value && value.startsWith("/public/")) {
      if (!confirm("Delete this image file from the server?")) return;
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
    <div>
      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{label}</label>
      {hint && <p className="text-[10px] text-slate-500 mb-3">{hint}</p>}

      <div className="flex items-start gap-3">
        {/* Preview */}
        <div className="w-16 h-16 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center overflow-hidden shrink-0">
          {value ? (
            <img src={value} alt="preview" className="w-full h-full object-contain p-1" />
          ) : (
            <ImageIcon className="h-6 w-6 text-slate-600" />
          )}
        </div>

        {/* Controls */}
        <div className="flex-1 space-y-2">
          <label className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold uppercase tracking-wider cursor-pointer transition-all ${
            uploading
              ? "bg-slate-900 border-white/5 text-slate-500 cursor-wait"
              : "bg-slate-900 border-white/10 text-slate-300 hover:border-indigo-500/30 hover:text-indigo-300"
          }`}>
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Uploading…" : "Upload File"}
            <input
              ref={inputRef}
              type="file"
              accept="image/*,image/svg+xml"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>

          {value && (
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-500 font-mono truncate flex-1 bg-slate-950 px-2 py-1 rounded">{value}</span>
              <button
                type="button"
                onClick={handleClear}
                className="p-1.5 rounded-lg bg-red-950/30 border border-red-500/10 text-red-400 hover:bg-red-900/30 transition-colors cursor-pointer"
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
