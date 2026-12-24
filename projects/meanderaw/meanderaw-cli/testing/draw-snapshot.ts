import type { DataSource } from "typeorm";

/** What a draw writes, as lines sorted by the database, leaving out ids and times. */
export async function snapshot(dataSource: DataSource): Promise<{
  links: unknown;
  meanders: unknown;
  tags: unknown;
}> {
  const links: unknown = await dataSource.query(
    `SELECT count(*), sum(hashtext(meander_number || ':' || tag_id)::bigint)
     FROM meanderaw.meander_tags`,
  );
  const meanders: unknown = await dataSource.query(
    `SELECT number, code, "rows", "columns", repeats, lattice, is_hardcoded, symmetrical_codes
     FROM meanderaw.meanders ORDER BY number`,
  );
  const tags: unknown = await dataSource.query(
    "SELECT slug, value FROM meanderaw.tags ORDER BY slug",
  );

  return { links, meanders, tags };
}
