import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

beforeEach(() => {
  window.localStorage.clear();
});

describe("public theme toggle", () => {
  it("switches the public shell theme and persists the preference", async () => {
    const user = userEvent.setup();
    render(
      <div data-public-theme data-theme="pixelmart-marketing">
        <ThemeToggle />
      </div>
    );

    await user.click(await screen.findByRole("button", { name: "Switch to dark mode" }));

    expect(document.querySelector("[data-public-theme]")).toHaveAttribute("data-theme", "pixelmart-marketing-dark");
    expect(window.localStorage.getItem("pixelmart:public-theme")).toBe("pixelmart-marketing-dark");
  });
});
