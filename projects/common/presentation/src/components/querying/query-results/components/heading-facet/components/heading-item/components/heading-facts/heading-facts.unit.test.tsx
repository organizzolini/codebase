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
});
