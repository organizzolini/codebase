import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupStripItems } from "./use-group-strip-items";

const { isOfferedRow, listFolderValues, nestBySection, settleFieldPicks } =
  renderHook(() => useGroupStripItems()).result.current;

const BODY = { all: ["body_sun", "body_mars"], field: "body" };

describe(useGroupStripItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupStripItems());

    expect(result.current).toStrictEqual({
      isOfferedRow: expect.any(Function),
      listFolderValues: expect.any(Function),
      nestBySection: expect.any(Function),
      settleFieldPicks: expect.any(Function),
    });
  });

  describe(isOfferedRow, () => {
    it("takes a row for a pick unless it is a folder", () => {
      expect(isOfferedRow({ label: "A", value: "a" })).toBe(true);
      expect(
        isOfferedRow({ data: { folder: true }, label: "A", value: "a" }),
      ).toBe(false);
    });
  });

  describe(nestBySection, () => {
    const rows = nestBySection(
      [
        { node: { label: "Sun", value: "sun" }, section: "Luminaries" },
        { node: { label: "Mars", value: "mars" }, section: "Planets" },
        { node: { label: "Moon", value: "moon" }, section: "Luminaries" },
        { node: { label: "Whole", value: "whole" } },
      ],
      "section:body:",
    );

    it("puts each section's rows in one folder that cannot be picked, others beside", () => {
      expect(rows.map((row) => row.value)).toStrictEqual([
        "section:body:Luminaries",
        "section:body:Planets",
        "whole",
      ]);
      expect(rows[0]?.children?.map((row) => row.value)).toStrictEqual([
        "sun",
        "moon",
      ]);
      expect(rows.slice(0, 2).map((row) => isOfferedRow(row))).toStrictEqual([
        false,
        false,
      ]);
    });

    it("lists the heading and section folders, outer ones first", () => {
      expect(
        listFolderValues([
          { data: { folder: true }, label: "H", value: "heading:h" },
          { data: { folder: true }, label: "Date", value: "date" },
          ...rows,
        ]),
      ).toStrictEqual([
        "heading:h",
        "section:body:Luminaries",
        "section:body:Planets",
      ]);
    });
  });

  describe(settleFieldPicks, () => {
    it("keeps some values as they are", () => {
      expect(settleFieldPicks(["body_sun"], [], BODY)).toStrictEqual([
        "body_sun",
      ]);
    });

    it("writes the field's one key once every value is ticked", () => {
      expect(
        settleFieldPicks(
          ["sign_leo", "body_sun", "body_mars"],
          ["sign_leo", "body_sun"],
          BODY,
        ),
      ).toStrictEqual(["sign_leo", "body"]);
    });

    it("lets a newly ticked field stand for its ticked values", () => {
      expect(
        settleFieldPicks(["body_sun", "body"], ["body_sun"], BODY),
      ).toStrictEqual(["body"]);
    });

    it("leaves the other values when one is turned off with the field on", () => {
      expect(
        settleFieldPicks(
          ["body", "body_mars"],
          ["body", "body_sun", "body_mars"],
          BODY,
        ),
      ).toStrictEqual(["body_mars"]);
    });

    it("narrows a ticked field to a value ticked after it", () => {
      expect(
        settleFieldPicks(["body", "body_sun"], ["body"], BODY),
      ).toStrictEqual(["body_sun"]);
    });
  });
});
