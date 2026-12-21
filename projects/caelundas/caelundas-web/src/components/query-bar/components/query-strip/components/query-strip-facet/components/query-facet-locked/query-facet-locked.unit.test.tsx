import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QUERY_FACET_PARTS_CLASS_NAME } from "../../../../query-strip.constants";

import { QueryFacetLocked } from "./query-facet-locked";

const REASON = "Set by the Month layout";

/**
 * A click of the mouse on a button it already hovers.
 */
function click(target: HTMLElement): void {
  fireEvent.pointerDown(target, { pointerType: "mouse" });
  fireEvent.mouseDown(target);
  fireEvent.pointerUp(target, { pointerType: "mouse" });
  fireEvent.mouseUp(target);
  fireEvent.click(target);
}

/**
 * Waits for the tooltip, which a hover opens after its delay.
 */
async function expectOpen(): Promise<void> {
  await waitFor(() => {
    expect(findOpenTooltip()?.textContent).toBe(REASON);
  });
}

/**
 * The tooltip drawn now, if any; it is hidden from a reader, so the query asks for hidden roles.
 */
function findOpenTooltip(): HTMLElement | undefined {
  return screen.queryAllByRole("tooltip", { hidden: true })[0];
}

function hover(target: HTMLElement): void {
  fireEvent.pointerEnter(target, { pointerType: "mouse" });
  fireEvent.mouseEnter(target);
  fireEvent.mouseMove(target);
}

function renderLocked(): HTMLElement {
  render(
    <QueryFacetLocked
      label="Month"
      reason={REASON}
    />,
  );

  return screen.getByRole("button", { name: "Month" });
}

/**
 * Lets pending timers and state settle, as a pause between a user's steps.
 */
async function settle(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 50);
    });
  });
}

/**
 * One tap of a finger, as a browser sends it: the button takes focus before the click.
 */
function tap(target: HTMLElement): void {
  fireEvent.pointerOver(target, { pointerType: "touch" });
  fireEvent.pointerEnter(target, { pointerType: "touch" });
  fireEvent.pointerDown(target, { pointerType: "touch" });
  fireEvent.mouseDown(target);
  fireEvent.focus(target);
  fireEvent.pointerUp(target, { pointerType: "touch" });
  fireEvent.mouseUp(target);
  fireEvent.click(target);
}

/**
 * Waits for the tooltip to leave the page, which it does some frames after it closes.
 */
async function waitForClose(): Promise<void> {
  await waitFor(() => {
    expect(findOpenTooltip()).toBeUndefined();
  });
}

describe(QueryFacetLocked, () => {
  it("applies its class name", () => {
    render(
      <QueryFacetLocked
        className="query-facet-locked"
        label="Month"
        reason={REASON}
      />,
    );

    expect(screen.getByTestId("query-facet-locked").className).toBe(
      "query-facet-locked",
    );
  });

  it("looks like any facet, without the pointer", () => {
    const button = renderLocked();

    expect(button.className).toContain("cursor-default");
    expect(button.className).not.toMatch(/(?:^|\s)opacity-/u);
    expect(button.hasAttribute("disabled")).toBe(false);
    expect(button.getAttribute("aria-disabled")).toBe("true");
  });

  it("cancels the hover and press feedback the outline button brings, keeping its focus ring", () => {
    const { className } = renderLocked();
    const classes = className.split(/\s+/u);

    expect(classes).not.toContain("hover:bg-muted");
    expect(classes).not.toContain("hover:text-foreground");
    expect(classes).not.toContain("dark:hover:bg-input/50");
    expect(
      classes.filter((name) => name.includes("translate-y")),
    ).toStrictEqual(["active:not-aria-[haspopup]:translate-y-0"]);
    expect(classes).toContain("hover:bg-background");
    expect(classes).toContain("dark:hover:bg-input/30");
    expect(classes).toContain("active:not-aria-[haspopup]:translate-y-0");
    expect(classes).toContain("focus-visible:ring-3");
  });

  it("shares the edges and corners a facet's buttons join by", () => {
    renderLocked();

    expect(screen.getByTestId("query-facet").className).toContain(
      QUERY_FACET_PARTS_CLASS_NAME,
    );
  });

  it("is a single button with no menu or ellipsis", () => {
    const button = renderLocked();

    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.queryByTestId("query-facet-ellipsis")).toBeNull();
    expect(button.getAttribute("aria-haspopup")).toBeNull();
  });

  it("gives the reason once: as the button's description, in text hidden from browsing", () => {
    const button = renderLocked();
    const id = button.getAttribute("aria-describedby") ?? "";
    const description = button.ownerDocument.querySelector(
      `#${CSS.escape(id)}`,
    );

    expect(id.split(/\s+/u)).toHaveLength(1);
    expect(description?.textContent).toBe(REASON);
    expect(description?.hasAttribute("hidden")).toBe(true);
    expect(screen.queryByRole("tooltip", { hidden: true })).toBeNull();
  });

  it("draws no title of its own, which would be a second tooltip", () => {
    expect(renderLocked().hasAttribute("title")).toBe(false);
  });

  it("draws an open tooltip that a reader does not announce again", async () => {
    const button = renderLocked();

    hover(button);
    await expectOpen();

    const tooltip = findOpenTooltip();

    expect(tooltip?.getAttribute("aria-hidden")).toBe("true");
    expect(button.getAttribute("aria-describedby")).not.toBeNull();
  });

  it("opens on hover, stays open through a click, and closes on leaving", async () => {
    const button = renderLocked();

    hover(button);
    await expectOpen();
    click(button);
    await settle();

    expect(findOpenTooltip()?.textContent).toBe(REASON);

    fireEvent.pointerLeave(button, { pointerType: "mouse" });
    fireEvent.mouseLeave(button);
    fireEvent.mouseMove(document.body);
    await waitForClose();

    expect(findOpenTooltip()).toBeUndefined();
  });

  it("opens on focus, stays steady on Enter and Space, and closes on Escape and on blur", async () => {
    const button = renderLocked();

    fireEvent.focus(button);
    await expectOpen();

    for (const key of ["Enter", " "]) {
      fireEvent.keyDown(button, { key });
      fireEvent.keyUp(button, { key });
      fireEvent.click(button);
      await settle();

      expect(findOpenTooltip()?.textContent).toBe(REASON);
    }

    fireEvent.keyDown(button, { key: "Escape" });
    await waitForClose();

    expect(findOpenTooltip()).toBeUndefined();

    fireEvent.blur(button);
    fireEvent.focus(button);
    await expectOpen();
    fireEvent.blur(button);
    await waitForClose();

    expect(findOpenTooltip()).toBeUndefined();
  });

  it("opens on a first tap and stays open", async () => {
    const button = renderLocked();

    tap(button);
    await expectOpen();
    await settle();

    expect(findOpenTooltip()?.textContent).toBe(REASON);
  });

  it("closes on a second tap", async () => {
    const button = renderLocked();

    tap(button);
    await expectOpen();
    tap(button);
    await waitForClose();

    expect(findOpenTooltip()).toBeUndefined();
  });

  it("opens again on a third tap", async () => {
    const button = renderLocked();

    tap(button);
    await expectOpen();
    tap(button);
    await settle();
    tap(button);
    await expectOpen();

    expect(findOpenTooltip()?.textContent).toBe(REASON);
  });

  it("stays open on Enter after a touch that was cancelled by scrolling", async () => {
    const button = renderLocked();

    fireEvent.focus(button);
    await expectOpen();
    fireEvent.pointerDown(button, { pointerType: "touch" });
    fireEvent.pointerCancel(button, { pointerType: "touch" });
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.click(button);
    await settle();

    expect(findOpenTooltip()?.textContent).toBe(REASON);
  });

  it("stays open on Enter after a long press that never clicked", async () => {
    const button = renderLocked();

    fireEvent.focus(button);
    await expectOpen();
    fireEvent.pointerDown(button, { pointerType: "touch" });
    fireEvent.pointerUp(button, { pointerType: "touch" });
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.click(button);
    await settle();

    expect(findOpenTooltip()?.textContent).toBe(REASON);
  });

  it("closes on a tap elsewhere", async () => {
    const button = renderLocked();

    tap(button);
    await expectOpen();
    fireEvent.pointerDown(document.body, { pointerType: "touch" });
    fireEvent.mouseDown(document.body);
    fireEvent.pointerUp(document.body, { pointerType: "touch" });
    fireEvent.mouseUp(document.body);
    fireEvent.click(document.body);
    await waitForClose();

    expect(findOpenTooltip()).toBeUndefined();
  });

  it("closes on Escape after a tap", async () => {
    const button = renderLocked();

    tap(button);
    await expectOpen();
    fireEvent.keyDown(button, { key: "Escape" });
    await waitForClose();

    expect(findOpenTooltip()).toBeUndefined();
  });
});
