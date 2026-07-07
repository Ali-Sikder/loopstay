"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type GalleryImage = { id: string; url: string };

export default function GalleryManager({ images }: { images: GalleryImage[] }) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.set("kind", "gallery");
      form.set("file", file);
      const res = await fetch("/api/staff/content/upload", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not upload the image.");
        return;
      }
      router.refresh();
    } catch {
      setError("Something went wrong uploading the image.");
    } finally {
      setUploading(false);
    }
  }

  async function onDelete(id: string) {
    setDeletingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/staff/content/gallery/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not remove the image.");
        return;
      }
      router.refresh();
    } catch {
      setError("Something went wrong removing the image.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <div>
        <h2 className="text-sm font-medium text-slate-700">Gallery</h2>
        <p className="mt-1 text-xs text-slate-500">Optional photos shown to guests in the portal.</p>
      </div>

      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

      {images.length > 0 ? (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((img) => (
            <div key={img.id} className="group relative overflow-hidden rounded-lg border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt="" className="h-24 w-full object-cover" />
              <button
                type="button"
                onClick={() => onDelete(img.id)}
                disabled={deletingId === img.id}
                className="absolute right-1 top-1 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100 disabled:opacity-60"
              >
                {deletingId === img.id ? "…" : "Remove"}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No gallery images yet.</p>
      )}

      <div>
        <input
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          disabled={uploading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) onUpload(file);
          }}
          className="text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
        />
        {uploading ? <span className="ml-2 text-xs text-slate-400">Uploading…</span> : null}
      </div>
    </div>
  );
}
