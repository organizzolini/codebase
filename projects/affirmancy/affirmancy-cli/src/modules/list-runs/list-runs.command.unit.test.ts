import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { RunHistoryService } from "@codebase/affirmancy-core";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { captureStandardOutput } from "../../../testing/standard-output";

import { ListRunsCommand } from "./list-runs.command";
import {
  DEFAULT_RUN_LIMIT,
  InvalidRunOptionError,
} from "./list-runs.constants";

import type { RunRow } from "@codebase/affirmancy-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const moduleOptions = { mocks: [RunHistoryService] };

const RUN: RunRow = {
  categorySlug: "rune",
  kind: "affirmations",
  startedAt: new Date("2026-12-02T14:03:11Z"),
  status: "completed",
  stepCount: 12,
  subjectSlug: "fehu",
  threadId: "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11",
  totalTokens: 6860,
};

describe(ListRunsCommand, () => {
  let built: BuiltTestingModule<ListRunsCommand>;
  let command: ListRunsCommand;
  let history: DeepMocked<RunHistoryService>;

  beforeAll(async () => {
    built = await buildTestingModule(ListRunsCommand, moduleOptions);
    command = built.instance;
    history = built.mock(RunHistoryService);
  });

  beforeEach(() => {
    history.listRuns.mockReset();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ListRunsCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(ListRunsCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(ListRunsCommand, moduleOptions);
  });

  describe("options", () => {
    it("accepts each run kind", () => {
      expect(command.parseKind("affirmations")).toBe("affirmations");
      expect(command.parseKind("reference")).toBe("reference");
      expect(command.parseKind("semantic")).toBe("semantic");
    });

    it("refuses another kind, naming the choices", () => {
      expect(() => command.parseKind("poem")).toThrow(
        new InvalidRunOptionError(
          '--kind must be one of affirmations, reference, semantic, not "poem"',
        ),
      );
    });

    it("reads --limit as a whole number", () => {
      expect(command.parseLimit("5")).toBe(5);
    });

    it.each(["0", "-3", "2.5", "many", ""])("refuses --limit %j", (value) => {
      expect(() => command.parseLimit(value)).toThrow(InvalidRunOptionError);
    });

    it("reads --subject as it is", () => {
      expect(command.parseSubject("fehu")).toBe("fehu");
    });
  });

  describe("run", () => {
    it("asks for the default number of runs and prints them as a table", async () => {
      expect.hasAssertions();

      history.listRuns.mockResolvedValue([RUN]);

      const output = await captureStandardOutput(async () =>
        command.run([], {}),
      );

      expect(history.listRuns).toHaveBeenCalledExactlyOnceWith({
        limit: DEFAULT_RUN_LIMIT,
      });
      expect(output).toBe(
        [
          "THREAD ID                             KIND          SUBJECT    STATUS     STARTED               STEPS  TOKENS",
          "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11  affirmations  rune/fehu  completed  2026-12-02T14:03:11Z     12    6860",
          "",
        ].join("\n"),
      );
    });

    it("passes the kind, subject and limit on", async () => {
      expect.hasAssertions();

      history.listRuns.mockResolvedValue([RUN]);

      await captureStandardOutput(async () =>
        command.run([], { kind: "semantic", limit: 3, subject: "fehu" }),
      );

      expect(history.listRuns).toHaveBeenCalledExactlyOnceWith({
        kind: "semantic",
        limit: 3,
        subjectSlug: "fehu",
      });
    });

    it("says so when no run matches", async () => {
      expect.hasAssertions();

      history.listRuns.mockResolvedValue([]);

      await expect(
        captureStandardOutput(async () => command.run([], {})),
      ).resolves.toBe("No runs match.\n");
    });
  });
});
