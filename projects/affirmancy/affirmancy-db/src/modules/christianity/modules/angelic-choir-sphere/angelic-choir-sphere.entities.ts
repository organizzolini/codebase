import { Entity } from "typeorm";

import { LookupBase } from "../../../subject/modules/lookup-base/lookup-base.entities";

// 🧬 Entities

/** One of the three angelic choir spheres (triads) of Pseudo-Dionysius. */
@Entity({ comment: "An angelic choir sphere", name: "angelic_choir_spheres" })
export class AngelicChoirSphere extends LookupBase {}
