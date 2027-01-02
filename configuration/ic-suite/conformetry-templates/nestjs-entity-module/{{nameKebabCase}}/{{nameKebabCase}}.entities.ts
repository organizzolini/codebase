{{^abstract}}
import { Entity } from "typeorm";

{{/abstract}}
// 🧬 Entities

/**
 * TODO: Document the {{className}} entity.
 */
{{^abstract}}
@Entity()
{{/abstract}}
export {{#abstract}}abstract {{/abstract}}class {{className}} {}
