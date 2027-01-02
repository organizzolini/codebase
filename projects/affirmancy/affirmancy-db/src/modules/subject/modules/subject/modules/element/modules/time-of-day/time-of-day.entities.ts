import { Entity, Unique } from "typeorm";

import { LookupBase } from "../../../../../lookup-base/lookup-base.entities";

// 🧬 Entities

/** A time of day that an element holds. */
@Entity({ comment: "A time of day", name: "time_of_days" })
@Unique("time_of_days_natural_key", ["slug"])
export class TimeOfDay extends LookupBase {}
