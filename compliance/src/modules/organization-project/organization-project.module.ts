import { Module } from "@nestjs/common";

import { GithubCliModule } from "../github-cli/github-cli.module";

import { OrganizationProjectCommand } from "./organization-project.command";

/** Owns synchronization of repository issues and pull requests with the project. */
@Module({
  controllers: [],
  exports: [OrganizationProjectCommand],
  imports: [GithubCliModule],
  providers: [OrganizationProjectCommand],
})
export class OrganizationProjectModule {}
