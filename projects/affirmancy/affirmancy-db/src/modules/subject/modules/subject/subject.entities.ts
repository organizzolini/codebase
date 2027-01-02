import { Unique } from "typeorm";

import { Emotable, Nameable, Sluggable, Sortable } from "@codebase/persistence";

import { SymbolicEntity } from "../symbolic/symbolic.entities";

// 🧬 Entities

/**
 * The base of every subject kind, each its own table. Slug, name, rank and
 * emoji are unique per table; rank and emoji are checked at commit. A test
 * catches an emoji repeated across tables. The slug is kebab case and the
 * emoji only emoji characters, each checked.
 */
@Unique(["rank"], { deferrable: "INITIALLY DEFERRED" })
@Unique(["emoji"], { deferrable: "INITIALLY DEFERRED" })
export abstract class Subject extends Sluggable(
  Sortable(Nameable(Emotable(SymbolicEntity, { required: true }))),
  { unique: false },
) {}
