import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useGroupQuery } from "./use-group-query";

describe(useGroupQuery, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useGroupQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      isDefault: true,
      onChange: expect.any(Function),
      onReset: expect.any(Function),
      value: [],
    });
  });

  it("reads the levels the link names", async () => {
    const { wrapper } = await createSearchWrapper({
      group: [{ field: "type" }],
    });
    const { result } = renderHook(() => useGroupQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual([{ field: "type" }]);
    expect(result.current.isDefault).toBe(false);
  });

  it("writes a grouping from the first page, as a new history entry", async () => {
    const { getHistoryLength, getSearch, wrapper } = await createSearchWrapper({
      fold: "group",
      page: 3,
    });
    const { result } = renderHook(() => useGroupQuery(), { wrapper });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange([{ field: "type" }]);
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({
      fold: "group",
      group: [{ field: "type" }],
    });
    expect(getSearch()).not.toHaveProperty("filter");
    expect(getSearch().page).toBeUndefined();
    expect(getHistoryLength()).toBe(before + 1);
  });

  it("never adds a filter rule for the tags a level narrows to", async () => {
    const { getSearch, wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useGroupQuery(), { wrapper });

    await act(async () => {
      result.current.onChange([{ field: "body", tags: ["sun"] }]);
      await Promise.resolve();
    });

    expect(getSearch().group).toStrictEqual([{ field: "body", tags: ["sun"] }]);
    expect(getSearch()).not.toHaveProperty("filter");
  });

  it("drops an empty grouping from the link, the default standing for none", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      group: [{ field: "type" }],
      page: 2,
    });
    const { result } = renderHook(() => useGroupQuery(), { wrapper });

    await act(async () => {
      result.current.onChange([]);
      await Promise.resolve();
    });

    expect(getSearch().group).toBeUndefined();
    expect(getSearch().page).toBeUndefined();
  });

  it("clears the grouping to the default on reset", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      fold: "group",
      group: [{ field: "type" }],
    });
    const { result } = renderHook(() => useGroupQuery(), { wrapper });

    await act(async () => {
      result.current.onReset();
      await Promise.resolve();
    });

    expect(getSearch().group).toBeUndefined();
    expect(getSearch().fold).toBe("group");
  });

  describe("with a layout", () => {
    it("reads only the levels the layout offers, a table keeping what a month leaves out", async () => {
      const { wrapper } = await createSearchWrapper({
        group: [{ field: "during-day" }, { field: "type" }],
      });
      const month = renderHook(
        () => useGroupQuery({ layout: "calendar-month" }),
        {
          wrapper,
        },
      );
      const table = renderHook(() => useGroupQuery({ layout: "table" }), {
        wrapper,
      });

      await act(async () => {
        await Promise.resolve();
      });

      expect(month.result.current.value).toStrictEqual([{ field: "type" }]);
      expect(table.result.current.value).toStrictEqual([
        { field: "during-day" },
        { field: "type" },
      ]);
    });

    it("is the default when the link names only groups the layout does not offer", async () => {
      const { wrapper } = await createSearchWrapper({
        group: [{ field: "during-day" }],
      });
      const month = renderHook(
        () => useGroupQuery({ layout: "calendar-month" }),
        {
          wrapper,
        },
      );
      const whole = renderHook(() => useGroupQuery(), { wrapper });

      await act(async () => {
        await Promise.resolve();
      });

      expect(month.result.current).toMatchObject({
        isDefault: true,
        value: [],
      });
      expect(whole.result.current.isDefault).toBe(false);
    });

    it("keeps the unused levels in the link when it writes", async () => {
      const { getSearch, wrapper } = await createSearchWrapper({
        group: [{ field: "during-day" }, { field: "type" }],
      });
      const { result } = renderHook(
        () => useGroupQuery({ layout: "calendar-month" }),
        { wrapper },
      );

      await act(async () => {
        result.current.onChange([{ field: "sign" }]);
        await Promise.resolve();
      });

      expect(getSearch().group).toStrictEqual([
        { field: "during-day" },
        { field: "sign" },
      ]);

      await act(async () => {
        result.current.onReset();
        await Promise.resolve();
      });

      expect(getSearch().group).toStrictEqual([{ field: "during-day" }]);
    });
  });
});
