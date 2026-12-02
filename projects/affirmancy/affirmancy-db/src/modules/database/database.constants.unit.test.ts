import { describe, expect, it } from "vitest";

import { postgresEnvironmentKeys } from "@codebase/persistence";

import { DATABASE_ENVIRONMENT_SHAPE } from "./database.constants";

describe("database environment shape", () => {
  it("declares the AFFIRMANCY_POSTGRES_* variables the database connects with", () => {
    expect(Object.keys(DATABASE_ENVIRONMENT_SHAPE).toSorted()).toStrictEqual(
      postgresEnvironmentKeys("affirmancy").toSorted(),
    );
  });
});
