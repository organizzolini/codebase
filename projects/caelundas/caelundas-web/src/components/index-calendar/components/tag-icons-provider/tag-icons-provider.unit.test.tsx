import { render, renderHook, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../testing/calendar/calendar-builders";
import { Pill } from "../../../layouts/components/event-row/components/tag-pills/components/pill/pill";
import { usePill } from "../../../layouts/components/event-row/components/tag-pills/hooks/use-pill/use-pill";

import { TagIconsProvider } from "./tag-icons-provider";

describe(TagIconsProvider, () => {
  const { getTagPillProperties } = renderHook(() => usePill()).result.current;

  it("applies its class name", () => {
    render(
      <TagIconsProvider
        className="tag-icons-provider"
        facets={[]}
      />,
    );

    expect(screen.getByTestId("tag-icons-provider").className).toBe(
      "tag-icons-provider",
    );
  });

  it("gives a root's own icon to the pill that names the root", async () => {
    render(
      <TagIconsProvider
        facets={[
          facet({ icon: "orbit", id: "root", name: "Root", values: [] }),
        ]}
      >
        <Pill {...getTagPillProperties("root", "Root")} />
      </TagIconsProvider>,
    );

    await waitFor(() => {
      expect(
        screen.getByTestId("tag-pill-label").querySelector(".lucide-orbit"),
      ).not.toBeNull();
    });
  });

  it("gives the pills beneath it the icons of the facets' tags", () => {
    render(
      <TagIconsProvider
        facets={[
          facet({
            id: "body",
            name: "Body",
            values: [
              facetValue({
                count: 1,
                depth: 1,
                icon: "shapes",
                id: "aspect",
                name: "Aspect",
                path: "Aspect",
              }),
            ],
          }),
        ]}
      >
        <Pill {...getTagPillProperties("aspect", "Aspect")} />
      </TagIconsProvider>,
    );

    expect(
      screen
        .getByTestId("tag-pill-label")
        .querySelector("[data-testid='tag-icon']"),
    ).not.toBeNull();
  });
});
