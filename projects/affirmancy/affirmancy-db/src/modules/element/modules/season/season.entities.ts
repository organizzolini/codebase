import { Entity } from "typeorm";

import { LookupBase } from "../../../subject/modules/lookup-base/lookup-base.entities";

// 🧬 Entities

/** A season of the year, or a festival that marks one. */
@Entity({ comment: "A season or festival season", name: "seasons" })
export class Season extends LookupBase {}
