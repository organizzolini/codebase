import { Entity, Index } from "typeorm";

import { CatalogEntity } from "./catalog.entity";

/**
 * One row of the `groups` table: a set of dimensions, such as a day, a tag, or a day and a tag together.
 *
 * Reference data the migration seeds; `group_dimensions` lists the dimensions of each. A filter instantiates one group by pinning a value for each of its dimensions.
 */
@Entity()
@Index("groups_slug", ["slug"], { unique: true })
export class Group extends CatalogEntity {}
