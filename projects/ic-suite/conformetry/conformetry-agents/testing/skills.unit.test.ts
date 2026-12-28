import path from "node:path";

import { describeShippedSkills } from "@codebase/testing";

describeShippedSkills(path.resolve(import.meta.dirname, "../skills"));
