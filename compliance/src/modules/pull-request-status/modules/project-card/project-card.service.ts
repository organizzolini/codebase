import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

import {
  ORGANIZATION_PROJECT_NUMBER,
  ORGANIZATION_PROJECT_OWNER,
} from "../../../organization-project/organization-project.constants";
import { PullRequestGithubService } from "../../../pull-request/modules/pull-request-github/pull-request-github.service";
import { PROJECT_TOKEN_VARIABLE } from "../../pull-request-status.constants";

import {
  ADD_CARD_MUTATION,
  addedCardSchema,
  PROJECT_STATUS_QUERY,
  projectStatusSchema,
  SET_CARD_STATUS_MUTATION,
} from "./project-card.constants";

import type { WriteOutcome } from "../../../pull-request/pull-request.types";
import type { PullRequestStatus } from "../../pull-request-status.types";

/**
 * Sets the Status of a pull request's own card on the organization project.
 *
 * A pull request has no status outside the project, and a workflow's own
 * token cannot reach organization projects, so this needs a separate one.
 */
@Injectable()
export class ProjectCardService {
  // 🏗 Dependency Injection

  constructor(
    private readonly executionService: ExecutionService,
    private readonly pullRequestGithubService: PullRequestGithubService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Finds the card and the option by name, then sets one to the other. */
  private move(nodeId: string, status: PullRequestStatus, token: string): void {
    const { field, id: project } = projectStatusSchema.parse(
      this.request(token, PROJECT_STATUS_QUERY, [
        "--raw-field",
        `owner=${ORGANIZATION_PROJECT_OWNER}`,
        "--field",
        `number=${ORGANIZATION_PROJECT_NUMBER}`,
      ]),
    ).data.organization.projectV2;
    const option = field.options.find(
      ({ name }) => name.toLowerCase() === status.toLowerCase(),
    );

    if (option === undefined) {
      throw new Error(`the project's Status has no "${status}" option`);
    }

    const { item } = addedCardSchema.parse(
      this.request(token, ADD_CARD_MUTATION, [
        "--raw-field",
        `project=${project}`,
        "--raw-field",
        `content=${nodeId}`,
      ]),
    ).data.addProjectV2ItemById;

    this.request(token, SET_CARD_STATUS_MUTATION, [
      "--raw-field",
      `project=${project}`,
      "--raw-field",
      `item=${item.id}`,
      "--raw-field",
      `field=${field.id}`,
      "--raw-field",
      `option=${option.id}`,
    ]);
  }

  /** Sends one GraphQL document, since projects have no other full API. */
  private request(
    token: string,
    query: string,
    variables: readonly string[],
  ): unknown {
    const result = this.pullRequestGithubService.run(
      ["api", "graphql", "--raw-field", `query=${query}`, ...variables],
      token,
    );

    if (!result.succeeded) {
      throw new Error(this.pullRequestGithubService.describeFailure(result));
    }

    return JSON.parse(result.standardOutput);
  }

  // 🌎 Public Methods

  /** Sets the card's status, or says it was skipped when there is no token. */
  public set(
    nodeId: string,
    status: PullRequestStatus,
    token: string | undefined,
  ): WriteOutcome {
    if (token === undefined || token === "") {
      return {
        failures: [],
        lines: [
          `⏭️ Project card skipped: ${PROJECT_TOKEN_VARIABLE} is not set`,
        ],
      };
    }

    try {
      this.move(nodeId, status, token);

      return {
        failures: [],
        lines: [`✅ Moved the project card to ${status}`],
      };
    } catch (error) {
      return {
        failures: [
          `❌ Unable to move the project card: ${this.executionService.describeError(error)}`,
        ],
        lines: [],
      };
    }
  }
}
