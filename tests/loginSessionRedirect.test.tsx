import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  useSession: vi.fn(),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/components/layout/Navbar", () => ({
  dashboardPath: (role: string) => `/dashboard/${role}`,
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: { signIn: { email: vi.fn(), social: vi.fn() } },
  useSession: mocks.useSession,
}));

vi.mock("@/lib/api", () => ({
  api: { get: vi.fn() },
  clearToken: vi.fn(),
}));

import LoginPage from "@/app/(public)/login/page";

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ googleEnabled: true }),
  }));
  mocks.useSession.mockReturnValue({
    user: { id: "user-1", name: "Mina", role: "buyer" },
    loading: false,
    isAuthenticated: true,
    refetch: vi.fn(),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("login page session guard", () => {
  it("redirects signed-in users without showing login or Google sign-in", async () => {
    render(<LoginPage />);

    expect(screen.getByRole("status")).toHaveTextContent("already signed in");
    expect(screen.queryByRole("button", { name: /continue with google/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Welcome back" })).not.toBeInTheDocument();
    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith("/dashboard/buyer");
    });
  });
});
