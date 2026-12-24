import type { DataSource } from "typeorm";

/** What a draw writes, as lines sorted by the database, leaving out ids and times. */
export async function snapshot(dataSource: DataSource): Promise<{
  attributes: unknown;
  links: unknown;
  meanders: unknown;
}> {
  const attributes: unknown = await dataSource.query(
    "SELECT slug, value FROM meanderaw.attributes ORDER BY slug",
  );
  const links: unknown = await dataSource.query(
    `SELECT count(*), sum(hashtext(meander.code || ':' || attribute.slug)::bigint)
     FROM meanderaw.meander_attributes AS link
     INNER JOIN meanderaw.meanders AS meander ON meander.id = link.meander_id
     INNER JOIN meanderaw.attributes AS attribute ON attribute.id = link.attribute_id`,
  );
  const meanders: unknown = await dataSource.query(
    `SELECT code, "rows", "columns", repeats, lattice, is_hardcoded, symmetrical_codes
     FROM meanderaw.meanders ORDER BY "rows", "columns", code`,
  );

  return { attributes, links, meanders };
}
