import { Test } from "@nestjs/testing";
import { describe, expect, it } from "vitest";

import { environmentSchema } from "./interface.constants";
import { InterfaceModule } from "./interface.module";
import { GraphqlClientService } from "./modules/graphql-client/graphql-client.service";
import { GraphqlSchemaService } from "./modules/graphql-schema/graphql-schema.service";
import { GraphqlServerService } from "./modules/graphql-server/graphql-server.service";

describe("main end-to-end suite", () => {
  describe("environment schema e2e", () => {
    it("allows an empty schema by default", () => {
      expect.hasAssertions();
      expect(environmentSchema.parse({})).toStrictEqual({});
    });
  });

  describe("root module e2e", () => {
    it("boots with the services of its three modules", async () => {
      expect.hasAssertions();

      const module = await Test.createTestingModule({
        imports: [InterfaceModule],
      }).compile();

      expect(module.get(GraphqlClientService)).toBeInstanceOf(
        GraphqlClientService,
      );
      expect(module.get(GraphqlSchemaService)).toBeInstanceOf(
        GraphqlSchemaService,
      );
      expect(module.get(GraphqlServerService)).toBeInstanceOf(
        GraphqlServerService,
      );

      await module.close();
    });
  });

  describe("package entry e2e", () => {
    it("exports the server module and service", async () => {
      expect.hasAssertions();

      const entry = await import("./index");

      expect(entry.GraphqlServerService).toBe(GraphqlServerService);
      expect(entry.GraphqlServerModule).toBeTypeOf("function");
    });
  });
});
