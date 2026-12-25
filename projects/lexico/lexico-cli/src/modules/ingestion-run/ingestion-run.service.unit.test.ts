import { QueryFailedError, QueryRunnerAlreadyReleasedError } from "typeorm";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestionRunService } from "./ingestion-run.service";

/** An error raised while taking a connection, which TypeORM passes on bare. */
function bare(message: string, properties: object = {}): Error {
  return Object.assign(new Error(message), properties);
}

/** A query the server answered with this error code, or a lost client with none. */
function failedQuery(code?: string): QueryFailedError {
  return new QueryFailedError(
    "SELECT 1",
    [],
    Object.assign(new Error("failed"), code ? { code } : {}),
  );
}

describe(IngestionRunService, () => {
  let service: IngestionRunService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(IngestionRunService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(IngestionRunService);

    expect(instance).toBeInstanceOf(IngestionRunService);
  });

  it.each<[string, unknown]>([
    ["a connection lost mid-query", failedQuery()],
    ["a connection exception", failedQuery("08006")],
    ["a read-only server", failedQuery("25006")],
    ["a full disk", failedQuery("53100")],
    ["a shutdown", failedQuery("57P01")],
    ["a released connection", new QueryRunnerAlreadyReleasedError()],
    ["a refused socket", bare("connect", { code: "ECONNREFUSED" })],
    ["a failed lookup", bare("getaddrinfo", { code: "EAI_AGAIN" })],
    ["a starting server", bare("starting up", { severity: "FATAL" })],
    ["a hung up socket", bare("Connection terminated unexpectedly")],
    ["a connect timeout", bare("timeout exceeded when trying to connect")],
  ])("is true of %s", (_name, error) => {
    expect(service.isDatabaseFailure(error)).toBe(true);
  });

  it.each<[string, unknown]>([
    ["data it cannot hold", failedQuery("22001")],
    ["a broken constraint", failedQuery("23505")],
    ["a row upserted twice", failedQuery("21000")],
    ["a value too large to index", failedQuery("54000")],
    ["a page that cannot be parsed", new TypeError("no headword")],
    ["a missing page", new Error("Missing wiktionary page for word: a")],
    ["a bad argument", bare("bad", { code: "ERR_INVALID_ARG_TYPE" })],
    ["a missing file", bare("open", { code: "ENOENT" })],
    ["a thrown string", "boom"],
  ])("is false of %s", (_name, error) => {
    expect(service.isDatabaseFailure(error)).toBe(false);
  });
});
