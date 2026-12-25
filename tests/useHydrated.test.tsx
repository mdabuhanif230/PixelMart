import { describe, expect, it, vi } from "vitest";
import { waitFor } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { useHydrated } from "@/lib/useHydrated";

function HydrationStatus() {
  const hydrated = useHydrated();
  return <p>{hydrated ? "ready" : "loading"}</p>;
}

describe("useHydrated", () => {
  it("hydrates the server snapshot before revealing client-only content", async () => {
    const container = document.createElement("div");
    container.innerHTML = renderToString(<HydrationStatus />);
    document.body.append(container);
    const onRecoverableError = vi.fn();
    const root = hydrateRoot(container, <HydrationStatus />, { onRecoverableError });

    await waitFor(() => expect(container).toHaveTextContent("ready"));
    expect(onRecoverableError).not.toHaveBeenCalled();

    root.unmount();
    container.remove();
  });
});
