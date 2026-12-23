import { Injectable } from "@nestjs/common";

import { SnapshotsService } from "./modules/snapshots/snapshots.service";

import type {
  ChangeSet,
  CompareArguments,
} from "./modules/snapshots/snapshots.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * What a branch changed.
 */
@Injectable()
/* v8 ignore stop */
export class ChangesService {
  // 🏗 Dependency Injection

  constructor(private readonly snapshots: SnapshotsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Hands `use` both sides of the branch, removed once it settles. */
  async compare<Result>(
    args: CompareArguments,
    use: (changes: ChangeSet) => Promise<Result>,
  ): Promise<Result> {
    return this.snapshots.compare(args, use);
  }
}
