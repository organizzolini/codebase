import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { ALIQUOT_FATE_EXCEPTIONS } from "./aliquot-fate-exceptions.constants";
import { DEFAULT_SEQUENCE_CAPS } from "./sequences.constants";
import { follow, followWithExceptions } from "./sequences.utilities";

// The CI runner is 5 to 7 times slower than a laptop, so the build gets room.
const TIMEOUT = 60_000;

/** The OEIS A131884 terms, read from its checked-in fixture. */
function readA131884(): bigint[] {
  return readFileSync(new URL("fixtures/a131884.txt", import.meta.url), "utf8")
    .split("\n")
    .filter((line) => line !== "" && !line.startsWith("#"))
    .flatMap((line) => line.split(" ").map(BigInt));
}

describe(follow, () => {
  describe("aliquot fates at default caps", () => {
    it(
      "leaves every A131884 member up to 10000 unresolved",
      () => {
        const members = readA131884();
        const tags = members.map(
          (n) => follow(n, "aliquot", DEFAULT_SEQUENCE_CAPS).tag,
        );

        expect(tags).toStrictEqual(members.map(() => "unresolved"));
      },
      TIMEOUT,
    );

    it(
      "computes 840 as unresolved",
      () => {
        const fate = follow(840n, "aliquot", DEFAULT_SEQUENCE_CAPS);

        expect(fate.tag).toBe("unresolved");
        expect(fate.capped).toBe(true);
      },
      TIMEOUT,
    );

    it(
      "tags 840 as terminating through its exception entry",
      () => {
        expect(followWithExceptions(840n, "aliquot").tag).toBe("terminates");
      },
      TIMEOUT,
    );
  });

  describe("aliquot fate exceptions", () => {
    it.each(ALIQUOT_FATE_EXCEPTIONS)(
      "keeps the computed fate of $value and reports its known fate",
      (entry) => {
        expect(follow(entry.value, "aliquot", DEFAULT_SEQUENCE_CAPS).tag).toBe(
          entry.computed,
        );
        expect(entry.computed).not.toBe(entry.known);
        expect(followWithExceptions(entry.value, "aliquot").tag).toBe(
          entry.known,
        );
      },
      TIMEOUT,
    );
  });
});
