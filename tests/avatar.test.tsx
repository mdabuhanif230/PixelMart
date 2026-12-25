import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar } from "@/components/shared/Avatar";

describe("Avatar", () => {
  it("falls back to an illustrated avatar when the profile image cannot load", () => {
    render(
      <Avatar name="Mina Rahman" src="https://example.com/avatar.jpg" />
    );

    fireEvent.error(screen.getByRole("img", { name: "Mina Rahman" }));

    expect(screen.getByRole("img", { name: "MR" })).toBeInTheDocument();
  });
});
