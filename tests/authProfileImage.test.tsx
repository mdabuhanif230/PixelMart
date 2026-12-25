import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useSession } from "@/lib/auth-client";

describe("authenticated profile image", () => {
  it("uses the auth provider photo when the marketplace profile has none", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const providerImage = "https://example.com/provider-avatar.jpg";
    queryClient.setQueryData(["better-auth-session"], {
      user: {
        id: "user-1",
        name: "Mina Rahman",
        email: "mina@example.com",
        image: providerImage,
      },
      session: { id: "session-1", userId: "user-1" },
    });
    queryClient.setQueryData(["me", "user-1"], {
      id: "user-1",
      name: "Mina Rahman",
      email: "mina@example.com",
      image: "",
      role: "buyer",
    });

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useSession(), { wrapper });

    await waitFor(() => {
      expect(result.current.user?.image).toBe(providerImage);
    });

    queryClient.clear();
  });
});
