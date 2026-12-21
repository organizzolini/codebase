import { render, screen } from "@testing-library/react";
import { useContext } from "react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";
import { EventQueryContext } from "../../../event-menu/event-menu.constants";

import { EventQueryProvider } from "./event-query-provider";

import type { ReactNode } from "react";

function Probe(): ReactNode {
  const query = useContext(EventQueryContext);

  return <span>{query?.layout ?? "none"}</span>;
}

describe(EventQueryProvider, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();

    render(<EventQueryProvider className="event-query-provider" />, {
      wrapper,
    });

    expect(screen.getByTestId("event-query-provider").className).toBe(
      "event-query-provider",
    );
  });

  it("provides the active layout query context", async () => {
    const { wrapper } = await createSearchWrapper();

    render(
      <EventQueryProvider layout="table">
        <Probe />
      </EventQueryProvider>,
      { wrapper },
    );

    expect(screen.getByText("table")).toBeDefined();
  });
});
