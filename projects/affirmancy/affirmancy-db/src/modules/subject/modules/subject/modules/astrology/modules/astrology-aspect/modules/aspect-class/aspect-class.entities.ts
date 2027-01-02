import { Entity, Unique } from "typeorm";

import { LookupBase } from "../../../../../../../lookup-base/lookup-base.entities";

// 🧬 Entities

/** Whether an aspect is major or minor. */
@Entity({
  comment: "A class of astrology aspect",
  name: "aspect_classes",
})
@Unique("aspect_classes_natural_key", ["slug"])
export class AspectClass extends LookupBase {}
