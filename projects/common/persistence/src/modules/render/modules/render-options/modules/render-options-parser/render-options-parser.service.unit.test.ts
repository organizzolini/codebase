import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlCredentialsService } from "../../../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";

import { RenderOptionsParserService } from "./render-options-parser.service";

describe(RenderOptionsParserService, () => {
  let parserService: RenderOptionsParserService;

  beforeAll(async () => {
    ({ instance: parserService } = await buildTestingModule(
      RenderOptionsParserService,
      { providers: [PostgresqlCredentialsService] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderOptionsParserService, {
      providers: [PostgresqlCredentialsService],
    });

    expect(instance).toBeInstanceOf(RenderOptionsParserService);
  });

  describe("parseGraphDiagram", () => {
    it.each([
      [undefined, "flowchart"],
      ["flowchart", "flowchart"],
      ["filetree", "filetree"],
    ] as const)("reads %j as the %s diagram", (value, diagram) => {
      expect(parserService.parseGraphDiagram(value)).toBe(diagram);
    });

    it.each(["tree", "Filetree", "", "flowchart "])(
      "rejects %j, listing the choices",
      (value) => {
        expect(() => parserService.parseGraphDiagram(value)).toThrow(
          `--diagram must be flowchart or filetree, e.g. --diagram filetree; got "${value}"`,
        );
      },
    );
  });

  describe("parseGraphFilter", () => {
    it.each([
      ["name=Inbox", "name", "=", "Inbox"],
      ["name!=Inbox", "name", "!=", "Inbox"],
      ["name~=box", "name", "~=", "box"],
      ["id<4", "id", "<", "4"],
      ["id>4", "id", ">", "4"],
    ])(
      "parses %s as column, operator, and value",
      (expression, column, operator, value) => {
        expect(parserService.parseGraphFilter(expression)).toStrictEqual({
          column,
          expression,
          operator,
          value,
        });
      },
    );

    it("keeps everything after the operator as the value, equals signs included", () => {
      expect(parserService.parseGraphFilter("name==a=b").value).toBe("=a=b");
      expect(parserService.parseGraphFilter("name=").value).toBe("");
    });

    it.each([
      "name",
      "name ~ box",
      "name~~box",
      "=Inbox",
      "1name=x",
      "name:asc",
      "",
    ])("rejects %j, which is not column<op>value", (expression) => {
      expect(() => parserService.parseGraphFilter(expression)).toThrow(
        `--filter "${expression}" must be column<op>value, e.g. --filter name~=Inbox; operators are =, !=, ~= (contains), <, >`,
      );
    });
  });

  describe("parseGraphSort", () => {
    it.each([
      ["name", "name", "asc"],
      ["name:asc", "name", "asc"],
      ["id:desc", "id", "desc"],
    ])(
      "parses %s as column and direction, ascending by default",
      (expression, column, direction) => {
        expect(parserService.parseGraphSort(expression)).toStrictEqual({
          column,
          direction,
          expression,
        });
      },
    );

    it.each(["name:up", "name:", ":asc", "name desc", ""])(
      "rejects %j, which is not column with an optional :asc or :desc",
      (expression) => {
        expect(() => parserService.parseGraphSort(expression)).toThrow(
          `--sort "${expression}" must be column, column:asc, or column:desc, e.g. --sort name:desc`,
        );
      },
    );
  });

  describe("parseGraphFields", () => {
    it("names icon, note and rank when no flag names others", () => {
      expect(parserService.parseGraphFields({})).toStrictEqual({
        icon: "icon",
        note: "note",
        rank: "rank",
      });
    });

    it("takes each field a flag names, trimmed", () => {
      expect(
        parserService.parseGraphFields({
          iconField: " glyph ",
          noteField: "description",
          rankField: "position",
        }),
      ).toStrictEqual({
        icon: "glyph",
        note: "description",
        rank: "position",
      });
    });

    it("falls back to the default for a blank flag", () => {
      expect(parserService.parseGraphFields({ iconField: "  " }).icon).toBe(
        "icon",
      );
    });
  });
});
