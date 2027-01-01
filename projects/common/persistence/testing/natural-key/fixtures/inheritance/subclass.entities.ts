import { Entity, Unique } from "typeorm";

import { NaturalKeyAbstractBase } from "./abstract-base.entities";

// 🧬 Entities

/** A table whose natural key covers a column its abstract base declares. */
@Entity({ name: "subclass_rows" })
@Unique("subclass_rows_natural_key", ["code"])
export class NaturalKeySubclass extends NaturalKeyAbstractBase {}
