import { Entity } from "typeorm";

import { LookupBase } from "../../../../../subject/modules/lookup-base/lookup-base.entities";

// 🧬 Entities

/** Whether an aspect is major or minor. */
@Entity({
  comment: "A class of astrology aspect",
  name: "aspect_classes",
})
export class AspectClass extends LookupBase {}
