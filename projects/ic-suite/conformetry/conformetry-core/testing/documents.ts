import type { PreparedValidationDocument } from "../src/modules/template-discovery/template-discovery.types";

/** The two texts a validator compares. */
interface DocumentTexts {
  readonly instance: string;
  readonly renderedTemplate: string;
}

/** A document named `filename`, prepared for a validator to compare. */
export function preparedDocument(
  filename: string,
  { instance, renderedTemplate }: DocumentTexts,
): PreparedValidationDocument {
  return {
    filename,
    instance,
    instanceFilePath: `/project/${filename}`,
    renderedTemplate,
    templateFilePath: `/templates/${filename}`,
  };
}
