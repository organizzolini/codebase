import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresUriError } from "../../postgresql-utilities.constants";

import { PostgresqlCredentialsService } from "./postgresql-credentials.service";

import type { PostgresUriConnection } from "../../postgresql-utilities.types";

const CONNECTION: PostgresUriConnection = {
  database: "fixture_development",
  host: "database.example.com",
  password: "s3cr3t:p@ss",
  port: 6543,
  username: "fixture_username",
};

describe(PostgresqlCredentialsService, () => {
  let service: PostgresqlCredentialsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlCredentialsService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlCredentialsService);

    expect(instance).toBeInstanceOf(PostgresqlCredentialsService);
  });

  it("builds an unopened driver connection to one database", () => {
    const dataSource = service.dataSource(CONNECTION);

    expect(dataSource.isInitialized).toBe(false);
    expect(dataSource.options).toStrictEqual({
      applicationName: "database",
      logging: false,
      type: "postgres",
      ...CONNECTION,
    });
  });

  describe("describePostgresFailure", () => {
    it.each([
      [" boom\n", undefined, "boom"],
      ["", "spawn pg_dump ENOENT", "spawn pg_dump ENOENT"],
      ["boom", "ignored", "boom"],
      ["  ", undefined, "no error output"],
    ])("reads stderr %j and failure %j as %j", (stderr, message, detail) => {
      expect(
        service.describePostgresFailure({
          ...(message === undefined ? {} : { failure: { message } }),
          status: 1,
          stderr,
          stdout: "",
          timedOut: false,
        }),
      ).toBe(detail);
    });
  });

  describe("parsePostgresUri", () => {
    it("parses every part of a postgresql URI, decoding its credentials", () => {
      expect(
        service.parsePostgresUri(
          "postgresql://fixture_username:s3cr3t%3Ap%40ss@database.example.com:6543/fixture_development",
          "--source-uri",
        ),
      ).toStrictEqual(CONNECTION);
    });

    it("accepts the postgres scheme and defaults the port", () => {
      expect(
        service.parsePostgresUri(
          "postgres://fixture@localhost/fixture",
          "--source-uri",
        ),
      ).toStrictEqual({
        database: "fixture",
        host: "localhost",
        password: "",
        port: 5432,
        username: "fixture",
      });
    });

    it.each([
      ["an invalid string", "not a uri", "is not a valid URI"],
      [
        "another scheme",
        "mysql://user:password@localhost:3306/database",
        "must start with postgresql:// or postgres://",
      ],
      ["no host", "postgresql:///database", "must name a host"],
      [
        "no username",
        "postgresql://localhost:5432/database",
        "must name a user",
      ],
      [
        "no database",
        "postgresql://user:password@localhost:5432",
        "must name a database",
      ],
      [
        "no database after the slash",
        "postgresql://user:password@localhost/",
        "must name a database",
      ],
      [
        "query parameters",
        "postgresql://user@localhost/database?application_name=fixture",
        "must not carry query parameters",
      ],
      [
        "a malformed percent-encoding",
        "postgresql://user:password%zz@localhost/database",
        "has a malformed percent-encoding",
      ],
    ])(
      "rejects %s, naming the option but never echoing the URI",
      (_case, uri, reason) => {
        expect(() => service.parsePostgresUri(uri, "--target-uri")).toThrow(
          new PostgresUriError("--target-uri", reason),
        );
        expect(() => service.parsePostgresUri(uri, "--target-uri")).toThrow(
          `--target-uri ${reason}`,
        );
        expect(() => service.parsePostgresUri(uri, "--target-uri")).not.toThrow(
          /password/u,
        );
      },
    );
  });

  describe("postgresProcessEnvironment", () => {
    it("hands the connection over as PG* variables, dropping inherited ones", () => {
      const environment = service.postgresProcessEnvironment(CONNECTION, {
        HOME: "/home/fixture",
        PGPASSFILE: "/home/fixture/credentials",
        PGSERVICE: "production",
      });

      expect(environment).toStrictEqual({
        HOME: "/home/fixture",
        PGDATABASE: "fixture_development",
        PGHOST: "database.example.com",
        PGPASSWORD: "s3cr3t:p@ss",
        PGPORT: "6543",
        PGUSER: "fixture_username",
      });
    });

    it("leaves PGPASSWORD unset when the URI carries no password", () => {
      const environment = service.postgresProcessEnvironment(
        { ...CONNECTION, password: "" },
        { PGPASSWORD: "inherited" },
      );

      expect(environment).not.toHaveProperty("PGPASSWORD");
    });

    it("hands over the connection's TLS mode when it sets one", () => {
      expect(
        service.postgresProcessEnvironment(
          { ...CONNECTION, sslMode: "disable" },
          { PGSSLMODE: "require" },
        ),
      ).toHaveProperty("PGSSLMODE", "disable");
    });

    it("hands over no connection at all when there is none", () => {
      expect(
        service.postgresProcessEnvironment(undefined, {
          HOME: "/home/fixture",
          PGPASSWORD: "inherited",
        }),
      ).toStrictEqual({ HOME: "/home/fixture" });
    });

    it("reads the current process environment by default", () => {
      expect(service.postgresProcessEnvironment(CONNECTION)).toMatchObject({
        PGHOST: "database.example.com",
      });
    });
  });

  describe("maskPostgresCredentials", () => {
    it("masks the password of every URI in the text", () => {
      expect(
        service.maskPostgresCredentials(
          "from postgresql://user:one@host/a to postgres://other:two%40x@host/b",
        ),
      ).toBe(
        "from postgresql://user:****@host/a to postgres://other:****@host/b",
      );
    });

    it("masks a known password wherever it appears", () => {
      expect(
        service.maskPostgresCredentials(
          'FATAL: password "s3cr3t:p@ss" rejected; s3cr3t:p@ss again',
          CONNECTION.password,
        ),
      ).toBe('FATAL: password "****" rejected; **** again');
    });

    it("leaves text without credentials unchanged", () => {
      expect(
        service.maskPostgresCredentials("postgresql://user@host/database", ""),
      ).toBe("postgresql://user@host/database");
    });
  });
});
