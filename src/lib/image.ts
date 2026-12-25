import { api } from "@/lib/api";

/**
 * Turn a selected profile photo into a compact, self-contained data URL.
 *
 * Files uploaded to the Express server's local `uploads/` folder disappear when
 * that host restarts or redeploys (e.g. ephemeral free tiers), leaving every
 * avatar pointing at a dead `/uploads/...` path. A resized data URL stored on
 * the user document survives redeploys and renders on any domain.
 */
const MAX_DIMENSION = 360;
const MAX_RAW_BYTES = 700_000;

export async function profilePhotoToDataUrl(file: File): Promise<string> {
  // Keep SVGs crisp and GIFs animated; both are usually small already.
  if (file.type === "image/svg+xml" || file.type === "image/gif") {
    if (file.size > MAX_RAW_BYTES) throw new Error("Choose an image smaller than 700 KB.");
    return readAsDataUrl(file);
  }

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is unavailable");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    return canvas.toDataURL("image/jpeg", 0.82);
  } catch {
    // Older browsers / jsdom: store the original data URL if it is small enough.
    if (file.size > MAX_RAW_BYTES) throw new Error("Choose an image smaller than 700 KB.");
    return readAsDataUrl(file);
  }
}

/** Convert an imgbb share page to its direct image link via the API. */
export async function resolvePhotoUrl(value: string): Promise<string> {
  const url = value.trim();
  if (!/^https?:\/\/(?:www\.)?(?:i\.)?ibb\.co(?:\.com)?\//i.test(url)) return url;
  const res = await api.get<{ url: string }>("/media/resolve", { query: { url }, anonymous: true });
  return res.url;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}
