import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphqlClientService } from "./graphql-client.service";

describe(GraphqlClientService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphqlClientService);

    expect(instance).toBeInstanceOf(GraphqlClientService);
  });

  it("builds the codegen configuration for the schema it is given", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GraphqlClientService);

    expect(instance.createCodegenConfig({ schema: "schema.gql" }).schema).toBe(
      "schema.gql",
    );
  });
});
