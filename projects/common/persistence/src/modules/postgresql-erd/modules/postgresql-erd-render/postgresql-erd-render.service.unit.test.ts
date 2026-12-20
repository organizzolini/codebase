import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { POSTGRESQL_ERD_MODEL_SCHEMA } from "../../../../index";
import { RenderMermaidSectionsService } from "../../../render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service";
import { PostgresqlErdModelService } from "../postgresql-erd-model/postgresql-erd-model.service";
import { PostgresqlErdSectionsService } from "../postgresql-erd-sections/postgresql-erd-sections.service";

import { PostgresqlErdRenderService } from "./postgresql-erd-render.service";

import type { PostgresqlErdModel } from "../../../../index";

/** Reads the model of the entity files `globs` name, as the service does. */
async function readPostgresqlErdModel(
  globs: string[],
): Promise<PostgresqlErdModel> {
  const { instance } = await buildTestingModule(PostgresqlErdModelService);

  return instance.readModel(globs);
}

describe(PostgresqlErdRenderService, () => {
  let renderService: PostgresqlErdRenderService;

  beforeAll(async () => {
    ({ instance: renderService } = await buildTestingModule(
      PostgresqlErdRenderService,
      {
        providers: [PostgresqlErdSectionsService, RenderMermaidSectionsService],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlErdRenderService, {
      providers: [PostgresqlErdSectionsService, RenderMermaidSectionsService],
    });

    expect(instance).toBeInstanceOf(PostgresqlErdRenderService);
  });

  describe("renderPostgresqlErdModel", () => {
    it("renders each relationship cardinality and the entity table names", () => {
      const model: PostgresqlErdModel = {
        entities: [
          {
            columns: [],
            name: "ErdSource",
            relations: [
              {
                cardinality: "one-to-one",
                name: "oneToOne",
                target: "ErdOneToOne",
              },
              {
                cardinality: "one-to-many",
                name: "oneToMany",
                target: "ErdOneToMany",
              },
              {
                cardinality: "many-to-one",
                name: "manyToOne",
                target: "ErdManyToOne",
              },
              {
                cardinality: "many-to-many",
                name: "manyToMany",
                target: "ErdManyToMany",
              },
            ],
            tableName: "sources",
          },
          { name: "ErdOneToOne" },
          { name: "ErdOneToMany" },
          { name: "ErdManyToOne" },
          { name: "ErdManyToMany" },
        ],
      };

      expect(renderService.renderPostgresqlErdModel(model)).toBe(
        [
          "erDiagram",
          "  direction LR",
          "  sources ||--|| ErdOneToOne : oneToOne",
          "  sources ||--o{ ErdOneToMany : oneToMany",
          "  sources }o--|| ErdManyToOne : manyToOne",
          "  sources }o--o{ ErdManyToMany : manyToMany",
          "  sources {",
          "  }",
          "  ErdOneToOne",
          "  ErdOneToMany",
          "  ErdManyToOne",
          "  ErdManyToMany",
        ].join("\n"),
      );
    });

    it("maps column types and includes primary-key and nullability markers", () => {
      const model: PostgresqlErdModel = {
        entities: [
          {
            columns: [
              {
                name: "id",
                nullable: false,
                primaryKey: true,
                type: "uuid",
              },
              {
                name: "description",
                nullable: true,
                primaryKey: false,
                type: "text",
              },
              {
                name: "active",
                nullable: false,
                primaryKey: false,
                type: "Boolean",
              },
            ],
            name: "ErdExample",
            relations: [],
            tableName: "examples",
          },
        ],
      };

      expect(renderService.renderPostgresqlErdModel(model)).toBe(
        [
          "erDiagram",
          "  direction LR",
          "  examples {",
          '    string id PK "not nullable"',
          '    string description "nullable"',
          '    boolean active "not nullable"',
          "  }",
        ].join("\n"),
      );
    });

    it("quotes entity names and relationship labels containing spaces", () => {
      const model: PostgresqlErdModel = {
        entities: [
          {
            columns: [],
            name: "ErdOwner",
            relations: [
              {
                cardinality: "many-to-one",
                name: "belongs to",
                target: "ErdUnusualTable",
              },
            ],
            tableName: "owners",
          },
          {
            columns: [],
            name: "ErdUnusualTable",
            relations: [],
            tableName: "unusual table",
          },
        ],
      };

      expect(renderService.renderPostgresqlErdModel(model)).toContain(
        '  owners }o--|| "unusual table" : "belongs to"',
      );
    });

    it("escapes column names and falls back for unknown types with spaces", () => {
      const model: PostgresqlErdModel = {
        entities: [
          {
            columns: [
              {
                name: "display name",
                nullable: true,
                primaryKey: false,
                type: "unrecognized type",
              },
            ],
            name: "ErdExample",
            relations: [],
            tableName: "examples",
          },
        ],
      };

      expect(renderService.renderPostgresqlErdModel(model)).toContain(
        '    string `display name` "nullable"',
      );
    });
  });

  describe("splicePostgresqlErdMarkdown", () => {
    const model: PostgresqlErdModel = {
      entities: [{ name: "ErdExample" }],
    };
    const block = [
      "<!-- postgresql-erd:start -->",
      "",
      "```mermaid",
      "erDiagram",
      "  direction LR",
      "  ErdExample",
      "```",
      "",
      "<!-- postgresql-erd:end -->",
    ].join("\n");

    it("replaces only the anchored block and is idempotent", () => {
      const markdown = [
        "# Before",
        "<!-- postgresql-erd:start -->",
        "stale diagram",
        "<!-- postgresql-erd:end -->",
        "# After",
      ].join("\n");
      const spliced = renderService.splicePostgresqlErdMarkdown(
        markdown,
        model,
      );

      expect(spliced).toBe(
        ["# Before", ...block.split("\n"), "# After"].join("\n"),
      );
      expect(renderService.splicePostgresqlErdMarkdown(spliced, model)).toBe(
        spliced,
      );
    });

    it("appends the anchored block when the markdown has no markers", () => {
      expect(renderService.splicePostgresqlErdMarkdown("# Readme", model)).toBe(
        ["# Readme", "", ...block.split("\n"), ""].join("\n"),
      );
    });

    it("keeps a trailing newline when appending to markdown", () => {
      expect(
        renderService.splicePostgresqlErdMarkdown("# Readme\n", model),
      ).toBe(["# Readme", "", ...block.split("\n"), ""].join("\n"));
    });

    it("creates the marker block for an empty markdown document", () => {
      expect(renderService.splicePostgresqlErdMarkdown("", model)).toBe(
        `${block}\n`,
      );
    });

    it("creates the marker block when no markdown document exists", () => {
      expect(renderService.splicePostgresqlErdMarkdown(undefined, model)).toBe(
        `${block}\n`,
      );
    });

    it("rejects an incomplete marker pair rather than replacing prose", () => {
      expect(() =>
        renderService.splicePostgresqlErdMarkdown(
          "<!-- postgresql-erd:start -->\nhandwritten",
          model,
        ),
      ).toThrow(/one ordered pair/);
    });
  });

  describe("isPostgresqlErdMarkdownCurrent", () => {
    const model: PostgresqlErdModel = {
      entities: [{ name: "ErdExample" }],
    };
    const freshMarkdown = [
      "<!-- postgresql-erd:start -->",
      "",
      "```mermaid",
      "erDiagram",
      "  direction LR",
      "  ErdExample",
      "```",
      "",
      "<!-- postgresql-erd:end -->",
      "",
    ].join("\n");

    it("distinguishes fresh and stale markdown content", () => {
      expect(
        renderService.isPostgresqlErdMarkdownCurrent(freshMarkdown, model),
      ).toBe(true);
      expect(
        renderService.isPostgresqlErdMarkdownCurrent(
          freshMarkdown.replace("  ErdExample", "  ErdStale"),
          model,
        ),
      ).toBe(false);
    });
  });

  it("draws a derived table with its foreign keys to the entity's name", async () => {
    const rendered = renderService.renderPostgresqlErdModel(
      await readPostgresqlErdModel([
        "testing/fixtures/postgresql-erd/category.entities.ts",
      ]),
    );

    expect(rendered).toContain(
      "erd_categories_closure }o--|| erd_categories : id_ancestor",
    );
    expect(rendered).toContain(
      '  erd_categories_closure {\n    string id_ancestor PK "not nullable"',
    );
  });

  it("marks a view as one, in the model and in its drawn title", async () => {
    const model = await readPostgresqlErdModel([
      "testing/fixtures/postgresql-erd/reflected-view.entities.ts",
    ]);

    expect(model.entities).toMatchObject([
      { kind: "view", tableName: "reflected_view" },
    ]);
    expect(renderService.renderPostgresqlErdModel(model)).toContain(
      '  reflected_view["reflected_view (view)"] {',
    );
  });

  it("rejects malformed full entities instead of parsing them as references", () => {
    expect(() =>
      POSTGRESQL_ERD_MODEL_SCHEMA.parse({
        entities: [{ columns: "invalid", name: "ErdDepartment" }],
      }),
    ).toThrow(/unrecognized key/i);
  });
});
