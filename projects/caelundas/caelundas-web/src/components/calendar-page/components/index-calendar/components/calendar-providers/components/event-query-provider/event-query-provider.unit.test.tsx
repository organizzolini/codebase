import { render, screen } from "@testing-library/react";
import { useContext } from "react";
import { describe, expect, it } from "vitest";

import { attributeRow } from "../../../../../../../../../testing/calendar/calendar-builders";
import { filterRule } from "../../../../../../../../../testing/event-filters";
import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";
import { EventQueryContext } from "../../../event-menu/event-menu.constants";

import { EventQueryProvider } from "./event-query-provider";

import type { ReactNode } from "react";

function FilterProbe(): ReactNode {
  const query = useContext(EventQueryContext);

  return <span>{query?.filter.map(({ field }) => field).join(" ")}</span>;
}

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

  it("leaves out a required filter still on its default, so a menu pick narrows to itself", async () => {
    const { wrapper } = await createSearchWrapper();
    const body = attributeRow({
      defaultFilter: { operator: "IS", values: ["body-sun", "body-moon"] },
      isFilteringRequired: true,
      name: "Body",
      slug: "body",
    });
    const sign = filterRule("sign", "IS", ["sign-aries"]);

    render(
      <>
        <EventQueryProvider
          attributes={[body]}
          filter={[filterRule("body", "IS", ["body-sun", "body-moon"]), sign]}
        >
          <FilterProbe />
        </EventQueryProvider>
        <EventQueryProvider
          attributes={[body]}
          filter={[filterRule("body", "IS", ["body-sun"]), sign]}
        >
          <FilterProbe />
        </EventQueryProvider>
      </>,
      { wrapper },
    );

    expect(screen.getByText("sign")).toBeDefined();
    expect(screen.getByText("body sign")).toBeDefined();
  });
});
