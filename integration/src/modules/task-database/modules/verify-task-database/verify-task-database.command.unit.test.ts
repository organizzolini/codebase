import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { useTaskDatabaseCommand } from "../../../../../testing/mocks";
import { TaskDatabaseService } from "../../task-database.service";

import { VerifyTaskDatabaseCommand } from "./verify-task-database.command";

describe(VerifyTaskDatabaseCommand, () => {
  const moduleOptions = { mocks: [TaskDatabaseService] };
  const harness = useTaskDatabaseCommand(VerifyTaskDatabaseCommand);

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      VerifyTaskDatabaseCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(VerifyTaskDatabaseCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(VerifyTaskDatabaseCommand, moduleOptions);
  });

  it("keeps a database that passes its integrity check", async () => {
    expect.hasAssertions();

    harness.workspace.addDatabase("abc-v15.db", 10, 5);

    await harness.runCommand();

    expect(harness.workspace.names()).toStrictEqual(["abc-v15.db"]);
    expect(harness.printed).toStrictEqual([]);
  });

  it("discards a file that is not a database, with its companions, and says why", async () => {
    expect.hasAssertions();

    harness.workspace.add("bad-v15.db", 10, ["-wal", "-shm", "-journal"]);
    harness.workspace.addDatabase("good-v15.db", 20, 3);

    await harness.runCommand();

    expect(harness.workspace.names()).toStrictEqual(["good-v15.db"]);
    expect(harness.printed).toStrictEqual([
      `::warning::Discarding corrupt cache (${harness.workspace.directory}/bad-v15.db): Error: file is not a database`,
    ]);
  });

  it("discards a database whose pages are damaged though its header reads fine", async () => {
    expect.hasAssertions();

    harness.workspace.addDatabase("torn-v15.db", 10, 200);
    harness.workspace.damage("torn-v15.db");

    await harness.runCommand();

    expect(harness.workspace.names()).toStrictEqual([]);
    expect(harness.printed).toHaveLength(1);
    expect(harness.printed[0]).toContain("::warning::Discarding corrupt cache");
  });

  it("does nothing when there is no database or no directory", async () => {
    expect.hasAssertions();

    await harness.runCommand();
    harness.workspace.cleanup();
    await harness.runCommand();

    expect(harness.printed).toStrictEqual([]);
  });
});
