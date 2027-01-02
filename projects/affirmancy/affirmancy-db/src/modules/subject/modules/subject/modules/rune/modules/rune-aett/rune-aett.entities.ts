import { Entity, Unique } from "typeorm";

import { LookupBase } from "../../../../../lookup-base/lookup-base.entities";

// 🧬 Entities

/** One of the three aettir (groups of eight) of the Elder Futhark. */
@Entity({ comment: "An aett of the Elder Futhark", name: "rune_aetts" })
@Unique("rune_aetts_natural_key", ["slug"])
export class RuneAett extends LookupBase {}
