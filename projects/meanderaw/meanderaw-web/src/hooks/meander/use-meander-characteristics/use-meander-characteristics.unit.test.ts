import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FIXTURE_CHARACTERISTICS } from "../../../../testing/meanders-api";
import { MAXIMUM_PILLS } from "../../../components/meander/meander-characteristics/meander-characteristics.constants";

import { useMeanderCharacteristics } from "./use-meander-characteristics";

import type { CharacteristicPill } from "../../../components/meander/meander-characteristics/meander-characteristics.types";

const { listCharacteristics, splitPills } = renderHook(() =>
  useMeanderCharacteristics(),
).result.current;

/** A pill with the given key. */
function pill(key: string): CharacteristicPill {
  return { description: undefined, isNumeric: true, key, name: key, value: 1 };
}

describe(useMeanderCharacteristics, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMeanderCharacteristics());

    expect(result.current).toStrictEqual({
      listCharacteristics: expect.any(Function) as unknown,
      splitPills: expect.any(Function) as unknown,
    });
  });

  describe(listCharacteristics, () => {
    const held = [
      {
        isPattern: false,
        key: "junctionCount",
        name: "Junction count",
        value: 2,
      },
      { isPattern: true, key: "isChain", name: "Chain", value: 1 },
    ];

    it("lists each part by name with its catalog description", () => {
      expect(
        listCharacteristics(held, FIXTURE_CHARACTERISTICS).map(
          ({ description, isNumeric, name }) => [name, description, isNumeric],
        ),
      ).toStrictEqual([
        ["Chain", "Holds a chain.", false],
        ["Junction count", "Pieces of ink.", true],
      ]);
    });

    it("puts the active keys first", () => {
      expect(
        listCharacteristics(held, FIXTURE_CHARACTERISTICS, [
          "junctionCount",
        ]).map(({ key }) => key),
      ).toStrictEqual(["junctionCount", "isChain"]);
    });
  });

  describe(splitPills, () => {
    it("shows the most pills and hides the rest", () => {
      const pills = Array.from({ length: MAXIMUM_PILLS + 2 }, (_, index) =>
        pill(`key${String(index)}`),
      );
      const { hidden, shown } = splitPills(pills, []);

      expect(shown).toHaveLength(MAXIMUM_PILLS);
      expect(hidden).toHaveLength(2);
    });

    it("shows every active pill, however many", () => {
      const pills = Array.from({ length: MAXIMUM_PILLS + 3 }, (_, index) =>
        pill(`key${String(index)}`),
      );
      const active = pills.map(({ key }) => key);

      expect(splitPills(pills, active).hidden).toStrictEqual([]);
    });
  });
});
