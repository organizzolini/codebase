import { Entity } from "typeorm";

import { LookupBase } from "../../../subject/modules/lookup-base/lookup-base.entity";

/** One of the three spheres (triads) of angelic choirs in Pseudo-Dionysius. */
@Entity({ comment: "A sphere of angelic choirs", name: "choir_spheres" })
export class ChoirSphere extends LookupBase {}
