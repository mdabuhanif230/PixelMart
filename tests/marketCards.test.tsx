import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Product } from "@/lib/types";
import { MarketProductCard } from "@/components/home/MarketCards";

const mocks = vi.hoisted(() => ({
  useSession: vi.fn(),
  mutateAsync: vi.fn(),
  push: vi.fn(),
  toastInfo: vi.fn(),
  toastSuccess: vi.fn(),
  toastWarning: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...rest}>{children}</a>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock("@/lib/auth-client", () => ({
  useSession: mocks.useSession,
}));

vi.mock("@/lib/queries", () => ({
  useToggleWishlist: () => ({ mutateAsync: mocks.mutateAsync, isPending: false }),
}));

vi.mock("@/lib/toast", () => ({
  toast: {
    info: mocks.toastInfo,
    success: mocks.toastSuccess,
    warning: mocks.toastWarning,
    error: mocks.toastError,
  },
}));

const product: Product = {
  _id: "product-1",
  name: "Dashboard UI Kit",
  seller: "seller-1",
  category: "category-1",
  categoryName: "UI Kits",
  shortDescription: "A useful dashboard kit",
  thumbnail: "https://example.test/thumbnail.png",
  previews: [],
  price: 20,
  discountPrice: null,
  tags: ["dashboard"],
  fileType: "FIG",
  fileSize: "2 MB",
  totalSales: 0,
  ratingAvg: 4.5,
  ratingCount: 2,
  createdAt: "2026-01-01",
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.mutateAsync.mockResolvedValue({});
  mocks.useSession.mockReturnValue({
    user: { id: "buyer-1", role: "buyer", wishlist: [] },
    isAuthenticated: true,
    loading: false,
  });
});

describe("MarketProductCard wishlist", () => {
  it("shows both API-backed trending and discount badges when applicable", () => {
    render(<MarketProductCard product={{ ...product, discountPrice: 15 }} badge="Trending" />);

    expect(screen.getByText("Trending")).toBeInTheDocument();
    expect(screen.getByText("-25%")).toBeInTheDocument();
  });

  it("adds a product to the signed-in buyer's wishlist", async () => {
    render(<MarketProductCard product={product} />);

    await userEvent.click(screen.getByRole("button", { name: "Save Dashboard UI Kit to wishlist" }));

    await waitFor(() => {
      expect(mocks.mutateAsync).toHaveBeenCalledWith({ productId: product._id, add: true });
    });
    expect(mocks.toastSuccess).toHaveBeenCalledWith("Saved to wishlist");
  });

  it("sends guests to login instead of pretending the product was saved", async () => {
    mocks.useSession.mockReturnValue({ user: null, isAuthenticated: false, loading: false });
    render(<MarketProductCard product={product} />);

    await userEvent.click(screen.getByRole("button", { name: "Save Dashboard UI Kit to wishlist" }));

    expect(mocks.push).toHaveBeenCalledWith("/login?redirect=%2F");
    expect(mocks.mutateAsync).not.toHaveBeenCalled();
    expect(mocks.toastInfo).toHaveBeenCalled();
  });
});
