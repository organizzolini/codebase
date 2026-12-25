import { Attribute, Meander } from "@codebase/meanderaw-db";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** A field and the values it holds. */
export interface SeedField extends SeedAttribute {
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

/** Writes fields, then their values, and returns every id by slug. */
export async function saveAttributes(
  database: DatabaseTestingModule,
  fields: readonly SeedField[],
): Promise<Map<string, string>> {
  const attributes = database.repository(Attribute);
  const ids = new Map<string, string>();

  for (const { values, ...field } of fields) {
    const { id } = await attributes.save({
      name: field.slug,
      rank: 0,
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
