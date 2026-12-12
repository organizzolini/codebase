import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  fieldRule,
  filterGroup,
} from "../../../../../../testing/event-filters";

import { useFilterRules } from "./use-filter-rules";

import type { EventFilterField } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

const {
  canMoveRule,
  getArity,
  isRequiredRule,
  listOperators,
  listRules,
  moveRule,
  removeRule,
  setOperator,
  setValue,
} = renderHook(() => useFilterRules()).result.current;

const FIELD: EventFilterField = {
  id: "hour",
  label: "Hour",
  operators: [
    { label: "equals", value: "eq" },
    { arity: "range", label: "is between", value: "between" },
    { arity: "many", label: "is any of", value: "is_any_of" },
  ],
};
const HOUR = fieldRule("hour", "eq", 5, { id: "hour" });
const TEXT = fieldRule("text", "contains", "moon", { id: "text" });

describe(useFilterRules, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterRules());

    expect(result.current).toStrictEqual({
      canMoveRule: expect.any(Function),
      getArity: expect.any(Function),
      isRequiredRule: expect.any(Function),
      listOperators: expect.any(Function),
      listRules: expect.any(Function),
      moveRule: expect.any(Function),
      removeRule: expect.any(Function),
      setOperator: expect.any(Function),
      setValue: expect.any(Function),
    });
  });

  it("lists the rules of a tree, nested ones included", () => {
    const tree = filterGroup("and", HOUR, filterGroup("or", TEXT));

    expect(listRules(tree).map((rule) => rule.id)).toStrictEqual([
      "hour",
      "text",
    ]);
  });

  it("offers no operators for a field that lists none, and reads its operator as taking one value", () => {
    const bare: EventFilterField = { id: "text", label: "Text" };

    expect(listOperators(bare)).toStrictEqual([]);
    expect(getArity(bare, "contains")).toBe("one");
  });

  it("keeps a group that still holds a rule when another is removed from it", () => {
    const tree = filterGroup("and", filterGroup("or", TEXT, HOUR));

    expect(removeRule(tree, "text").rules).toStrictEqual([
      filterGroup("or", HOUR),
    ]);
  });

  it("holds only the date rule required", () => {
    expect(isRequiredRule(fieldRule("date", "between", []))).toBe(true);
    expect(isRequiredRule(HOUR)).toBe(false);
  });

  it("swaps a rule with its neighbor, the date range staying where it is", () => {
    const date = fieldRule("date", "between", [], { id: "date" });
    const tree = filterGroup("and", date, HOUR, TEXT);

    expect(canMoveRule(tree, "hour", -1)).toBe(false);
    expect(canMoveRule(tree, "hour", 1)).toBe(true);
    expect(canMoveRule(tree, "text", 1)).toBe(false);
    expect(canMoveRule(tree, "date", 1)).toBe(false);
    expect(moveRule(tree, "hour", 1).rules).toStrictEqual([date, TEXT, HOUR]);
    expect(moveRule(tree, "text", -1).rules).toStrictEqual([date, TEXT, HOUR]);
    expect(moveRule(tree, "hour", -1)).toBe(tree);
  });

  it("removes a rule and the group it empties, never the root", () => {
    const tree = filterGroup("and", HOUR, filterGroup("or", TEXT));

    expect(removeRule(tree, "text").rules).toStrictEqual([HOUR]);
    expect(removeRule(removeRule(tree, "text"), "hour").rules).toStrictEqual(
      [],
    );
  });

  it("sets a value, leaving the other rules be", () => {
    const tree = filterGroup("and", HOUR, TEXT);

    expect(setValue(tree, "hour", 7).rules).toStrictEqual([
      { ...HOUR, value: 7 },
      TEXT,
    ]);
  });

  it("sets an operator, keeping a value of the same arity and clearing one of another", () => {
    const tree = filterGroup("and", HOUR);

    expect(
      setOperator(tree, "hour", { field: FIELD, operator: "eq" }).rules[0],
    ).toMatchObject({ value: 5 });
    expect(
      setOperator(tree, "hour", { field: FIELD, operator: "between" }).rules[0],
    ).toMatchObject({ operator: "between", value: null });
  });
});
