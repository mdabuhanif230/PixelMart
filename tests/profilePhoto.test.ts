import { describe, expect, it, vi } from "vitest";
import { profilePhotoToDataUrl, resolvePhotoUrl } from "@/lib/image";
import { mediaUrlSafe, photoUrlError } from "@/lib/utils";

vi.mock("@/lib/api", () => ({ api: { get: vi.fn() } }));

describe("profile photo persistence", () => {
  it("converts a selected image into a self-contained data URL", async () => {
    const file = new File(["hello"], "avatar.png", { type: "image/png" });
    const dataUrl = await profilePhotoToDataUrl(file);

    expect(dataUrl).toMatch(/^data:image\/png;base64,/);
    expect(mediaUrlSafe(dataUrl)).toBe(dataUrl);
  });

  it("keeps data URLs unchanged while resolving relative upload paths to the API host", () => {
    const dataUrl = "data:image/jpeg;base64,AAAA";
    expect(mediaUrlSafe(dataUrl)).toBe(dataUrl);
    expect(mediaUrlSafe("/uploads/123-avatar.jpg")).toMatch(/^https?:\/\/[^/]+\/uploads\/123-avatar\.jpg$/);
  });

  it("accepts imgbb share links, direct links and data URLs", () => {
    expect(photoUrlError("https://ibb.co.com/Q7p2FQJh")).toBeNull();
    expect(photoUrlError("https://i.ibb.co/Q7p2FQJh")).toBeNull();
    expect(photoUrlError("data:image/png;base64,AAAA")).toBeNull();
    expect(photoUrlError("javascript:alert(1)")).toMatch(/valid image URL/i);
  });

  it("resolves imgbb share links through the API", async () => {
    const { api } = await import("@/lib/api");
    vi.mocked(api.get).mockResolvedValue({ url: "https://i.ibb.co.com/SD5hXy6H/photo.png" });
    const resolved = await resolvePhotoUrl("https://ibb.co.com/Q7p2FQJh");
    expect(resolved).toBe("https://i.ibb.co.com/SD5hXy6H/photo.png");
    expect(api.get).toHaveBeenCalledWith("/media/resolve", {
      query: { url: "https://ibb.co.com/Q7p2FQJh" },
      anonymous: true,
    });
  });
});
