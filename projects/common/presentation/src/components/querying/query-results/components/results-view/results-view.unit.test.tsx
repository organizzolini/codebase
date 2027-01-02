import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  serveReads,
  toSettings,
  withClient,
} from "../../query-results.fixtures";

import { ResultsView } from "./results-view";

import type { QueryState } from "../../../query-link/components/query-language/query-language.types";
import type { ReactNode } from "react";

/** A heading's rows over a query it keeps, as the page keeps it. */
function Paged(
  properties: Readonly<{ reads: ReturnType<typeof serveReads> }>,
): ReactNode {
  const [value, setValue] = useState<QueryState>({
    display: [],
    layout: "list",
  });
  const [settings] = useState(() => toSettings(properties.reads));

  return (
    <ResultsView
      path={["color/red"]}
      settings={{ ...settings, onChange: setValue, value }}
      title="red"
    />
  );
}

describe(ResultsView, () => {
  it("applies its class name", async () => {
    render(
      <ResultsView
        className="results-view"
        path={[]}
        settings={toSettings(serveReads())}
      />,
      { wrapper: withClient() },
    );

    await screen.findByText("item-1");

    expect(screen.getByTestId("results-view").className).toBe("results-view");
  });

  it("reads the rows at its path, telling their total", async () => {
    const reads = serveReads();
    const onTotal = vi.fn<(total: number) => void>();

    render(
      <ResultsView
        onTotal={onTotal}
        path={["color/red"]}
        settings={toSettings(reads)}
      />,
      { wrapper: withClient() },
    );

    await screen.findByText("item-1");
    expect(reads.rowRequests[0]?.path).toStrictEqual(["color/red"]);
    // An effect tells the total, just after the rows are drawn.
    await waitFor(() => {
      expect(onTotal).toHaveBeenCalledWith(3);
    });
  });

  it("offers to try a failed page again, keeping its pager", async () => {
    const reads = serveReads();
    reads.counts.rows = 60;
    render(<Paged reads={reads} />, { wrapper: withClient() });
    const next = await screen.findByRole("button", { name: "Next page" });
    reads.fail("Down.");

    fireEvent.click(next);
    await screen.findByText("Down.");

    expect(screen.queryByText("item-1")).toBeNull();
    expect(screen.getByRole("group", { name: "red pager" })).toBeDefined();

    reads.recover();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await expect(screen.findByText("item-51")).resolves.toBeDefined();
  });
});
