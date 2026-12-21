import { readFile } from "node:fs/promises";

import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { ANALYTICAL_SETTINGS_URL } from "../../../../../testing/postgres-container/postgres-container.constants";
import { analyticalSettingValue } from "../../../../../testing/postgres-container/postgres-container.utilities";

import { CRON_DATABASE } from "./analytical-ingest.constants";
import {
  installAnalyticalIngest,
  uninstallAnalyticalIngest,
} from "./analytical-ingest.utilities";

import type { QueryRunner } from "typeorm";

// 🧪 Tests

describe("analytical-ingest utilities", () => {
  // Only superusers may read `cron.database_name`, so the helper repeats it.
  it("schedules on the database the analytical settings name", async () => {
    const settings = await readFile(ANALYTICAL_SETTINGS_URL, "utf8");

    expect(analyticalSettingValue(settings, "cron.database_name")).toBe(
      CRON_DATABASE,
    );
  });

  it.each(["Fixture", "fixture; drop table x", 'a"b'])(
    "rejects %s, which is not a plain identifier",
    async (name) => {
      const queryRunner = createMock<QueryRunner>();

      await expect(
        installAnalyticalIngest(queryRunner, name, ["event"]),
      ).rejects.toThrow("Invalid identifier");
      await expect(
        installAnalyticalIngest(queryRunner, "fixture", [name]),
      ).rejects.toThrow("Invalid identifier");
    },
  );

  it("refuses a data source that is not Postgres", async () => {
    const queryRunner = createMock<QueryRunner>({
      dataSource: { options: { type: "mysql" } },
    });

    await expect(
      uninstallAnalyticalIngest(queryRunner, "fixture"),
    ).rejects.toThrow("needs a Postgres data source");
  });
});
