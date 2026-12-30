import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ExecutionService } from "../../../execution/execution.service";
import { ScratchService } from "../scratch/scratch.service";

import { UnmeasuredSideError } from "./sides.constants";
import { SidesService } from "./sides.service";

import type { Side } from "./sides.types";

describe(SidesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SidesService, {
      mocks: [ExecutionService, ScratchService],
    });

    expect(instance).toBeInstanceOf(SidesService);
  });

  describe("readSides", () => {
    const measured = { measurement: 1 };

    /** What reading the sides' measurements gives. */
    async function read(sides: {
      after: object | undefined;
      before: object | undefined;
    }): Promise<Record<Side, number>> {
      const { instance } = await buildTestingModule(SidesService, {
        mocks: [ExecutionService, ScratchService],
      });

      return instance.readSides(sides, (outcome) =>
        "measurement" in outcome ? Number(outcome.measurement) : undefined,
      );
    }

    it("gives what each side measured", async () => {
      await expect(
        read({ after: { measurement: 2 }, before: measured }),
      ).resolves.toStrictEqual({
        after: 2,
        before: 1,
      });
    });

    it("names every side that could not be measured, and why", async () => {
      await expect(
        read({ after: { failure: "no words" }, before: undefined }),
      ).rejects.toThrow(
        "❌ the side before the branch could not be measured: undefined\n❌ the side after could not be measured: no words",
      );
      await expect(
        read({ after: {}, before: measured }),
      ).rejects.toBeInstanceOf(UnmeasuredSideError);
    });
  });
});
