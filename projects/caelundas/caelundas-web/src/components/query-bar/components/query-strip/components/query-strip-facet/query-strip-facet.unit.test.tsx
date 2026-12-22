import { fireEvent, render, screen } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { QueryStripFacet } from "./query-strip-facet";

const toOpenChange = (): ((open: boolean) => void) =>
  vi.fn<(open: boolean) => void>();

describe(QueryStripFacet, () => {
  it("applies its class name", () => {
    render(
      <QueryStripFacet
        className="query-strip-facet"
        facet={{ key: "rule", label: "Hour" }}
        onOpenChange={toOpenChange}
        openKey={undefined}
        toMenu={(source) => source}
      />,
    );

    expect(screen.getByTestId("query-strip-facet").className).toBe(
      "query-strip-facet",
    );
  });

  describe("with a panel", () => {
    // The list scrolls its active item into view, which jsdom cannot do.
    beforeAll(() => {
      globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
    });

    afterAll(() => {
      Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
    });

    it("draws a segment's panel when it has no tree", async () => {
      render(
        <QueryStripFacet
          facet={{
            key: "rule",
            label: "Hour",
            segments: [
              { key: "value", label: "22", panel: <p>Hours panel</p> },
            ],
          }}
          onOpenChange={toOpenChange}
          openKey="rule/value"
          toMenu={(source) => source}
        />,
      );

      await expect(screen.findByText("Hours panel")).resolves.toBeDefined();
    });

    it("hands a panel a way to close itself", () => {
      const onOpenChange = vi.fn<(open: boolean) => void>();

      render(
        <QueryStripFacet
          facet={{
            key: "date",
            label: "Previous",
            segments: [
              {
                key: "range",
                label: "March",
                panel: (close) => (
                  <button
                    onClick={close}
                    type="button"
                  >
                    Done
                  </button>
                ),
              },
            ],
          }}
          onOpenChange={() => onOpenChange}
          openKey="date/range"
          toMenu={(source) => source}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Done" }));

      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    });

    it("draws an icon-only button that presses, named by its label, that does not open a menu", () => {
      const onPress = vi.fn<() => void>();

      render(
        <QueryStripFacet
          facet={{
            icon: <svg data-testid="arrow" />,
            iconOnly: true,
            key: "date",
            label: "Previous",
            onPress,
            segments: [
              {
                iconOnly: true,
                key: "next",
                label: "Next",
                onPress,
              },
            ],
          }}
          onOpenChange={toOpenChange}
          openKey={undefined}
          toMenu={(source) => source}
        />,
      );

      expect(screen.getByRole("button", { name: "Previous" }).textContent).toBe(
        "",
      );

      fireEvent.click(screen.getByRole("button", { name: "Previous" }));
      fireEvent.click(screen.getByRole("button", { name: "Next" }));

      expect(onPress).toHaveBeenCalledTimes(2);
    });
  });

  it("draws a locked facet as one button that ignores its menu and ellipsis", () => {
    render(
      <QueryStripFacet
        facet={{
          ellipsis: { onRemove: vi.fn<() => void>() },
          key: "locked-month",
          label: "Month",
          lockedReason: "Set by the Month layout",
          menu: {
            items: [],
            multiple: true,
            onValueChange: vi.fn(),
            value: [],
          },
        }}
        onOpenChange={toOpenChange}
        openKey={undefined}
        toMenu={(source) => source}
      />,
    );

    expect(
      screen
        .getByRole("button", { name: "Month" })
        .getAttribute("aria-disabled"),
    ).toBe("true");
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
});
