import { Entity } from "typeorm";

import { LookupBase } from "../../../subject/modules/lookup-base/lookup-base.entities";

// 🧬 Entities

/** A time of day that an element holds. */
@Entity({ comment: "A time of day", name: "time_of_day" })
export class TimeOfDay extends LookupBase {}
