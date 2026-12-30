import { render, renderHook, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  attributeValue,
  valuedAttribute,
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
        valuedAttributes={[]}
      />,
    );

    expect(screen.getByTestId("attribute-icons-provider").className).toBe(
      "attribute-icons-provider",
    );
  });

  it("gives a root's own icon to the pill that names the root", async () => {
    render(
      <AttributeIconsProvider
        valuedAttributes={[
          valuedAttribute({
            icon: "orbit",
            id: "root",
            name: "Root",
            values: [],
          }),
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

  it("gives the pills beneath it the icons of the attributes and their values", () => {
    render(
      <AttributeIconsProvider
        valuedAttributes={[
          valuedAttribute({
            id: "body",
            name: "Body",
            values: [
              attributeValue({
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
