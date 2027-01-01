import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { DEFAULT_POSTGRES_PORT } from "../../../postgresql/postgresql.constants";
import {
  MASKED_PASSWORD,
  POSTGRES_ENVIRONMENT_PREFIX,
  POSTGRES_URI_PASSWORD_PATTERN,
  POSTGRES_URI_PROTOCOLS,
  PostgresUriError,
} from "../../postgresql-utilities.constants";

import type { PostgresUriConnection } from "../../postgresql-utilities.types";
import type { ExecutionResult } from "@codebase/processes";

/**
 * Parses connection URIs, masks credentials in anything logged, and turns a
 * connection into a client tool's environment or a driver's data source.
 */
@Injectable()
export class PostgresqlCredentialsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Why `url` cannot name a database to connect to, or `undefined` when it can. */
  private postgresUriProblem(url: URL): string | undefined {
    if (!POSTGRES_URI_PROTOCOLS.includes(url.protocol)) {
      return "must start with postgresql:// or postgres://";
    }
    if (url.hostname === "") return "must name a host";
    if (url.username === "") return "must name a user";
    if (url.pathname.length <= 1) return "must name a database";
    if (url.search !== "") return "must not carry query parameters";
    return undefined;
  }

  // 🌎 Public Methods

  /** A driver connection to `connection`, not yet opened. */
  dataSource({
    database,
    host,
    password,
    port,
    username,
  }: PostgresUriConnection): DataSource {
    return new DataSource({
      applicationName: "database",
      database,
      host,
      logging: false,
      password,
      port,
      type: "postgres",
      username,
    });
  }

  /**
   * What a failed client tool said: its error output, else why it did not
   * simply exit, else that it said nothing.
   */
  describePostgresFailure({ failure, stderr }: ExecutionResult): string {
    return stderr.trim() || (failure?.message ?? "no error output");
  }

  /**
   * Masks every URI password, and `password` wherever else it appears, with
   * `****`. Everything logged passes through here.
   */
  maskPostgresCredentials(text: string, password = ""): string {
    const masked = text.replaceAll(
      POSTGRES_URI_PASSWORD_PATTERN,
      `$1${MASKED_PASSWORD}@`,
    );

    return password === ""
      ? masked
      : masked.replaceAll(password, MASKED_PASSWORD);
  }

  /**
   * Parses a `postgresql://` URI, which needs a user, host, and database; the
   * password is optional.
   * @throws PostgresUriError naming `option`, never the URI.
   */
  parsePostgresUri(uri: string, option: string): PostgresUriConnection {
    const url = URL.parse(uri);
    if (url === null) throw new PostgresUriError(option, "is not a valid URI");

    const problem = this.postgresUriProblem(url);
    if (problem !== undefined) throw new PostgresUriError(option, problem);

    try {
      return {
        database: decodeURIComponent(url.pathname.slice(1)),
        host: url.hostname,
        password: decodeURIComponent(url.password),
        port: url.port === "" ? DEFAULT_POSTGRES_PORT : Number(url.port),
        username: decodeURIComponent(url.username),
      };
    } catch {
      throw new PostgresUriError(option, "has a malformed percent-encoding");
    }
  }

  /**
   * The environment a client tool runs with: inherited `PG*` variables removed,
   * so nothing comes from the shell, and the connection laid over it.
   */
  postgresProcessEnvironment(
    connection: PostgresUriConnection | undefined,
    environment: NodeJS.ProcessEnv = process.env,
  ): NodeJS.ProcessEnv {
    const inherited = Object.fromEntries(
      Object.entries(environment).filter(
        ([key]) => !key.startsWith(POSTGRES_ENVIRONMENT_PREFIX),
      ),
    );
    if (connection === undefined) return inherited;

    const { database, host, password, port, sslMode, username } = connection;
    return {
      ...inherited,
      PGDATABASE: database,
      PGHOST: host,
      PGPORT: String(port),
      PGUSER: username,
      ...(password === "" ? {} : { PGPASSWORD: password }),
      ...(sslMode === undefined ? {} : { PGSSLMODE: sslMode }),
    };
  }
}
