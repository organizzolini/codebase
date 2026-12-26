import { Attribute, Meander } from "@codebase/meanderaw-db";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** A field, the root it is under, and the values it holds. */
export interface SeedField extends SeedAttribute {
  readonly root?: SeedAttribute;
  readonly values: readonly SeedAttribute[];
}

/** An attribute to write; its name defaults to its slug. */
type SeedAttribute = Partial<Attribute> & Pick<Attribute, "slug">;

/** Links the meander of a Code to attribute values. */
export async function linkMeander(
  database: DatabaseTestingModule,
  ids: ReadonlyMap<string, string>,
  { code, slugs }: { code: string; slugs: readonly string[] },
): Promise<void> {
  const { id } = await database.repository(Meander).findOneByOrFail({ code });

  for (const slug of slugs) {
    await database.dataSource.query(
      `INSERT INTO meander_attributes (meander_id, attribute_id) VALUES ($1, $2)`,
      [id, ids.get(slug)],
    );
  }
}

/** The root of every field that names none. */
const SEED_ROOT: SeedAttribute = { slug: "seed-root" };

/** Writes roots, fields, then their values, and returns every id by slug. */
export async function saveAttributes(
  database: DatabaseTestingModule,
  fields: readonly SeedField[],
): Promise<Map<string, string>> {
  const attributes = database.repository(Attribute);
  const ids = new Map<string, string>();

  for (const { root = SEED_ROOT, values, ...field } of fields) {
    const isNumber = values.some(({ value }) => value !== undefined);
    const { id } = await attributes.save({
      name: field.slug,
      parentId: await rootId(database, root),
      rank: 0,
      valueType: isNumber ? "number" : "category",
      ...field,
    });
    ids.set(field.slug, id);
    const saved = await attributes.save(
      values.map((value) => ({
        isGroupable: false,
        name: value.slug,
        parentId: id,
        rank: 0,
        ...value,
      })),
    );
    for (const value of saved) ids.set(value.slug, value.id);
  }

  return ids;
}

// 🔏 Private Functions

/** A root's id, writing the root, offered by no strip, the first time. */
async function rootId(
  database: DatabaseTestingModule,
  root: SeedAttribute,
): Promise<string> {
  const attributes = database.repository(Attribute);
  const stored = await attributes.findOneBy({ slug: root.slug });
  if (stored) return stored.id;

  const { id } = await attributes.save({
    isFilterable: false,
    isSelectable: false,
    name: root.slug,
    rank: 0,
    ...root,
  });

  return id;
}
