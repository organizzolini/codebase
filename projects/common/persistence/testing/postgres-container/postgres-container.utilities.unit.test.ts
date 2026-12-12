import { describe, expect, it } from "vitest";

import { postgresInitializationSql } from "./postgres-container.utilities";

// 🧪 Tests

const connection = {
  database: "sempientor_testing",
  host: "localhost",
  password: "sempientor_password",
  port: 5432,
  schema: "sempientor",
  username: "sempientor_username",
};

describe(postgresInitializationSql, () => {
  it("creates the role, database, and schema without extensions", () => {
    expect(postgresInitializationSql(connection)).toBe(
      [
        "CREATE ROLE sempientor_username LOGIN PASSWORD 'sempientor_password';",
        "CREATE DATABASE sempientor_testing OWNER sempientor_username;",
        String.raw`\connect sempientor_testing`,
        "CREATE SCHEMA sempientor AUTHORIZATION sempientor_username;",
        "",
      ].join("\n"),
    );
  });

  it("creates each extension in the schema after the schema exists", () => {
    const sql = postgresInitializationSql(connection, ["vector"]);

    expect(sql).toContain("CREATE EXTENSION vector SCHEMA sempientor;");
    expect(sql.indexOf("CREATE SCHEMA")).toBeLessThan(
      sql.indexOf("CREATE EXTENSION"),
    );
  });

  it("rejects an extension name that is not an identifier", () => {
    expect(() =>
      postgresInitializationSql(connection, ["vector; select 1"]),
    ).toThrow("Invalid extension name");
  });
});
