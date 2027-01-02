import { Entity, Unique } from "typeorm";

import { LookupBase } from "../../../../../lookup-base/lookup-base.entities";

// 🧬 Entities

/** One of the three angelic choir spheres (triads) of Pseudo-Dionysius. */
@Entity({ comment: "An angelic choir sphere", name: "angelic_choir_spheres" })
@Unique("angelic_choir_spheres_natural_key", ["slug"])
export class AngelicChoirSphere extends LookupBase {}
