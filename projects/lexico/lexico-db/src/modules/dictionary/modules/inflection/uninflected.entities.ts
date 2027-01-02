import { ChildEntity } from "typeorm";

import { Inflection } from "./inflection.entities";

/**
 * Inflection marker for lexemes that do not vary by inflection.
 */
@ChildEntity("uninflected")
export class UninflectedInflection extends Inflection {}
