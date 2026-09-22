"use client";

import { useRef, useState } from "react";
import { ImageSquare, Trash, UploadSimple } from "@phosphor-icons/react";
import { toast } from "sonner";
import { IMAGE_ACCEPT, uploadImage } from "./upload";
import { cx, inputClass } from "./ui";

/**
 * Image picker: upload to Supabase Storage or paste a URL. Shows a preview.
 * `onUploaded` receives the original file name (e.g. to seed alt text).
 */
export function ImageField({
  id,
  value,
  onChange,
  folder = "posts",
  fallbackUrl,
  fallbackLabel,
  invalid,
  describedBy,
  onUploaded,
}: {
  id: string;
  value: string | null;
  onChange: (url: string | null) => void;
  folder?: "posts" | "site";
  /** Shown faded when no value is set (e.g. OG falls back to cover). */
  fallbackUrl?: string | null;
  fallbackLabel?: string;
  invalid?: boolean;
  describedBy?: string;
  onUploaded?: (fileName: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const preview = value || fallbackUrl || null;

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file, folder);
      onChange(url);
      onUploaded?.(file.name);
      toast.success("Image uploaded.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        className={cx(
          "relative flex aspect-[1.91/1] items-center justify-center overflow-hidden rounded-xl border border-dashed bg-white",
          invalid ? "border-red-700/50" : "border-charcoal/20"
        )}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void handleFile(e.dataTransfer.files?.[0]);
        }}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary remote URLs; next/image would need remotePatterns
          <img
            src={preview}
            alt=""
            className={cx("h-full w-full object-cover", !value && "opacity-45")}
          />
        ) : (
          <div className="flex flex-col items-center gap-2 px-4 text-center text-charcoal/45">
            <ImageSquare size={30} weight="light" />
            <span className="text-[12.5px]">Drop an image, upload, or paste a URL</span>
          </div>
        )}
        {!value && fallbackUrl && fallbackLabel && (
          <span className="absolute left-2 top-2 rounded-full bg-charcoal/75 px-2.5 py-1 text-[11px] font-medium text-bone-white">
            {fallbackLabel}
          </span>
        )}
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-bone-white/80 text-[13px] font-medium">
            Uploading…
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <input
          ref={fileRef}
          type="file"
          accept={IMAGE_ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 bg-white px-3 py-2 text-[13px] font-medium hover:border-charcoal/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta disabled:opacity-50"
        >
          <UploadSimple size={15} />
          Upload
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium text-charcoal/60 hover:bg-red-50 hover:text-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
          >
            <Trash size={15} />
            Remove
          </button>
        )}
      </div>

      <div>
        <label htmlFor={id} className="sr-only">
          Image URL
        </label>
        <input
          id={id}
          type="url"
          inputMode="url"
          placeholder="…or paste an image URL (https://)"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value.trim() ? e.target.value : null)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cx(inputClass, "text-[13px]")}
        />
      </div>
    </div>
  );
}
