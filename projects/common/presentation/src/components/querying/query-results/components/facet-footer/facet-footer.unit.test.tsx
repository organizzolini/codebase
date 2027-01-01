import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveReads, toSettings } from "../../query-results.fixtures";

import { FacetFooter } from "./facet-footer";

import type { QueryState } from "../../../query-link/components/query-language/query-language.types";

const VALUE: QueryState = {
  display: [],
  layout: "list",
  open: { "color/red": 1 },
};

const retry = (): void => undefined;

describe(FacetFooter, () => {
  it("applies its class name", () => {
    render(
      <FacetFooter
        className="facet-footer"
        holds="rows"
        onRetry={retry}
        path={["color/red"]}
        settings={toSettings(serveReads(), { value: VALUE })}
        title="red"
        total={60}
      />,
    );

    expect(screen.getByTestId("facet-footer").className).toBe("facet-footer");
  });

  it("keeps the heading's page in the query", () => {
    const onChange = vi.fn<(next: QueryState) => void>();
    const settings = toSettings(serveReads(), { onChange, value: VALUE });

    render(
      <FacetFooter
        holds="rows"
        onRetry={retry}
        path={["color/red"]}
        settings={settings}
        title="red"
        total={60}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));

    expect(onChange).toHaveBeenCalledWith(
      { ...VALUE, open: { "color/red": 2 } },
      { resetScroll: false },
    );
    expect(settings.results.kept.size).toBe(0);
  });

  it("draws skeletons of a facet not yet read, and nothing to say of it", () => {
    render(
      <FacetFooter
        holds="rows"
        onRetry={retry}
        path={[]}
        settings={toSettings(serveReads())}
        title=""
        total={undefined}
        isLoading
      />,
    );

    expect(screen.getByTestId("facet-skeleton")).toBeDefined();
    expect(screen.queryByText("No results")).toBeNull();
  });

  it("says why a read failed, as a row of a grouped table", () => {
    render(
      <table>
        <tbody>
          <FacetFooter
            error={new Error("Down.")}
            holds="rows"
            onRetry={retry}
            path={["color/red"]}
            settings={toSettings(serveReads(), { layout: "table" })}
            title="red"
            total={undefined}
            isGrouped
          />
        </tbody>
      </table>,
    );

    const cells = screen.getAllByRole("cell");

    // The first is the carets' column.
    expect(
      cells.map((cell) => cell.contains(screen.getByText("Down."))),
    ).toStrictEqual([false, true]);
  });

  it.each([
    ["one page", ["color/red"], 50],
    ["the top facet, which the query bar pages", [], 500],
  ])("draws nothing for %s", (_name, path, total) => {
    const { container } = render(
      <FacetFooter
        holds="rows"
        onRetry={retry}
        path={path}
        settings={toSettings(serveReads(), { value: VALUE })}
        title="red"
        total={total}
      />,
    );

    expect(container.childElementCount).toBe(0);
  });

  it.each([
    ["a facet read holds nothing", ["color/red"], 0, VALUE],
    [
      "the top facet's page is past the last",
      [],
      60,
      { ...VALUE, pagination: { page: 999, size: 50 } },
    ],
  ])("says when %s", (_name, path, total, value) => {
    render(
      <FacetFooter
        holds="rows"
        onRetry={retry}
        path={path}
        settings={toSettings(serveReads(), { value })}
        title="red"
        total={total}
      />,
    );

    expect(screen.getByTestId("facet-footer").textContent).toBe("No results");
  });
});
