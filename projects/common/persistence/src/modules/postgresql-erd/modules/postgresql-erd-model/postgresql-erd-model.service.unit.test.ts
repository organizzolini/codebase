import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlErdModelService } from "./postgresql-erd-model.service";

describe(PostgresqlErdModelService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlErdModelService);

    expect(instance).toBeInstanceOf(PostgresqlErdModelService);
  });

  it("reads exported entities, their columns, and many-to-one relations", async () => {
    const { instance } = await buildTestingModule(PostgresqlErdModelService);
    const model = await instance.readModel([
      "testing/fixtures/postgresql-erd/department.entities.ts",
      "testing/fixtures/postgresql-erd/employee.entities.ts",
    ]);

    expect(model).toStrictEqual({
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
              name: "managerCode",
              nullable: false,
              primaryKey: false,
              type: "String",
            },
          ],
          name: "ErdDepartment",
          relations: [],
          tableName: "departments",
        },
        {
          columns: [
            {
              name: "id",
              nullable: false,
              primaryKey: true,
              type: "uuid",
            },
            {
              name: "name",
              nullable: false,
              primaryKey: false,
              type: "text",
            },
          ],
          name: "ErdEmployee",
          relations: [
            {
              cardinality: "many-to-one",
              name: "department",
              target: "ErdDepartment",
            },
          ],
          tableName: "ErdEmployee",
        },
      ],
    });
  });

  it("uses reflected property types when view columns omit explicit types", async () => {
    const { instance } = await buildTestingModule(PostgresqlErdModelService);
    const model = await instance.readModel([
      "testing/fixtures/postgresql-erd/reflected-view.entities.ts",
    ]);

    expect(model).toStrictEqual({
      entities: [
        {
          columns: [
            {
              name: "count",
              nullable: false,
              primaryKey: false,
              type: "Number",
            },
            {
              name: "createdAt",
              nullable: false,
              primaryKey: false,
              type: "Date",
            },
            {
              name: "label",
              nullable: false,
              primaryKey: false,
              type: "String",
            },
            {
              name: "optionalLabel",
              nullable: false,
              primaryKey: false,
              type: "Object",
            },
          ],
          kind: "view",
          name: "ErdReflectedView",
          relations: [],
          tableName: "reflected_view",
        },
      ],
    });
  });

  it("adds a name-only relation target without following its relations", async () => {
    const { instance } = await buildTestingModule(PostgresqlErdModelService);
    const model = await instance.readModel([
      "testing/fixtures/postgresql-erd/external/external-owner.entities.ts",
    ]);

    expect(model.entities).toStrictEqual([
      {
        columns: [
          {
            name: "id",
            nullable: false,
            primaryKey: true,
            type: "uuid",
          },
        ],
        name: "ErdExternalOwner",
        relations: [
          {
            cardinality: "many-to-one",
            name: "organization",
            target: "ErdExternalOrganization",
          },
          {
            cardinality: "many-to-one",
            name: "secondaryOrganization",
            target: "ErdExternalOrganization",
          },
        ],
        tableName: "ErdExternalOwner",
      },
      { name: "ErdExternalOrganization" },
    ]);
  });

  it("includes the edge, node, and graph entities a graph generates, though no file exports them", async () => {
    const { instance } = await buildTestingModule(PostgresqlErdModelService);
    const model = await instance.readModel([
      "testing/fixtures/graphs/generated/network.entities.ts",
    ]);

    expect(model.entities.map(({ name }) => name).toSorted()).toStrictEqual([
      "Network",
      "NetworkLine",
      "Station",
    ]);
  });

  it("includes the closure table of a tree and the join table of a many-to-many, as TypeORM creates them", async () => {
    const { instance } = await buildTestingModule(PostgresqlErdModelService);
    const model = await instance.readModel([
      "testing/fixtures/postgresql-erd/article.entities.ts",
      "testing/fixtures/postgresql-erd/category.entities.ts",
    ]);
    const derived = model.entities.filter(
      (entity) => "kind" in entity && entity.kind !== undefined,
    );

    expect(derived).toStrictEqual([
      {
        columns: [
          {
            name: "erd_articles_id",
            nullable: false,
            primaryKey: true,
            type: "uuid",
          },
          {
            name: "erd_categories_id",
            nullable: false,
            primaryKey: true,
            type: "uuid",
          },
        ],
        kind: "join-table",
        name: "erd_articles_erd_categories",
        relations: [
          {
            cardinality: "many-to-one",
            name: "erd_articles_id",
            target: "erd_articles",
          },
          {
            cardinality: "many-to-one",
            name: "erd_categories_id",
            target: "erd_categories",
          },
        ],
        tableName: "erd_articles_erd_categories",
      },
      {
        columns: [
          {
            name: "id_ancestor",
            nullable: false,
            primaryKey: true,
            type: "uuid",
          },
          {
            name: "id_descendant",
            nullable: false,
            primaryKey: true,
            type: "uuid",
          },
        ],
        kind: "closure-table",
        name: "erd_categories_closure",
        relations: [
          {
            cardinality: "many-to-one",
            name: "id_ancestor",
            target: "erd_categories",
          },
          {
            cardinality: "many-to-one",
            name: "id_descendant",
            target: "erd_categories",
          },
        ],
        tableName: "erd_categories_closure",
      },
    ]);
  });

  it("marks a materialized view as one", async () => {
    const { instance } = await buildTestingModule(PostgresqlErdModelService);
    const model = await instance.readModel([
      "testing/fixtures/postgresql-erd/materialized-view.entities.ts",
    ]);

    expect(model.entities).toStrictEqual([
      {
        columns: [
          { name: "total", nullable: false, primaryKey: false, type: "Number" },
        ],
        kind: "materialized-view",
        name: "ErdMaterializedView",
        relations: [],
        tableName: "materialized_view",
      },
    ]);
  });

  it("includes columns inherited from the Postgresql identifiable entity", async () => {
    const { instance } = await buildTestingModule(PostgresqlErdModelService);
    const model = await instance.readModel([
      "testing/fixtures/postgresql-erd/employee.entities.ts",
    ]);
    const employee = model.entities.find(({ name }) => name === "ErdEmployee");

    if (employee === undefined || !("columns" in employee)) {
      throw new Error("Expected the employee entity to include columns.");
    }

    const expectedColumn: {
      name: string;
      nullable: boolean;
      primaryKey: boolean;
      type: string;
    } = {
      name: "id",
      nullable: false,
      primaryKey: true,
      type: "uuid",
    };

    expect(employee.columns).toContainEqual(expectedColumn);
  });

  it("reads an empty model when an entity glob matches no file", async () => {
    const { instance } = await buildTestingModule(PostgresqlErdModelService);
    const model = await instance.readModel([
      "testing/fixtures/postgresql-erd/missing-*.entities.ts",
    ]);

    expect(model).toStrictEqual({ entities: [] });
  });

  it("fails when one entity glob matches no file beside one that does", async () => {
    const { instance } = await buildTestingModule(PostgresqlErdModelService);

    await expect(
      instance.readModel([
        "testing/fixtures/postgresql-erd/no-entity.fixture.ts",
        "testing/fixtures/postgresql-erd/missing-*.entities.ts",
      ]),
    ).rejects.toThrow(
      "No files matched entity globs: testing/fixtures/postgresql-erd/missing-*.entities.ts",
    );
  });

  it("fails when no entity globs are provided", async () => {
    const { instance } = await buildTestingModule(PostgresqlErdModelService);

    await expect(instance.readModel([])).rejects.toThrow(
      "No entity file globs were provided.",
    );
  });

  it("fails when matched files export no decorated entity", async () => {
    const { instance } = await buildTestingModule(PostgresqlErdModelService);

    await expect(
      instance.readModel([
        "testing/fixtures/postgresql-erd/no-entity.fixture.ts",
      ]),
    ).rejects.toThrow(
      "No exported @Entity classes found in matched files for globs: testing/fixtures/postgresql-erd/no-entity.fixture.ts",
    );
  });
});
