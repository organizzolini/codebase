import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { useTaskDatabaseCommand } from "../../../../../testing/mocks";
import { TaskDatabaseService } from "../../task-database.service";

import { KeepTaskDatabaseCommand } from "./keep-task-database.command";

describe(KeepTaskDatabaseCommand, () => {
  const moduleOptions = { mocks: [TaskDatabaseService] };
  const harness = useTaskDatabaseCommand(KeepTaskDatabaseCommand);

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      KeepTaskDatabaseCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(KeepTaskDatabaseCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(KeepTaskDatabaseCommand, moduleOptions);
  });

  it("says nothing and keeps the only database", async () => {
    expect.hasAssertions();

    harness.workspace.add("runner1-v15.db", 10, ["-wal"]);

    await harness.runCommand();

    expect(harness.workspace.names()).toStrictEqual([
      "runner1-v15.db",
      "runner1-v15.db-wal",
    ]);
    expect(harness.printed).toStrictEqual([]);
  });

  it("says nothing when there is no database or no directory", async () => {
    expect.hasAssertions();

    await harness.runCommand();
    harness.workspace.cleanup();
    await harness.runCommand();

    expect(harness.printed).toStrictEqual([]);
  });

  it("keeps the newest of several, drops the rest with companions, and warns", async () => {
    expect.hasAssertions();

    harness.workspace.add("a-v15.db", 500, ["-wal"]);
    harness.workspace.add("b-v15.db", 10, ["-shm"]);
    harness.workspace.add("c-v15.db", 200, ["-journal"]);

    await harness.runCommand();

    expect(harness.workspace.names()).toStrictEqual([
      "b-v15.db",
      "b-v15.db-shm",
    ]);
    expect(harness.printed).toStrictEqual([
      "::warning::Nx wrote a database beside the adopted one; keeping b-v15.db of: a-v15.db b-v15.db c-v15.db",
    ]);
  });

  it("keeps the earlier name when two databases are equally new", async () => {
    expect.hasAssertions();

    harness.workspace.add("a-v15.db", 10);
    harness.workspace.add("b-v15.db", 10);
    const when = new Date("2026-01-01T00:00:00Z");

    for (const name of ["a-v15.db", "b-v15.db"]) {
      fs.utimesSync(path.join(harness.workspace.directory, name), when, when);
    }

    await harness.runCommand();

    expect(harness.workspace.names()).toStrictEqual(["a-v15.db"]);
  });
});
