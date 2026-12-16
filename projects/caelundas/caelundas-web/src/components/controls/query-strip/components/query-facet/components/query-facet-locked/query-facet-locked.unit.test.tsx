import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QueryFacetLocked } from "./query-facet-locked";

const REASON = "Set by the Month layout";

function renderLocked(): HTMLElement {
  render(
    <QueryFacetLocked
      label="Month"
      reason={REASON}
    />,
  );

  return screen.getByRole("button", { name: "Month" });
}

describe(QueryFacetLocked, () => {
  it("looks like any facet, without the pointer", () => {
    const button = renderLocked();

    expect(button.className).toContain("cursor-default");
    expect(button.className).not.toMatch(/(?:^|\s)opacity-/u);
    expect(button.hasAttribute("disabled")).toBe(false);
    expect(button.getAttribute("aria-disabled")).toBe("true");
  });

  it("is a single button with no menu or ellipsis", () => {
    const button = renderLocked();

    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.queryByTestId("query-facet-ellipsis")).toBeNull();
    expect(button.getAttribute("aria-haspopup")).toBeNull();
  });

  it("is described by the reason, which sits in the document", () => {
    const button = renderLocked();

    expect(button.getAttribute("aria-describedby")).not.toBeNull();
    expect(
      button.ownerDocument.querySelector(
        `#${CSS.escape(button.getAttribute("aria-describedby") ?? "")}`,
      )?.textContent,
    ).toBe(REASON);
  });

  it("draws no title of its own, which would be a second tooltip", () => {
    expect(renderLocked().hasAttribute("title")).toBe(false);
  });

  it("explains itself on hover", async () => {
    const button = renderLocked();

    fireEvent.pointerEnter(button);
    fireEvent.mouseEnter(button);
    fireEvent.mouseMove(button);

    const tooltip = await screen.findByRole("tooltip");

    expect(tooltip.textContent).toBe(REASON);
  });

  it("explains itself on focus", async () => {
    const button = renderLocked();

    fireEvent.focus(button);

    const tooltip = await screen.findByRole("tooltip");

    expect(tooltip.textContent).toBe(REASON);
  });

  it("explains itself on a tap, and a second tap closes it", async () => {
    const button = renderLocked();

    fireEvent.click(button);

    const tooltip = await screen.findByRole("tooltip");

    expect(tooltip.textContent).toBe(REASON);

    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).toBeNull();
    });
  });

  it("closes on Escape", async () => {
    const button = renderLocked();

    fireEvent.click(button);
    await screen.findByRole("tooltip");
    fireEvent.keyDown(button, { key: "Escape" });

    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).toBeNull();
    });
  });

  it("closes on a tap elsewhere", async () => {
    const button = renderLocked();

    fireEvent.click(button);
    await screen.findByRole("tooltip");
    fireEvent.pointerDown(document.body);
    fireEvent.mouseDown(document.body);

    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).toBeNull();
    });
  });
});
