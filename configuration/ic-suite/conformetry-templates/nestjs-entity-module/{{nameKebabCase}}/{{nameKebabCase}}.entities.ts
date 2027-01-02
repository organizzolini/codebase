{{#project}}
{{^abstract}}
import { Entity } from "typeorm";

{{/abstract}}
{{/project}}
// 🧬 Entities
{{#project}}

/**
 * TODO: Document the {{namePascalCase}} entity.
 */
{{^abstract}}
@Entity()
{{/abstract}}
export {{#abstract}}abstract {{/abstract}}class {{namePascalCase}} {}
{{/project}}
