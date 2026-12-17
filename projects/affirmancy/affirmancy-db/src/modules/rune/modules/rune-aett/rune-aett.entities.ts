import { Entity } from "typeorm";

import { LookupBase } from "../../../subject/modules/lookup-base/lookup-base.entities";

// 🧬 Entities

/** One of the three aettir (groups of eight) of the Elder Futhark. */
@Entity({ comment: "An aett of the Elder Futhark", name: "rune_aetts" })
export class RuneAett extends LookupBase {}
