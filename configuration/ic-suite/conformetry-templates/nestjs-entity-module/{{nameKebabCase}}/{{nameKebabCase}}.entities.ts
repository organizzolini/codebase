{{#project}}
import { Entity } from "typeorm";

{{/project}}
// 🧬 Entities
{{#project}}

/**
 * TODO: Document the {{namePascalCase}} entity.
 */
@Entity()
export class {{namePascalCase}} {}
{{/project}}
