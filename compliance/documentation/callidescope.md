<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `compliance`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 403 |
| Files | 111 |
| Calls traced | 499 |
| Call stacks | 7 |
| Deepest stack | 8 |
| Stacks through recursion | 0 |
| Unfollowable calls | 26 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 8 |
| `maximumCallableBreadth` | 9 |

### Call stacks (depth)

**1. `AuditFilesCommand.run`** — depth 8 · decorated-method

```text
🚀 AuditFilesCommand.run(): Promise<void> [compliance/src/modules/audit-files/audit-files.command.ts:74]
   ↳ Runs repository governance checks and reports findings.
  └─> AuditFilesService.checkFiles(workspaceRoot?: string): AuditFilesVerdict [compliance/src/modules/audit-files/audit-files.service.ts:272]
     ↳ Runs the complete repository governance audit.
    └─> AuditFilesService.checkWorkflows(workspaceRoot?: string): WorkflowVerdict [compliance/src/modules/audit-files/audit-files.service.ts:284]
       ↳ Audits GitHub Actions workflow files for explicit permissions, timeouts, and naming.
      └─> AuditFilesService.auditWorkflowContent(file: string, content: string, violations: WorkflowViolation[]): void [compliance/src/modules/audit-files/audit-files.service.ts:57]
         ↳ Inspects workflow content lines for name, top-level permissions, and job timeouts.
        └─> AuditFilesService.collectWorkflowJobViolations(…): void [compliance/src/modules/audit-files/audit-files.service.ts:84]
           ↳ Scans workflow lines inside jobs section and verifies declarations.
          └─> AuditFilesService.extractJobBlocks(lines: string[]): WorkflowJobDeclaration[] [compliance/src/modules/audit-files/audit-files.service.ts:142]
             ↳ Extracts job declaration blocks from workflow lines.
            └─> AuditFilesService.sliceJobsSection(lines: string[]): string[] [compliance/src/modules/audit-files/audit-files.service.ts:221]
               ↳ Slices lines starting after the 'jobs:' section header.
              └─> AuditFilesService.findIndex(…)(line: string): boolean [compliance/src/modules/audit-files/audit-files.service.ts:222]
```

**2. `IssueCommand.run`** — depth ≥ 8 · decorated-method

```text
🚀 IssueCommand.run(…): Promise<void> [compliance/src/modules/issue/issue.command.ts:114]
   ↳ Runs every phase the plan calls for and exits 1 on any failure.
  └─> IssueCommand.prepare(plan: IssuePlan): IssueOutcome[] [compliance/src/modules/issue/issue.command.ts:73]
     ↳ Labels, assigns, and repairs the one issue, when writing is allowed.
    └─> IssueHierarchyService.repairOne(issueNumber: string): IssueOutcome [compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:375]
       ↳ Repairs the tree around one issue, from the state it is in now.
      └─> IssueHierarchyService.closeDescendants(root: IssueNode): IssueOutcome [compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:62]
         ↳ Closes every open descendant of a closed issue.
        └─> IssueHierarchyService.findOpenDescendants(root: IssueNode): OpenDescendants [compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:103]
           ↳ Every open issue beneath a closed one, nearest first. Below a child that is itself closed, that child is the cause.
          └─> IssueHierarchyService.read(endpoint: string, query: string, action: string): IssueNodesResult [compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:175]
             ↳ Reads issues, one JSON document per line.
            └─> GithubCliService.run(commandArguments: readonly string[]): GithubCliResult [compliance/src/modules/github-cli/github-cli.service.ts:81]
               ↳ Invokes `gh` with these arguments, capturing each stream on its own.
              └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
                 ↳ Runs a command to completion, returning its output and exit code.
```

**3. `PullRequestCommand.run`** — depth ≥ 8 · decorated-method

```text
🚀 PullRequestCommand.run(passedParameters: string[]): Promise<void> [compliance/src/modules/pull-request/pull-request.command.ts:96]
   ↳ Runs both phases and exits 0 only when every applicable check passed.
  └─> PullRequestValidationService.validate(context: PullRequestContext): CheckOutcome[] [compliance/src/modules/pull-request/modules/pull-request-validation/pull-request-validation.service.ts:224]
     ↳ Every check that applies to this pull request.
    └─> PullRequestValidationService.checkBody(context: PullRequestContext): CheckOutcome [compliance/src/modules/pull-request/modules/pull-request-validation/pull-request-validation.service.ts:55]
       ↳ The body, its sections, and the template comments left in it.
      └─> PullRequestBodyService.checkBody(…): BodyVerdict [compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:189]
         ↳ The five lists of failures, from one description and the template's prompts.
        └─> PullRequestBodyService.findEmptySections(body: string): string[] [compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:210]
           ↳ Every required heading whose section does not carry content.
          └─> PullRequestBodyService.filter(…)(heading: string): boolean [compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:213]
            └─> PullRequestBodyService.cleanSectionContent(content: string): string [compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:72]
               ↳ Cleans section text by removing HTML comments and empty markdown list markers.
              └─> PullRequestBodyService.filter(…)(line: string): boolean [compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:78]
```

<details>
<summary>4 more call stacks</summary>

**4. `PullRequestStatusCommand.run`** — depth 8 · decorated-method

```text
🚀 PullRequestStatusCommand.run(…): Promise<void> [compliance/src/modules/pull-request-status/pull-request-status.command.ts:153]
   ↳ Decides each status, sets it on the closed issues, and exits 1 on any failure.
  └─> PullRequestStatusCommand.map(…)(number: number): Promise<void> [compliance/src/modules/pull-request-status/pull-request-status.command.ts:174]
    └─> PullRequestStatusCommand.plan(number: number, sweeping: boolean): Promise<PullRequestStatusPlan> [compliance/src/modules/pull-request-status/pull-request-status.command.ts:59]
       ↳ Decides one pull request's status, and which of its issues to give it.
      └─> PullRequestMergeabilityService.evaluate(…): Promise<PullRequestResult<PullRequestMergeability>> [compliance/src/modules/pull-request-status/modules/pull-request-mergeability/pull-request-mergeability.service.ts:157]
         ↳ The status one pull request has earned, looking again while it settles.
        └─> PullRequestMergeabilityService.judge(snapshot: PullRequestSnapshot, conflictsOnly: boolean): MergeabilityVerdict [compliance/src/modules/pull-request-status/modules/pull-request-mergeability/pull-request-mergeability.service.ts:55]
           ↳ Judges one snapshot, reading the checks only when they decide it.
          └─> PullRequestMergeabilityService.judgeChecks(sha: string): ChecksVerdict [compliance/src/modules/pull-request-status/modules/pull-request-mergeability/pull-request-mergeability.service.ts:108]
             ↳ What the newest run of every other check says.
            └─> PullRequestMergeabilityService.unwrap(result: GithubCliResult): string [compliance/src/modules/pull-request-status/modules/pull-request-mergeability/pull-request-mergeability.service.ts:143]
               ↳ What `gh` printed, or throws why it failed.
              └─> GithubCliService.describeFailure(result: GithubCliResult): string [compliance/src/modules/github-cli/github-cli.service.ts:36]
                 ↳ Whatever `gh` said about why it could not do the thing. Both streams, since `gh` varies which one carries the reason.
```

**5. `PullRequestTemplateCommand.run`** — depth 6 · decorated-method

```text
🚀 PullRequestTemplateCommand.run(passedParameters: string[], _options?: Record<string, unknown>): Promise<void> [compliance/src/modules/pull-request-template/pull-request-template.command.ts:234]
   ↳ Runs the pull-request-template sync command in check or write mode.
  └─> PullRequestTemplateCommand.synchronize(mode: PullRequestTemplateMode): Promise<boolean> [compliance/src/modules/pull-request-template/pull-request-template.command.ts:169]
     ↳ Synchronizes the PR template and reports success without exiting.
    └─> PullRequestTemplateCommand.handleWriteMode(templateContent: string, targetFiles: string[]): void [compliance/src/modules/pull-request-template/pull-request-template.command.ts:114]
       ↳ Writes the current PR template into any target files that are out of sync.
      └─> PullRequestTemplateCommand.filter(…)(targetFile: string): boolean [compliance/src/modules/pull-request-template/pull-request-template.command.ts:119]
        └─> PullRequestTemplateCommand.checkTargetSync(templateContent: string, targetFile: string): boolean [compliance/src/modules/pull-request-template/pull-request-template.command.ts:42]
           ↳ Checks whether the target file's marker block matches the current PR template.
          └─> PullRequestTemplateCommand.extractMarkerContent(content: string, markerName: string): string | undefined [compliance/src/modules/pull-request-template/pull-request-template.command.ts:77]
             ↳ Extracts the content between start and end marker comments from a file.
```

**6. `OrganizationProjectCommand.run`** — depth 5 · decorated-method

```text
🚀 OrganizationProjectCommand.run(passedParameters: string[]): Promise<void> [compliance/src/modules/organization-project/organization-project.command.ts:163]
   ↳ Adds missing repository issues and pull requests, leaving existing items untouched.
  └─> OrganizationProjectCommand.readRepositoryResourceUrls(resource: "issue" | "pr"): readonly string[] [compliance/src/modules/organization-project/organization-project.command.ts:131]
     ↳ Lists repository issue or pull request URLs.
    └─> OrganizationProjectCommand.readJson(…): T [compliance/src/modules/organization-project/organization-project.command.ts:101]
       ↳ Validates JSON returned by a GitHub CLI read command.
      └─> GithubCliService.run(commandArguments: readonly string[]): GithubCliResult [compliance/src/modules/github-cli/github-cli.service.ts:81]
         ↳ Invokes `gh` with these arguments, capturing each stream on its own.
        └─> ExecutionService.execute(command: Command, options?: ExecutionOptions): ExecutionResult [projects/common/processes/src/modules/execution/execution.service.ts:201]
           ↳ Runs a command to completion, returning its output and exit code.
```

**7. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [compliance/src/compliance.main.ts:9]
   ↳ Starts the compliance command-line interface.
  └─> createCommandFactoryOptions(options?: CommandLoggingOptions): CommandFactoryOptions [projects/common/observability/src/modules/logger/logger.utilities.ts:15]
     ↳ Builds the options a command line's main file gives `CommandFactory.run`.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `IssueAuditService.auditOne` | 9 | `GithubCliService.isAvailable`, `IssueAuditService.fail`, `GithubCliService.run`, `GithubCliService.describeFailure`, `IssueMetadataService.resolveFromDocument`, `IssueGithubService.readFieldNames`, `IssueMetadataService.checkMetadata`, `IssueMetadataService.parseFormAnswers`, `IssueAuditService.report` | `compliance/src/modules/issue/modules/issue-audit/issue-audit.service.ts:92` |
| `IssueHierarchyService.move` | 9 | `IssueHierarchyService.readOne`, `IssueHierarchyService.fail`, `IssueHierarchyService.findOpenDescendants`, `IssueHierarchyService.filter(…)`, `IssueHierarchyService.map(…)`, `IssueHierarchyService.merge`, `IssueHierarchyService.map(…)`, `IssueHierarchyService.map(…)`, `IssueHierarchyService.startAncestors` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:315` |
| `PullRequestCommand.run` | 9 | `PullRequestCommand.begin`, `PullRequestAncestorIssuesService.link`, `PullRequestLabelVocabularyService.reconcile`, `PullRequestCommand.load`, `PullRequestReportService.compose`, `PullRequestValidationService.validate`, `PullRequestCommand.flatMap(…)`, `PullRequestCommand.flatMap(…)`, `StepSummaryService.publish` | `compliance/src/modules/pull-request/pull-request.command.ts:96` |

<details>
<summary>180 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `IssueCommand.run` | 8 | `IssuePlanService.resolve`, `IssueCommand.prepare`, `IssueCommand.auditOne`, `IssueHierarchyService.repairAll`, `IssueAssigningService.assignAll`, `IssueAuditService.auditAll`, `IssueReportService.compose`, `StepSummaryService.publish` | `compliance/src/modules/issue/issue.command.ts:114` |
| `PullRequestMergeabilityService.judgeChecks` | 7 | `PullRequestMergeabilityService.unwrap`, `GithubCliService.run`, `PullRequestMergeabilityService.toSorted(…)`, `PullRequestMergeabilityService.filter(…)`, `PullRequestMergeabilityService.flatMap(…)`, `PullRequestMergeabilityService.map(…)`, `PullRequestMergeabilityService.some(…)` | `compliance/src/modules/pull-request-status/modules/pull-request-mergeability/pull-request-mergeability.service.ts:108` |
| `IssueMetadataService.checkMetadata` | 6 | `IssueMetadataService.groupLabels`, `IssueMetadataService.checkTypeLabel`, `IssueMetadataService.checkScopeLabels`, `IssueMetadataService.checkSourceLabel`, `IssueMetadataTypeService.check`, `IssueFieldsService.checkPriority` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:372` |
| `IssueHierarchyService.findRepairs` | 6 | `IssueHierarchyService.map(…)`, `IssueHierarchyService.filter(…)`, `IssueHierarchyService.filter(…)`, `IssueHierarchyService.map(…)`, `IssueHierarchyService.map(…)`, `IssueHierarchyService.filter(…)` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:144` |
| `PullRequestLabelsService.planReconciliation` | 6 | `PullRequestLabelsService.map(…)`, `PullRequestLabelsService.map(…)`, `PullRequestLabelsService.filter(…)`, `PullRequestLabelsService.map(…)`, `PullRequestLabelsService.filter(…)`, `PullRequestLabelsService.filter(…)` | `compliance/src/modules/pull-request/modules/pull-request-labels/pull-request-labels.service.ts:60` |
| `PullRequestAncestorIssuesService.link` | 6 | `PullRequestBodyLinksService.extractClosingIssueNumbers`, `PullRequestAncestorIssuesService.unchanged`, `PullRequestAncestorIssuesService.collectAncestors`, `PullRequestDescendantIssuesService.collect`, `PullRequestAncestorIssuesService.writeReferences`, `PullRequestAncestorIssuesService.filter(…)` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-ancestor-issues.service.ts:242` |
| `PullRequestLinkedIssuesService.checkIssue` | 6 | `IssueMetadataService.resolveFromDocument`, `IssueMetadataService.checkMetadata`, `IssueMetadataService.parseFormAnswers`, `PullRequestLinkedIssuesService.nameIssue`, `PullRequestLinkedIssuesService.checkField`, `PullRequestLinkedIssuesService.findRoot` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-linked-issues.service.ts:70` |
| `PullRequestValidationService.checkSignificance` | 6 | `PullRequestReleaseSignificanceService.parseConventionalSubject`, `GithubCliService.readList`, `GithubCliService.describeFailure`, `PullRequestReleaseSignificanceService.resolveFromCommits`, `PullRequestReleaseSignificanceService.checkSignificance`, `PullRequestReleaseSignificanceService.readReleaseRules` | `compliance/src/modules/pull-request/modules/pull-request-validation/pull-request-validation.service.ts:116` |
| `PullRequestValidationService.validate` | 6 | `PullRequestValidationService.checkTitle`, `PullRequestValidationService.checkBody`, `PullRequestValidationService.checkMetadata`, `PullRequestValidationService.checkSignificance`, `PullRequestLinkedIssuesService.check`, `PullRequestAncestorIssuesService.verify` | `compliance/src/modules/pull-request/modules/pull-request-validation/pull-request-validation.service.ts:224` |
| `IssueGithubService.listOpenIssueFieldNames` | 5 | `GithubCliService.run`, `GithubCliService.describeFailure`, `IssueGithubService.map(…)`, `IssueGithubService.map(…)`, `IssueGithubService.describeError` | `compliance/src/modules/issue/modules/issue-github/issue-github.service.ts:54` |
| `IssueGithubService.listOpenIssues` | 5 | `GithubCliService.run`, `GithubCliService.describeFailure`, `IssueGithubService.describeError`, `IssueGithubService.listOpenIssueFieldNames`, `IssueGithubService.map(…)` | `compliance/src/modules/issue/modules/issue-github/issue-github.service.ts:106` |
| `IssueGithubService.listUnassignedOpenIssueNumbers` | 5 | `GithubCliService.run`, `GithubCliService.describeFailure`, `IssueGithubService.map(…)`, `IssueGithubService.map(…)`, `IssueGithubService.filter(…)` | `compliance/src/modules/issue/modules/issue-github/issue-github.service.ts:150` |
| `IssueMetadataService.checkBulkIssues` | 5 | `IssueMetadataService.parseFormAnswers`, `IssueMetadataService.checkMetadata`, `IssueMetadataTypeService.readFromSummary`, `IssueMetadataService.map(…)`, `IssueMetadataService.checkHierarchy` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:285` |
| `IssueAuditService.auditAll` | 5 | `GithubCliService.isAvailable`, `IssueAuditService.fail`, `IssueGithubService.listOpenIssues`, `IssueMetadataService.checkBulkIssues`, `IssueAuditService.map(…)` | `compliance/src/modules/issue/modules/issue-audit/issue-audit.service.ts:57` |
| `IssueHierarchyService.closeDescendants` | 5 | `IssueHierarchyService.findOpenDescendants`, `IssueHierarchyService.map(…)`, `IssueHierarchyService.close`, `IssueHierarchyService.explain`, `IssueHierarchyService.merge` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:62` |
| `IssueHierarchyService.startAncestors` | 5 | `IssueHierarchyService.parentNumber`, `IssueHierarchyService.readOne`, `IssueHierarchyService.merge`, `IssueHierarchyService.fail`, `IssueHierarchyService.write` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:248` |
| `IssueHierarchyService.repairAll` | 5 | `IssueHierarchyService.read`, `IssueHierarchyService.fail`, `IssueHierarchyService.findRepairs`, `IssueHierarchyService.repairOne`, `IssueHierarchyService.merge` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:347` |
| `OrganizationProjectCommand.run` | 5 | `OrganizationProjectCommand.fail`, `OrganizationProjectCommand.readRepositoryResourceUrls`, `OrganizationProjectCommand.readExistingProjectResourceUrls`, `OrganizationProjectCommand.filter(…)`, `OrganizationProjectCommand.addProjectItem` | `compliance/src/modules/organization-project/organization-project.command.ts:163` |
| `PullRequestBodyLinksService.addRelatedIssueReferences` | 5 | `PullRequestBodyLinksService.findIndex(…)`, `PullRequestBodyLinksService.readExistingIssueNumbers`, `PullRequestBodyLinksService.filter(…)`, `PullRequestBodyLinksService.insertReferences`, `PullRequestBodyLinksService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body-links.service.ts:61` |
| `PullRequestBodyService.checkBody` | 5 | `PullRequestBodyService.findEmptySections`, `PullRequestBodyService.findMalformedSections`, `PullRequestBodyService.findMissingHeadings`, `PullRequestBodyService.findOversizedSections`, `PullRequestBodyService.findUnfilledComments` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:189` |
| `PullRequestLabelVocabularyService.plan` | 5 | `GithubCliService.readList`, `GithubCliService.describeFailure`, `PullRequestLabelsService.planReconciliation`, `PullRequestLabelsService.parseRepositoryLabels`, `PullRequestLabelsService.readExpectedLabels` | `compliance/src/modules/pull-request/modules/pull-request-labels/pull-request-label-vocabulary.service.ts:72` |
| `PullRequestAncestorIssuesService.writeReferences` | 5 | `PullRequestBodyLinksService.addRelatedIssueReferences`, `PullRequestAncestorIssuesService.unchanged`, `GithubCliService.run`, `GithubCliService.describeFailure`, `PullRequestAncestorIssuesService.format` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-ancestor-issues.service.ts:166` |
| `PullRequestAncestorIssuesService.verify` | 5 | `PullRequestBodyLinksService.extractClosingIssueNumbers`, `PullRequestAncestorIssuesService.collectAncestors`, `PullRequestAncestorIssuesService.map(…)`, `PullRequestAncestorIssuesService.filter(…)`, `PullRequestAncestorIssuesService.format` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-ancestor-issues.service.ts:276` |
| `PullRequestReleaseSignificanceService.checkSignificance` | 5 | `PullRequestReleaseSignificanceService.significanceRank`, `PullRequestReleaseSignificanceService.findMostSignificantCommit`, `PullRequestReleaseSignificanceService.findCommitScopes`, `PullRequestReleaseSignificanceService.describeSignificanceFailure`, `PullRequestReleaseSignificanceService.describeScopeFailure` | `compliance/src/modules/pull-request/modules/pull-request-release-significance/pull-request-release-significance.service.ts:165` |
| `PullRequestLabelsAssigneesService.checkMetadata` | 5 | `PullRequestLabelsAssigneesService.groupLabels`, `PullRequestLabelsAssigneesService.checkTypeLabel`, `PullRequestLabelsAssigneesService.checkScopeLabels`, `PullRequestLabelsAssigneesService.record`, `PullRequestLabelsAssigneesService.checkSourceLabel` | `compliance/src/modules/pull-request/modules/pull-request-validation/modules/pull-request-labels-assignees/pull-request-labels-assignees.service.ts:149` |
| `PullRequestStatusCommand.run` | 5 | `PullRequestStatusCommand.resolveSweep`, `PullRequestStatusCommand.resolveOne`, `StepSummaryService.publish`, `PullRequestStatusCommand.map(…)`, `PullRequestReportService.compose` | `compliance/src/modules/pull-request-status/pull-request-status.command.ts:153` |
| `IssueAssigningService.assignAll` | 4 | `IssueGithubService.listUnassignedOpenIssueNumbers`, `IssueAssigningService.map(…)`, `IssueAssigningService.flatMap(…)`, `IssueAssigningService.flatMap(…)` | `compliance/src/modules/issue/modules/issue-assigning/issue-assigning.service.ts:43` |
| `IssueMetadataService.resolveFromDocument` | 4 | `IssueMetadataService.describeError`, `IssueMetadataService.isRecord`, `IssueMetadataTypeService.readFromDocument`, `IssueMetadataService.readLabelNames` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:446` |
| `IssuePlanService.resolve` | 4 | `IssuePlanService.filter(…)`, `IssuePlanService.filter(…)`, `IssuePlanService.readLabelNames`, `IssuePlanService.hasNoAssignee` | `compliance/src/modules/issue/modules/issue-audit/issue-plan.service.ts:67` |
| `IssueHierarchyService.findOpenDescendants` | 4 | `IssueHierarchyService.read`, `IssueHierarchyService.map(…)`, `IssueHierarchyService.filter(…)`, `IssueHierarchyService.filter(…)` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:103` |
| `IssueHierarchyService.write` | 4 | `GithubCliService.run`, `IssueHierarchyService.flatMap(…)`, `IssueHierarchyService.fail`, `GithubCliService.describeFailure` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:287` |
| `IssueHierarchyService.repairOne` | 4 | `IssueHierarchyService.readOne`, `IssueHierarchyService.fail`, `IssueHierarchyService.closeDescendants`, `IssueHierarchyService.startAncestors` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:375` |
| `IssueLabelingService.label` | 4 | `IssueLabelsService.missingLabels`, `IssueLabelsService.parseFormAnswers`, `GithubCliService.isAvailable`, `IssueLabelingService.map(…)` | `compliance/src/modules/issue/modules/issue-labels/issue-labeling.service.ts:29` |
| `PullRequestLabelVocabularyService.reconcile` | 4 | `PullRequestLabelVocabularyService.plan`, `PullRequestLabelVocabularyService.map(…)`, `PullRequestLabelVocabularyService.apply`, `PullRequestLabelVocabularyService.describePlan` | `compliance/src/modules/pull-request/modules/pull-request-labels/pull-request-label-vocabulary.service.ts:96` |
| `PullRequestLinkedIssuesService.readIssue` | 4 | `PullRequestLinkedIssuesService.read(…)`, `PullRequestLinkedIssuesService.read`, `PullRequestLinkedIssuesService.read(…)`, `IssueMetadataService.extractParentIssueNumber` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-linked-issues.service.ts:193` |
| `PullRequestLinkedIssuesService.check` | 4 | `PullRequestBodyLinksService.extractClosingIssueNumbers`, `PullRequestLinkedIssuesService.readHierarchy`, `PullRequestLinkedIssuesService.map(…)`, `PullRequestLinkedIssuesService.checkIssue` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-linked-issues.service.ts:245` |
| `PullRequestReportService.compose` | 4 | `PullRequestReportService.map(…)`, `PullRequestReportService.map(…)`, `PullRequestReportService.reduce(…)`, `PullRequestReportService.flatMap(…)` | `compliance/src/modules/pull-request/pull-request-report.service.ts:42` |
| `PullRequestCommand.begin` | 4 | `PullRequestContextService.resolveInvocation`, `PullRequestCommand.abort`, `PullRequestCommand.load`, `PullRequestContextService.writeStepOutputs` | `compliance/src/modules/pull-request/pull-request.command.ts:60` |
| `PullRequestMergeabilityService.evaluate` | 4 | `PullRequestMergeabilityService.unwrap`, `GithubCliService.run`, `PullRequestMergeabilityService.judge`, `ExecutionService.describeError` | `compliance/src/modules/pull-request-status/modules/pull-request-mergeability/pull-request-mergeability.service.ts:157` |
| `PullRequestTemplateCommand.synchronize` | 4 | `PullRequestTemplateCommand.map(…)`, `PullRequestTemplateCommand.loadTemplate`, `PullRequestTemplateCommand.handleCheckMode`, `PullRequestTemplateCommand.handleWriteMode` | `compliance/src/modules/pull-request-template/pull-request-template.command.ts:169` |
| `AuditFilesService.auditWorkflowContent` | 3 | `AuditFilesService.some(…)`, `AuditFilesService.some(…)`, `AuditFilesService.collectWorkflowJobViolations` | `compliance/src/modules/audit-files/audit-files.service.ts:57` |
| `AuditFilesCommand.run` | 3 | `AuditFilesService.checkFiles`, `AuditFilesCommand.reportCodeownersVerdict`, `AuditFilesCommand.reportWorkflowsVerdict` | `compliance/src/modules/audit-files/audit-files.command.ts:74` |
| `IssueReportService.compose` | 3 | `IssueReportService.filter(…)`, `IssueReportService.reduce(…)`, `IssueReportService.flatMap(…)` | `compliance/src/modules/issue/issue-report.service.ts:21` |
| `IssueGithubService.readFieldNames` | 3 | `GithubCliService.run`, `GithubCliService.describeFailure`, `IssueGithubService.describeError` | `compliance/src/modules/issue/modules/issue-github/issue-github.service.ts:193` |
| `IssueMetadataService.checkReleaseSignificanceViolation` | 3 | `IssueMetadataService.resolveIssueReleaseLevel`, `IssueMetadataService.map(…)`, `IssueMetadataService.map(…)` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:50` |
| `IssueMetadataService.checkTypeLabel` | 3 | `IssueMetadataService.checkTypeLabelPresence`, `IssueMetadataService.map(…)`, `IssueMetadataService.filter(…)` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:134` |
| `IssueMetadataService.checkHierarchy` | 3 | `IssueMetadataService.extractParentIssueNumber`, `IssueMetadataService.checkReleaseSignificanceViolation`, `IssueMetadataService.computeHierarchyDepth` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:331` |
| `IssueMetadataService.groupLabels` | 3 | `IssueMetadataService.filter(…)`, `IssueMetadataService.filter(…)`, `IssueMetadataService.filter(…)` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:420` |
| `IssueHierarchyService.read` | 3 | `GithubCliService.run`, `GithubCliService.describeFailure`, `IssueHierarchyService.map(…)` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:175` |
| `IssueCommand.prepare` | 3 | `IssueLabelingService.label`, `IssueAssigningService.assign`, `IssueHierarchyService.repairOne` | `compliance/src/modules/issue/issue.command.ts:73` |
| `OrganizationProjectCommand.addProjectItem` | 3 | `GithubCliService.run`, `OrganizationProjectCommand.fail`, `GithubCliService.describeFailure` | `compliance/src/modules/organization-project/organization-project.command.ts:44` |
| `OrganizationProjectCommand.readExistingProjectResourceUrls` | 3 | `OrganizationProjectCommand.readJson`, `OrganizationProjectCommand.fail`, `OrganizationProjectCommand.flatMap(…)` | `compliance/src/modules/organization-project/organization-project.command.ts:70` |
| `OrganizationProjectCommand.readJson` | 3 | `GithubCliService.run`, `OrganizationProjectCommand.fail`, `GithubCliService.describeFailure` | `compliance/src/modules/organization-project/organization-project.command.ts:101` |
| `OrganizationProjectCommand.readRepositoryResourceUrls` | 3 | `OrganizationProjectCommand.readJson`, `OrganizationProjectCommand.fail`, `OrganizationProjectCommand.map(…)` | `compliance/src/modules/organization-project/organization-project.command.ts:131` |
| `PullRequestBodyService.holdsShape` | 3 | `PullRequestBodyService.every(…)`, `PullRequestBodyService.filter(…)`, `PullRequestBodyService.bulletMarkersOf` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:96` |
| `PullRequestBodyService.findMalformedSections` | 3 | `PullRequestBodyService.splitSections`, `PullRequestBodyService.map(…)`, `PullRequestBodyService.filter(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:224` |
| `PullRequestBodyService.filter(…)` | 3 | `PullRequestBodyService.cleanSectionContent`, `PullRequestBodyService.holdsShape`, `PullRequestBodyService.parseBlocks` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:227` |
| `PullRequestContextService.fetch` | 3 | `GithubCliService.run`, `GithubCliService.describeFailure`, `PullRequestContextService.parseContext` | `compliance/src/modules/pull-request/modules/pull-request-context/pull-request-context.service.ts:86` |
| `PullRequestLinkedIssuesService.read` | 3 | `GithubCliService.run`, `GithubCliService.describeFailure`, `IssueMetadataService.describeError` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-linked-issues.service.ts:139` |
| `PullRequestTitleService.checkScopeCount` | 3 | `PullRequestTitleService.filter(…)`, `PullRequestTitleService.map(…)`, `tooManyScopesMessage` | `compliance/src/modules/pull-request/modules/pull-request-title/pull-request-title.service.ts:29` |
| `PullRequestTitleService.checkCommitlint` | 3 | `ExecutionService.execute`, `PullRequestTitleService.filter(…)`, `PullRequestTitleService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-title/pull-request-title.service.ts:41` |
| `PullRequestLabelsAssigneesService.groupLabels` | 3 | `PullRequestLabelsAssigneesService.filter(…)`, `PullRequestLabelsAssigneesService.filter(…)`, `PullRequestLabelsAssigneesService.filter(…)` | `compliance/src/modules/pull-request/modules/pull-request-validation/modules/pull-request-labels-assignees/pull-request-labels-assignees.service.ts:185` |
| `PullRequestValidationService.checkBody` | 3 | `PullRequestValidationService.describeBodyVerdict`, `PullRequestBodyService.checkBody`, `PullRequestBodyService.extractTemplateComments` | `compliance/src/modules/pull-request/modules/pull-request-validation/pull-request-validation.service.ts:55` |
| `PullRequestSweepService.isLeftBehind` | 3 | `PullRequestSweepService.read`, `PullRequestSweepService.every(…)`, `PullRequestSweepService.some(…)` | `compliance/src/modules/pull-request-status/modules/pull-request-sweep/pull-request-sweep.service.ts:48` |
| `PullRequestSweepService.read` | 3 | `GithubCliService.run`, `GithubCliService.describeFailure`, `PullRequestSweepService.map(…)` | `compliance/src/modules/pull-request-status/modules/pull-request-sweep/pull-request-sweep.service.ts:86` |
| `PullRequestSweepService.listCandidates` | 3 | `PullRequestSweepService.filter(…)`, `PullRequestSweepService.read`, `PullRequestSweepService.map(…)` | `compliance/src/modules/pull-request-status/modules/pull-request-sweep/pull-request-sweep.service.ts:128` |
| `PullRequestStatusCommand.plan` | 3 | `PullRequestMergeabilityService.evaluate`, `PullRequestBodyLinksService.extractClosingIssueNumbers`, `PullRequestSweepService.findLeftBehind` | `compliance/src/modules/pull-request-status/pull-request-status.command.ts:59` |
| `AuditFilesService.collectWorkflowJobViolations` | 2 | `AuditFilesService.extractJobBlocks`, `AuditFilesService.evaluateJob` | `compliance/src/modules/audit-files/audit-files.service.ts:84` |
| `AuditFilesService.extractJobBlocks` | 2 | `AuditFilesService.sliceJobsSection`, `AuditFilesService.applyJobLine` | `compliance/src/modules/audit-files/audit-files.service.ts:142` |
| `AuditFilesService.parseCodeownersRule` | 2 | `AuditFilesService.map(…)`, `AuditFilesService.filter(…)` | `compliance/src/modules/audit-files/audit-files.service.ts:193` |
| `AuditFilesService.checkCodeowners` | 2 | `AuditFilesService.find(…)`, `AuditFilesService.parseCodeownersLines` | `compliance/src/modules/audit-files/audit-files.service.ts:230` |
| `AuditFilesService.checkFiles` | 2 | `AuditFilesService.checkCodeowners`, `AuditFilesService.checkWorkflows` | `compliance/src/modules/audit-files/audit-files.service.ts:272` |
| `AuditFilesService.checkWorkflows` | 2 | `AuditFilesService.filter(…)`, `AuditFilesService.auditWorkflowContent` | `compliance/src/modules/audit-files/audit-files.service.ts:284` |
| `GithubCliService.readList` | 2 | `GithubCliService.run`, `GithubCliService.flatMap(…)` | `compliance/src/modules/github-cli/github-cli.service.ts:51` |
| `IssueAssigningService.assign` | 2 | `IssueGithubService.assignIssue`, `GithubCliService.describeFailure` | `compliance/src/modules/issue/modules/issue-assigning/issue-assigning.service.ts:25` |
| `IssueMetadataTypeService.check` | 2 | `IssueMetadataTypeService.checkSubIssue`, `IssueMetadataTypeService.checkRoot` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata-type.service.ts:79` |
| `IssueMetadataTypeService.readFromDocument` | 2 | `IssueMetadataTypeService.isRecord`, `IssueMetadataTypeService.hasBodyParent` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata-type.service.ts:98` |
| `IssueMetadataService.checkSourceLabel` | 2 | `IssueMetadataService.map(…)`, `IssueMetadataService.map(…)` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:103` |
| `IssueMetadataService.readLabelNames` | 2 | `IssueMetadataService.filter(…)`, `IssueMetadataService.map(…)` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:247` |
| `IssueMetadataService.resolveIssueReleaseLevel` | 2 | `IssueMetadataService.hasBreakingMarker`, `IssueMetadataService.resolveStandardReleaseLevel` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:474` |
| `IssueAuditService.report` | 2 | `IssueAuditService.map(…)`, `IssueAuditService.map(…)` | `compliance/src/modules/issue/modules/issue-audit/issue-audit.service.ts:31` |
| `IssueHierarchyService.merge` | 2 | `IssueHierarchyService.flatMap(…)`, `IssueHierarchyService.flatMap(…)` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:158` |
| `IssueLabelsService.missingLabels` | 2 | `IssueLabelsService.filter(…)`, `IssueLabelsService.labelsFromAnswers` | `compliance/src/modules/issue/modules/issue-labels/issue-labels.service.ts:70` |
| `IssueLabelingService.map(…)` | 2 | `IssueGithubService.addLabel`, `GithubCliService.describeFailure` | `compliance/src/modules/issue/modules/issue-labels/issue-labeling.service.ts:47` |
| `PullRequestBodyService.cleanSectionContent` | 2 | `PullRequestBodyService.filter(…)`, `PullRequestBodyService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:72` |
| `PullRequestBodyService.findEmptySections` | 2 | `PullRequestBodyService.splitSections`, `PullRequestBodyService.filter(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:210` |
| `PullRequestBodyService.findMissingHeadings` | 2 | `PullRequestBodyService.map(…)`, `PullRequestBodyService.filter(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:246` |
| `PullRequestBodyService.findOversizedSections` | 2 | `PullRequestBodyService.splitSections`, `PullRequestBodyService.flatMap(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:253` |
| `PullRequestLabelsService.readExpectedLabels` | 2 | `PullRequestLabelsService.map(…)`, `PullRequestLabelsService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-labels/pull-request-labels.service.ts:97` |
| `PullRequestLabelVocabularyService.map(…)` | 2 | `GithubCliService.run`, `GithubCliService.describeFailure` | `compliance/src/modules/pull-request/modules/pull-request-labels/pull-request-label-vocabulary.service.ts:39` |
| `PullRequestLabelVocabularyService.describePlan` | 2 | `PullRequestLabelVocabularyService.map(…)`, `PullRequestLabelVocabularyService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-labels/pull-request-label-vocabulary.service.ts:57` |
| `PullRequestDescendantIssuesService.readChildren` | 2 | `GithubCliService.run`, `GithubCliService.describeFailure` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/modules/pull-request-descendant-issues/pull-request-descendant-issues.service.ts:21` |
| `PullRequestAncestorIssuesService.climb` | 2 | `PullRequestAncestorIssuesService.readJson(…)`, `PullRequestAncestorIssuesService.readJson` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-ancestor-issues.service.ts:49` |
| `PullRequestAncestorIssuesService.readJson` | 2 | `GithubCliService.run`, `GithubCliService.describeFailure` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-ancestor-issues.service.ts:129` |
| `PullRequestLinkedIssuesService.checkField` | 2 | `PullRequestLinkedIssuesService.checkField(…)`, `IssueFieldsService.checkField` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-linked-issues.service.ts:52` |
| `PullRequestReleaseSignificanceService.describeScopeFailure` | 2 | `PullRequestReleaseSignificanceService.some(…)`, `PullRequestReleaseSignificanceService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-release-significance/pull-request-release-significance.service.ts:48` |
| `PullRequestReleaseSignificanceService.describeSignificanceFailure` | 2 | `PullRequestReleaseSignificanceService.releaseLevelName`, `PullRequestReleaseSignificanceService.find(…)` | `compliance/src/modules/pull-request/modules/pull-request-release-significance/pull-request-release-significance.service.ts:63` |
| `PullRequestReleaseSignificanceService.readRawCommit` | 2 | `PullRequestReleaseSignificanceService.isRecord`, `PullRequestReleaseSignificanceService.parseConventionalSubject` | `compliance/src/modules/pull-request/modules/pull-request-release-significance/pull-request-release-significance.service.ts:120` |
| `PullRequestReleaseSignificanceService.parseConventionalSubject` | 2 | `PullRequestReleaseSignificanceService.filter(…)`, `PullRequestReleaseSignificanceService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-release-significance/pull-request-release-significance.service.ts:202` |
| `PullRequestReleaseSignificanceService.resolveFromCommits` | 2 | `PullRequestReleaseSignificanceService.describeError`, `PullRequestReleaseSignificanceService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-release-significance/pull-request-release-significance.service.ts:255` |
| `PullRequestReleaseSignificanceService.significanceRank` | 2 | `PullRequestReleaseSignificanceService.find(…)`, `PullRequestReleaseSignificanceService.rankOfRelease` | `compliance/src/modules/pull-request/modules/pull-request-release-significance/pull-request-release-significance.service.ts:282` |
| `PullRequestTitleService.check` | 2 | `PullRequestTitleService.checkCommitlint`, `PullRequestTitleService.checkScopeCount` | `compliance/src/modules/pull-request/modules/pull-request-title/pull-request-title.service.ts:69` |
| `PullRequestLabelsAssigneesService.checkSourceLabel` | 2 | `PullRequestLabelsAssigneesService.map(…)`, `PullRequestLabelsAssigneesService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-validation/modules/pull-request-labels-assignees/pull-request-labels-assignees.service.ts:80` |
| `PullRequestLabelsAssigneesService.checkTypeLabel` | 2 | `PullRequestLabelsAssigneesService.map(…)`, `PullRequestLabelsAssigneesService.filter(…)` | `compliance/src/modules/pull-request/modules/pull-request-validation/modules/pull-request-labels-assignees/pull-request-labels-assignees.service.ts:111` |
| `PullRequestLabelsAssigneesService.parseTitle` | 2 | `PullRequestLabelsAssigneesService.filter(…)`, `PullRequestLabelsAssigneesService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-validation/modules/pull-request-labels-assignees/pull-request-labels-assignees.service.ts:204` |
| `PullRequestValidationService.checkMetadata` | 2 | `PullRequestLabelsAssigneesService.parseTitle`, `PullRequestLabelsAssigneesService.checkMetadata` | `compliance/src/modules/pull-request/modules/pull-request-validation/pull-request-validation.service.ts:83` |
| `PullRequestValidationService.describeBodyVerdict` | 2 | `PullRequestValidationService.listHeadings`, `PullRequestValidationService.listItems` | `compliance/src/modules/pull-request/modules/pull-request-validation/pull-request-validation.service.ts:188` |
| `PullRequestReportService.describeOutcome` | 2 | `PullRequestReportService.map(…)`, `PullRequestReportService.map(…)` | `compliance/src/modules/pull-request/pull-request-report.service.ts:19` |
| `PullRequestCommand.load` | 2 | `PullRequestContextService.fetch`, `PullRequestCommand.abort` | `compliance/src/modules/pull-request/pull-request.command.ts:87` |
| `PullRequestStatusCommand.map(…)` | 2 | `PullRequestStatusCommand.plan`, `IssueHierarchyService.move` | `compliance/src/modules/pull-request-status/pull-request-status.command.ts:174` |
| `PullRequestTemplateCommand.checkTargetSync` | 2 | `PullRequestTemplateCommand.extractMarkerContent`, `PullRequestTemplateCommand.wrapInCodeBlock` | `compliance/src/modules/pull-request-template/pull-request-template.command.ts:42` |
| `PullRequestTemplateCommand.handleWriteMode` | 2 | `PullRequestTemplateCommand.filter(…)`, `PullRequestTemplateCommand.writeTargetSync` | `compliance/src/modules/pull-request-template/pull-request-template.command.ts:114` |
| `PullRequestTemplateCommand.writeTargetSync` | 2 | `PullRequestTemplateCommand.wrapInCodeBlock`, `PullRequestTemplateCommand.replaceMarkerContent` | `compliance/src/modules/pull-request-template/pull-request-template.command.ts:208` |
| `PullRequestTemplateCommand.run` | 2 | `PullRequestTemplateCommand.resolveMode`, `PullRequestTemplateCommand.synchronize` | `compliance/src/modules/pull-request-template/pull-request-template.command.ts:234` |
| `AuditFilesService.parseCodeownersLines` | 1 | `AuditFilesService.parseCodeownersRule` | `compliance/src/modules/audit-files/audit-files.service.ts:172` |
| `AuditFilesService.sliceJobsSection` | 1 | `AuditFilesService.findIndex(…)` | `compliance/src/modules/audit-files/audit-files.service.ts:221` |
| `GithubCliService.isAvailable` | 1 | `GithubCliService.run` | `compliance/src/modules/github-cli/github-cli.service.ts:43` |
| `GithubCliService.run` | 1 | `ExecutionService.execute` | `compliance/src/modules/github-cli/github-cli.service.ts:81` |
| `IssueGithubService.addLabel` | 1 | `GithubCliService.run` | `compliance/src/modules/issue/modules/issue-github/issue-github.service.ts:90` |
| `IssueGithubService.assignIssue` | 1 | `GithubCliService.run` | `compliance/src/modules/issue/modules/issue-github/issue-github.service.ts:95` |
| `IssueAssigningService.map(…)` | 1 | `IssueAssigningService.assign` | `compliance/src/modules/issue/modules/issue-assigning/issue-assigning.service.ts:52` |
| `IssueFieldsService.checkPriority` | 1 | `IssueFieldsService.checkField` | `compliance/src/modules/issue/modules/issue-fields/issue-fields.service.ts:55` |
| `IssueMetadataTypeService.checkRoot` | 1 | `IssueMetadataTypeService.map(…)` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata-type.service.ts:31` |
| `IssueMetadataTypeService.readFromSummary` | 1 | `IssueMetadataTypeService.hasBodyParent` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata-type.service.ts:118` |
| `IssueMetadataService.checkTypeLabelPresence` | 1 | `IssueMetadataService.map(…)` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:169` |
| `IssueMetadataService.computeHierarchyDepth` | 1 | `IssueMetadataService.extractParentIssueNumber` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:189` |
| `IssueMetadataService.map(…)` | 1 | `IssueMetadataService.isRecord` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:249` |
| `IssueMetadataService.resolveStandardReleaseLevel` | 1 | `IssueMetadataService.find(…)` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:263` |
| `IssueMetadataService.parseFormAnswers` | 1 | `IssueMetadataService.extractFormField` | `compliance/src/modules/issue/modules/issue-metadata/issue-metadata.service.ts:435` |
| `IssuePlanService.readLabelNames` | 1 | `IssuePlanService.map(…)` | `compliance/src/modules/issue/modules/issue-audit/issue-plan.service.ts:50` |
| `IssueHierarchyService.close` | 1 | `IssueHierarchyService.write` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:47` |
| `IssueHierarchyService.map(…)` | 1 | `IssueHierarchyService.fail` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:64` |
| `IssueHierarchyService.explain` | 1 | `IssueHierarchyService.write` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:80` |
| `IssueHierarchyService.map(…)` | 1 | `IssueHierarchyService.parentNumber` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:147` |
| `IssueHierarchyService.readOne` | 1 | `IssueHierarchyService.read` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:212` |
| `IssueHierarchyService.setStatus` | 1 | `IssueHierarchyService.write` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:235` |
| `IssueHierarchyService.map(…)` | 1 | `IssueHierarchyService.fail` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:338` |
| `IssueHierarchyService.map(…)` | 1 | `IssueHierarchyService.setStatus` | `compliance/src/modules/issue/modules/issue-hierarchy/issue-hierarchy.service.ts:339` |
| `IssueLabelsService.parseFormAnswers` | 1 | `IssueLabelsService.extractFormField` | `compliance/src/modules/issue/modules/issue-labels/issue-labels.service.ts:83` |
| `IssueCommand.auditOne` | 1 | `IssueAuditService.auditOne` | `compliance/src/modules/issue/issue.command.ts:57` |
| `PullRequestBodyLinksService.readExistingIssueNumbers` | 1 | `PullRequestBodyLinksService.flatMap(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body-links.service.ts:39` |
| `PullRequestBodyLinksService.flatMap(…)` | 1 | `PullRequestBodyLinksService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body-links.service.ts:47` |
| `PullRequestBodyLinksService.extractClosingIssueNumbers` | 1 | `PullRequestBodyLinksService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body-links.service.ts:113` |
| `PullRequestBodyService.countWords` | 1 | `PullRequestBodyService.filter(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:84` |
| `PullRequestBodyService.parseBlocks` | 1 | `PullRequestBodyService.filter(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:141` |
| `PullRequestBodyService.splitSections` | 1 | `PullRequestBodyService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:162` |
| `PullRequestBodyService.extractTemplateComments` | 1 | `PullRequestBodyService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:203` |
| `PullRequestBodyService.filter(…)` | 1 | `PullRequestBodyService.cleanSectionContent` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:213` |
| `PullRequestBodyService.flatMap(…)` | 1 | `PullRequestBodyService.countWords` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:256` |
| `PullRequestBodyService.findUnfilledComments` | 1 | `PullRequestBodyService.filter(…)` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:274` |
| `PullRequestBodyService.filter(…)` | 1 | `PullRequestBodyService.prefixOf` | `compliance/src/modules/pull-request/modules/pull-request-body/pull-request-body.service.ts:280` |
| `PullRequestLabelsService.isTrackedLabel` | 1 | `PullRequestLabelsService.some(…)` | `compliance/src/modules/pull-request/modules/pull-request-labels/pull-request-labels.service.ts:43` |
| `PullRequestLabelsService.filter(…)` | 1 | `PullRequestLabelsService.isTrackedLabel` | `compliance/src/modules/pull-request/modules/pull-request-labels/pull-request-labels.service.ts:76` |
| `PullRequestLabelVocabularyService.apply` | 1 | `PullRequestLabelVocabularyService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-labels/pull-request-label-vocabulary.service.ts:35` |
| `PullRequestDescendantIssuesService.collect` | 1 | `PullRequestDescendantIssuesService.readChildren` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/modules/pull-request-descendant-issues/pull-request-descendant-issues.service.ts:61` |
| `PullRequestAncestorIssuesService.readJson(…)` | 1 | `IssueMetadataService.extractParentIssueNumber` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-ancestor-issues.service.ts:66` |
| `PullRequestAncestorIssuesService.collectAncestors` | 1 | `PullRequestAncestorIssuesService.climb` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-ancestor-issues.service.ts:100` |
| `PullRequestAncestorIssuesService.format` | 1 | `PullRequestAncestorIssuesService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-ancestor-issues.service.ts:124` |
| `PullRequestLinkedIssuesService.checkField(…)` | 1 | `PullRequestLinkedIssuesService.nameIssue` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-linked-issues.service.ts:60` |
| `PullRequestLinkedIssuesService.readHierarchy` | 1 | `PullRequestLinkedIssuesService.readIssue` | `compliance/src/modules/pull-request/modules/pull-request-linked-issues/pull-request-linked-issues.service.ts:171` |
| `PullRequestReleaseSignificanceService.findCommitScopes` | 1 | `PullRequestReleaseSignificanceService.flatMap(…)` | `compliance/src/modules/pull-request/modules/pull-request-release-significance/pull-request-release-significance.service.ts:79` |
| `PullRequestReleaseSignificanceService.findMostSignificantCommit` | 1 | `PullRequestReleaseSignificanceService.significanceRank` | `compliance/src/modules/pull-request/modules/pull-request-release-significance/pull-request-release-significance.service.ts:86` |
| `PullRequestReleaseSignificanceService.releaseLevelName` | 1 | `PullRequestReleaseSignificanceService.find(…)` | `compliance/src/modules/pull-request/modules/pull-request-release-significance/pull-request-release-significance.service.ts:138` |
| `PullRequestReleaseSignificanceService.readReleaseRules` | 1 | `PullRequestReleaseSignificanceService.find(…)` | `compliance/src/modules/pull-request/modules/pull-request-release-significance/pull-request-release-significance.service.ts:233` |
| `PullRequestReleaseSignificanceService.map(…)` | 1 | `PullRequestReleaseSignificanceService.readRawCommit` | `compliance/src/modules/pull-request/modules/pull-request-release-significance/pull-request-release-significance.service.ts:273` |
| `PullRequestReleaseSignificanceService.find(…)` | 1 | `PullRequestReleaseSignificanceService.ruleMatches` | `compliance/src/modules/pull-request/modules/pull-request-release-significance/pull-request-release-significance.service.ts:286` |
| `PullRequestValidationService.checkTitle` | 1 | `PullRequestTitleService.check` | `compliance/src/modules/pull-request/modules/pull-request-validation/pull-request-validation.service.ts:178` |
| `PullRequestValidationService.listHeadings` | 1 | `PullRequestValidationService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-validation/pull-request-validation.service.ts:207` |
| `PullRequestValidationService.listItems` | 1 | `PullRequestValidationService.map(…)` | `compliance/src/modules/pull-request/modules/pull-request-validation/pull-request-validation.service.ts:212` |
| `PullRequestReportService.map(…)` | 1 | `PullRequestReportService.describeOutcome` | `compliance/src/modules/pull-request/pull-request-report.service.ts:56` |
| `PullRequestCommand.abort` | 1 | `StepSummaryService.publish` | `compliance/src/modules/pull-request/pull-request.command.ts:53` |
| `PullRequestMergeabilityService.judge` | 1 | `PullRequestMergeabilityService.judgeChecks` | `compliance/src/modules/pull-request-status/modules/pull-request-mergeability/pull-request-mergeability.service.ts:55` |
| `PullRequestMergeabilityService.unwrap` | 1 | `GithubCliService.describeFailure` | `compliance/src/modules/pull-request-status/modules/pull-request-mergeability/pull-request-mergeability.service.ts:143` |
| `PullRequestSweepService.some(…)` | 1 | `PullRequestBodyLinksService.extractClosingIssueNumbers` | `compliance/src/modules/pull-request-status/modules/pull-request-sweep/pull-request-sweep.service.ts:77` |
| `PullRequestSweepService.findLeftBehind` | 1 | `PullRequestSweepService.isLeftBehind` | `compliance/src/modules/pull-request-status/modules/pull-request-sweep/pull-request-sweep.service.ts:105` |
| `PullRequestStatusCommand.resolveOne` | 1 | `PullRequestContextService.resolveInvocation` | `compliance/src/modules/pull-request-status/pull-request-status.command.ts:100` |
| `PullRequestStatusCommand.resolveSweep` | 1 | `PullRequestSweepService.listCandidates` | `compliance/src/modules/pull-request-status/pull-request-status.command.ts:119` |
| `PullRequestTemplateCommand.handleCheckMode` | 1 | `PullRequestTemplateCommand.checkTargetSync` | `compliance/src/modules/pull-request-template/pull-request-template.command.ts:91` |
| `PullRequestTemplateCommand.filter(…)` | 1 | `PullRequestTemplateCommand.checkTargetSync` | `compliance/src/modules/pull-request-template/pull-request-template.command.ts:119` |
| `main` | 1 | `createCommandFactoryOptions` | `compliance/src/compliance.main.ts:9` |

</details>
<!-- callidescope:end -->
