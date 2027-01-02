import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveReads, toSettings } from "../../../../query-results.fixtures";

import { HeadingList } from "./heading-list";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { ReactNode } from "react";

const VALUE: QueryState = {
  display: [],
  layout: "list",
  open: { "color/blue": 1 },
};

const READING = {
  data: {
    headings: [
      { count: 2, filter: "color/red", metrics: [], name: "red" },
      { count: 2, filter: "color/blue", metrics: [], name: "blue" },
    ],
    total: 2,
  },
  error: undefined,
  isLoading: false,
  retry: (): void => undefined,
  total: 2,
};

describe(HeadingList, () => {
  it("applies its class name", () => {
    render(
      <HeadingList
        className="heading-list"
        path={[]}
        reading={READING}
        renderOpen={() => null}
        settings={toSettings(serveReads())}
        title=""
      />,
    );

    expect(screen.getByTestId("heading-list").className).toBe("heading-list");
  });

  it("draws only an open heading's facet, and opens one in place", () => {
    const onChange = vi.fn<(next: QueryState) => void>();
    const renderOpen = vi.fn<() => null>(() => null);

    render(
      <HeadingList
        path={[]}
        reading={READING}
        renderOpen={renderOpen}
        settings={toSettings(serveReads(), { onChange, value: VALUE })}
        title=""
      />,
    );

    expect(renderOpen).toHaveBeenCalledExactlyOnceWith({
      path: ["color/blue"],
      title: "blue",
    });

    fireEvent.click(screen.getByRole("button", { name: /^red /u }));

    expect(onChange).toHaveBeenCalledWith(
      { ...VALUE, open: { "color/blue": 1, "color/red": 1 } },
      { replace: true, resetScroll: false },
    );
  });

  it("notes the headings drawn until it goes, none of a failed page", () => {
    const settings = toSettings(serveReads());
    const toList = (isFailed: boolean): ReactNode => (
      <HeadingList
        path={[]}
        reading={isFailed ? { ...READING, error: new Error("Down.") } : READING}
        renderOpen={() => null}
        settings={settings}
        title=""
      />
    );
    const { rerender, unmount } = render(toList(false));

    expect(settings.results.drawn.get("")).toStrictEqual([
      "color/red",
      "color/blue",
    ]);

    rerender(toList(true));

    expect(settings.results.drawn.get("")).toStrictEqual([]);
    expect(screen.queryAllByTestId("heading-item")).toHaveLength(0);

    unmount();

    expect(settings.results.drawn.size).toBe(0);
  });
});
