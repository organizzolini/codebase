import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { fixtureMeander } from "../../../../../../../../../testing/meanders-api";

import { useGroupSteps } from "./use-group-steps";

import type { GroupField } from "../../../../../../../gallery-controls/components/gallery-group-by/gallery-group-by.types";

const { describeKey, readSteps } = renderHook(() => useGroupSteps()).result
  .current;

const CHAIN: GroupField = {
  category: "test",
  description: "d",
  key: "isChain",
  label: "Chain",
  type: "boolean",
};
const ROWS: GroupField = {
  category: "test",
  description: "d",
  key: "rows",
  label: "Rows",
  type: "number",
};

describe(useGroupSteps, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupSteps());

    expect(result.current).toStrictEqual({
      describeKey: expect.any(Function) as unknown,
      readSteps: expect.any(Function) as unknown,
    });
  });

  describe(describeKey, () => {
    it("words a flag as held or not held, and leaves other keys as they are", () => {
      expect(describeKey(CHAIN, "true")).toBe("Held");
      expect(describeKey(CHAIN, "false")).toBe("Not held");
      expect(describeKey(ROWS, "3")).toBe("3");
      expect(describeKey(undefined, "x")).toBe("x");
    });
  });

  describe(readSteps, () => {
    it("reads each level with the id its header carries", () => {
      const meander = fixtureMeander(3);

      expect(
        readSteps(meander, ["rows", "isChain"], [ROWS, CHAIN]).map(
          ({ id, key, name }) => [id, key, name],
        ),
      ).toStrictEqual([
        [`/rows=${String(meander.rows)}`, String(meander.rows), "rows"],
        [`/rows=${String(meander.rows)}/isChain=true`, "true", "isChain"],
      ]);
    });

    it("counts a characteristic the meander does not hold as 0", () => {
      expect(readSteps(fixtureMeander(1), ["isChain"], [CHAIN])[0]?.key).toBe(
        "false",
      );
    });
  });
});
