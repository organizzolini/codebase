import { ChildEntity } from "typeorm";

import { NaturalKeySingleTableParent } from "./single-table-parent.entities";

// 🧬 Entities

/** A single-table-inheritance child: it lives in its parent's table and declares no key of its own. */
@ChildEntity("child")
export class NaturalKeySingleTableChild extends NaturalKeySingleTableParent {}
