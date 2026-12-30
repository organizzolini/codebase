import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../../../../query-bar/query-bar.constants";

import { HeadingFacts } from "./heading-facts";

describe(HeadingFacts, () => {
  it("says the properties, then the metrics, each apart", () => {
    const { container } = render(
      <HeadingFacts
        attributes={[
          {
            ...BARE_ATTRIBUTE,
            name: "Span",
            slug: "span",
            valueType: "PERIOD",
          },
        ]}
        depth={0}
        heading={{
          count: 1,
          filter: "label/ada",
          metrics: [{ slug: "mean", value: 2 }],
          name: "Ada",
          properties: [{ slug: "span", values: ["3", "9"] }],
        }}
        metrics={[{ name: "Mean", slug: "mean" }]}
        renderProperties={undefined}
      />,
    );

    expect(container.textContent).toBe("Span: 3 to 9 Mean: 2 ");
  });

  it("groups the digits of a metric, never those of a property", () => {
    const { container } = render(
      <HeadingFacts
        attributes={[
          {
            ...BARE_ATTRIBUTE,
            name: "Made",
            slug: "made",
            valueType: "NUMBER",
          },
        ]}
        depth={0}
        heading={{
          count: 1,
          filter: "label/ada",
          metrics: [{ slug: "steps", value: 21_102 }],
          name: "Ada",
          properties: [{ slug: "made", values: ["1999"] }],
        }}
        metrics={[{ name: "Steps", slug: "steps" }]}
        renderProperties={undefined}
      />,
    );

    expect(container.textContent).toBe("Made: 1999 Steps: 21,102 ");
  });
});
