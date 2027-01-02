import { Entity, Unique } from "typeorm";

import { LookupBase } from "../../../../../lookup-base/lookup-base.entities";

// 🧬 Entities

/** A season of the year, or a festival that marks one. */
@Entity({ comment: "A season or festival season", name: "seasons" })
@Unique("seasons_natural_key", ["slug"])
export class Season extends LookupBase {}
