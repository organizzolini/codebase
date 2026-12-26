import { render, renderHook, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { Pill } from "../../../../../../../layouts/components/pill/pill";
import { usePill } from "../../../../../../../layouts/hooks/use-pill/use-pill";

import { AttributeIconsProvider } from "./attribute-icons-provider";

describe(AttributeIconsProvider, () => {
  const { getAttributePillProperties } = renderHook(() => usePill()).result
    .current;

  it("applies its class name", () => {
    render(
      <AttributeIconsProvider
        className="attribute-icons-provider"
        facets={[]}
      />,
    );

    expect(screen.getByTestId("attribute-icons-provider").className).toBe(
      "attribute-icons-provider",
    );
  });

  it("gives a root's own icon to the pill that names the root", async () => {
    render(
      <AttributeIconsProvider
        facets={[
          facet({ icon: "orbit", id: "root", name: "Root", values: [] }),
        ]}
      >
        <Pill {...getAttributePillProperties("root", "Root")} />
      </AttributeIconsProvider>,
    );

    await waitFor(() => {
      expect(
        screen
          .getByTestId("attribute-pill-label")
          .querySelector(".lucide-orbit"),
      ).not.toBeNull();
    });
  });

  it("gives the pills beneath it the icons of the facets' attributes", () => {
    render(
      <AttributeIconsProvider
        facets={[
          facet({
            id: "body",
            name: "Body",
            values: [
              facetValue({
                count: 1,
                icon: "shapes",
                id: "aspect",
                name: "Aspect",
              }),
            ],
          }),
        ]}
      >
        <Pill {...getAttributePillProperties("aspect", "Aspect")} />
      </AttributeIconsProvider>,
    );

    expect(
      screen
        .getByTestId("attribute-pill-label")
        .querySelector("[data-testid='attribute-icon']"),
    ).not.toBeNull();
  });
});
