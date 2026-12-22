import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveNumbersApi } from "../../../../../testing/api/numbers-api";
import { CATALOG } from "../../../../../testing/numbers-catalog";

import { HeadingLevel } from "./heading-level";

import type { QueryState } from "@codebase/presentation";

const GROUPED: QueryState = {
  display: ["mean-digit-sum"],
  grouping: { levels: ["parity"] },
  layout: "list",
};

describe(HeadingLevel, () => {
  it("applies its class name", async () => {
    serveNumbersApi();

    render(
      <HeadingLevel
        catalog={CATALOG}
        className="heading-level"
        depth={1}
        layout="list"
        onChange={vi.fn<() => void>()}
        path={[]}
        value={GROUPED}
      />,
    );

    await screen.findByTestId("heading-level");

    expect(screen.getByTestId("heading-level").className).toBe("heading-level");
  });

  it("lists the headings of its level, closed", async () => {
    const api = serveNumbersApi();

    render(
      <HeadingLevel
        catalog={CATALOG}
        depth={1}
        layout="list"
        onChange={vi.fn<() => void>()}
        path={[]}
        value={GROUPED}
      />,
    );

    expect(screen.getByLabelText("Loading")).toBeDefined();
    await expect(screen.findAllByTestId("heading-item")).resolves.toHaveLength(
      2,
    );
    expect(api.levelRequests[0]?.metrics).toStrictEqual(["mean-digit-sum"]);
    expect(api.numbersRequests).toHaveLength(0);
  });

  it("shows why its read failed", async () => {
    serveNumbersApi().fail("Down.", "INTERNAL");

    render(
      <HeadingLevel
        catalog={CATALOG}
        depth={1}
        layout="list"
        onChange={vi.fn<() => void>()}
        path={[]}
        value={GROUPED}
      />,
    );

    await expect(screen.findByText("Down.")).resolves.toBeDefined();
  });

  it("takes a query with no grouping for its last level", async () => {
    serveNumbersApi();

    render(
      <HeadingLevel
        catalog={CATALOG}
        depth={1}
        layout="list"
        onChange={vi.fn<() => void>()}
        path={[]}
        value={{ display: [], layout: "list" }}
      />,
    );

    await waitFor(() => {
      expect(screen.queryByLabelText("Loading")).toBeNull();
    });
    expect(screen.queryAllByTestId("heading-item")).toHaveLength(0);
  });
});
