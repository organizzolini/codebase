import { ChildEntity } from "typeorm";

import { Inflection } from "./inflection.entities";

// 🧬 Entities

/**
 * Inflection marker for lexemes that do not vary by inflection.
 */
@ChildEntity("uninflected")
export class UninflectedInflection extends Inflection {}
