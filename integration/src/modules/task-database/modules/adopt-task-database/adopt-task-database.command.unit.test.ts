import fs from "node:fs";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { useTaskDatabaseCommand } from "../../../../../testing/mocks";
import { TaskDatabaseService } from "../../task-database.service";

import { AdoptTaskDatabaseCommand } from "./adopt-task-database.command";

describe(AdoptTaskDatabaseCommand, () => {
  const moduleOptions = { mocks: [TaskDatabaseService] };
  const harness = useTaskDatabaseCommand(AdoptTaskDatabaseCommand);

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      AdoptTaskDatabaseCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(AdoptTaskDatabaseCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(AdoptTaskDatabaseCommand, moduleOptions);
  });

  it("renames the newest database and its companions to the machine id and drops the rest", async () => {
    expect.hasAssertions();

    // SQLite deletes a stale -wal and -shm once it opens the file to count its
    // rows, so the companions are seen as they move, not after.
    const renamed = vi.spyOn(fs, "renameSync");

    harness.workspace.add("old-v15.db", 300, ["-wal"]);
    harness.workspace.add("new-v15.db", 10, ["-wal", "-shm"]);
    vi.stubEnv(
      "MACHINE_ID_FILES",
      harness.workspace.writeBeside("machine-id", "runner1\n"),
    );

    await harness.runCommand();

    expect(
      renamed.mock.calls.map(([from, to]) => [
        path.basename(String(from)),
        path.basename(String(to)),
      ]),
    ).toStrictEqual([
      ["new-v15.db", "runner1-v15.db"],
      ["new-v15.db-wal", "runner1-v15.db-wal"],
      ["new-v15.db-shm", "runner1-v15.db-shm"],
    ]);
    expect(harness.workspace.names()).toContain("runner1-v15.db");
    expect(harness.workspace.names()).not.toContain("old-v15.db");
    expect(harness.workspace.names()).not.toContain("old-v15.db-wal");
  });

  it("reports how many task results the adopted database holds", async () => {
    expect.hasAssertions();

    harness.workspace.addDatabase("new-v15.db", 10, 42);
    vi.stubEnv(
      "MACHINE_ID_FILES",
      harness.workspace.writeBeside("machine-id", "runner1\n"),
    );

    await harness.runCommand();

    expect(harness.printed).toStrictEqual([
      "🪪 Adopted new-v15.db as runner1-v15.db (42 cached results)",
    ]);
  });

  it("says the count is unknown when the database cannot be read", async () => {
    expect.hasAssertions();

    harness.workspace.add("new-v15.db", 10);
    vi.stubEnv(
      "MACHINE_ID_FILES",
      harness.workspace.writeBeside("machine-id", "runner1"),
    );

    await harness.runCommand();

    expect(harness.printed).toStrictEqual([
      "🪪 Adopted new-v15.db as runner1-v15.db (an unknown number of cached results)",
    ]);
  });

  it("reads the id from the first file that is readable and not empty", async () => {
    expect.hasAssertions();

    harness.workspace.add("new-v15.db", 10);
    const empty = harness.workspace.writeBeside("empty-id", " \n");
    const real = harness.workspace.writeBeside("real-id", " box7 \n");

    vi.stubEnv(
      "MACHINE_ID_FILES",
      `${harness.workspace.directory}/missing ${empty} ${real}`,
    );
    await harness.runCommand();

    expect(harness.workspace.names()).toStrictEqual(["box7-v15.db"]);
  });

  it("leaves a database already under the machine id where it is", async () => {
    expect.hasAssertions();

    harness.workspace.add("runner1-v15.db", 10);
    vi.stubEnv(
      "MACHINE_ID_FILES",
      harness.workspace.writeBeside("machine-id", "runner1"),
    );

    await harness.runCommand();

    expect(harness.workspace.names()).toStrictEqual(["runner1-v15.db"]);
    expect(harness.printed[0]).toContain(
      "Adopted runner1-v15.db as runner1-v15.db",
    );
  });

  it("reports when no database was restored", async () => {
    expect.hasAssertions();

    await harness.runCommand();

    expect(harness.printed).toStrictEqual([
      "🪪 No Nx cache database was restored",
    ]);
  });

  it("warns and changes nothing when no id file yields an id", async () => {
    expect.hasAssertions();

    harness.workspace.add("new-v15.db", 10);
    vi.stubEnv("MACHINE_ID_FILES", `${harness.workspace.directory}/missing`);

    await harness.runCommand();

    expect(harness.workspace.names()).toStrictEqual(["new-v15.db"]);
    expect(harness.printed).toStrictEqual([
      "::warning::No machine id to adopt the Nx cache database under",
    ]);
  });

  it("warns and changes nothing when the newest name has no schema suffix", async () => {
    expect.hasAssertions();

    harness.workspace.add("unversioned1.db", 10);
    vi.stubEnv(
      "MACHINE_ID_FILES",
      harness.workspace.writeBeside("machine-id", "runner1"),
    );

    await harness.runCommand();

    expect(harness.workspace.names()).toStrictEqual(["unversioned1.db"]);
    expect(harness.printed).toStrictEqual([
      "::warning::Not adopting unversioned1.db: no -v<schema> suffix to keep",
    ]);
  });
});
