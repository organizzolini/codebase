import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { findFixtureAttributes } from "../../../../../testing/calendar/calendar-attributes";
import { dateRule } from "../../../../../testing/event-filters";
import {
  createSearchWrapper,
  watchScroll,
} from "../../../../../testing/render-with-search";
import { VIEWS } from "../../../query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-views.constants";

import { useCompleteLink } from "./use-complete-link";

const SIGNS = VIEWS.find(({ id }) => id === "signs")?.search ?? {};

describe(useCompleteLink, () => {
  it("returns its result", async () => {
    const { getSearch, wrapper } = await createSearchWrapper(SIGNS);
    const { result } = renderHook(
      () =>
        useCompleteLink({
          attributes: [],
          valuedAttributes: undefined,
          search: SIGNS,
        }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({ known: undefined });
    expect(getSearch().grouping?.facets).toStrictEqual(["sign", "body"]);
  });

  it("rewrites the view in place to what the database has of it, its days kept", async () => {
    const search = {
      ...SIGNS,
      filtering: {
        rules: [dateRule("2026-03-01"), ...(SIGNS.filtering?.rules ?? [])],
      },
    };
    const scrollTo = watchScroll();
    const { getHistoryLength, getSearch, wrapper } = await createSearchWrapper(
      search,
      { hasScroll: true },
    );
    const valuedAttributes = await findFixtureAttributes();
    const known = valuedAttributes.filter(({ id }) => id === "body");
    const before = getHistoryLength();

    renderHook(
      () =>
        useCompleteLink({ attributes: [], valuedAttributes: known, search }),
      {
        wrapper,
      },
    );

    await waitFor(() => {
      expect(getSearch().grouping?.facets ?? []).not.toContain("sign");
    });

    expect(getSearch().filtering?.rules).toStrictEqual([
      dateRule("2026-03-01"),
    ]);
    expect(getHistoryLength()).toBe(before);
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
