# Capability Contracts

Shared capability model and per-capability operation contracts. Scenario skills speak in these normalized terms; provider skills declare the operations they implement in their `Provides` block.

## Capability domains

- `repo`
- `tracker`
- `docs`
- `ci`
- `security_scan`
- `quality`
- `pentest`

These domains represent workflow capabilities, not products. Provider-specific names such as Bitbucket, GitHub, GitLab, Jira, GitHub Issue, Confluence, or Obsidian may appear in installation guidance, packaged provider docs, and provider examples, but they are not capability domains.

## Dependency types

- `Required`: the scenario cannot continue without one installed provider for that capability
- `Optional`: the scenario may continue without that capability and must report the skipped checks or outputs
- `One of`: at least one route in the listed set must be available

## Contract rules

1. Scenario skills may hard-require only core operations of a capability. Missing enhanced operations must trigger degraded behavior, not a provider-specific hard stop.
2. Provider command references may use provider-specific command names, but shared framework and scenario docs must speak in these normalized contract terms.
3. Provider skills should declare the core operations they implement in their `Provides` block using the exact shared contract strings below.
4. When scenario docs mention shorthand such as `pr.get` or `repo.content`, treat it as explanatory shorthand for the full shared contract string (e.g. `repo.pr.get`, `repo.repo.content`), not as a second naming scheme.
5. Normalized input names from `common-input-contract.md` are part of the contract rule for shared repo, tracker, and docs flows.

## Non-provider fallback routes

Some scenarios may also declare a documented non-provider route such as `report_mode`. `report_mode` is not a capability domain; it is a fallback input route for pasted or file-based content.

## Repo

Core operations:

- `repo.config.get`
- `repo.config.set`
- `repo.repo.list`
- `repo.repo.search`
- `repo.repo.get`
- `repo.repo.content`
- `repo.repo.default-branch.get`
- `repo.branch.list`
- `repo.branch.create`
- `repo.pr.list`
- `repo.pr.get`
- `repo.pr.changes`
- `repo.pr.diff`
- `repo.pr.activities`
- `repo.pr.create`
- `repo.pr.update`
- `repo.pr.comment`
- `repo.pr.review-comment`
- `repo.pr.approve`
- `repo.commit.list`
- `repo.commit.get`
- `repo.commit.changes`
- `repo.commit.pull-requests`

Enhanced operations (optional): `repo.pr.suggest-reviewers`, `repo.repo.required-reviewers`, `repo.pr.linked-work-items`, `repo.issue.linked-commits-via-repo`, project-scoped pull request aggregation, provider-specific workflow helpers.

## Tracker

Core operations:

- `tracker.config.get`
- `tracker.config.set`
- `tracker.issue.get`
- `tracker.issue.search`
- `tracker.issue.create`
- `tracker.issue.update`
- `tracker.issue.assign`
- `tracker.sprint.get`
- `tracker.sprint.issues`

Enhanced operations (optional): workflow-specific issue transitions, provider-specific agile helpers.

## Docs

Core operations:

- `docs.config.get`
- `docs.config.set`
- `docs.content.search`
- `docs.content.get`
- `docs.content.create`
- `docs.content.update`
- `docs.content.label.add`

Enhanced operations (optional): version-aware updates, page/folder/workspace hierarchy helpers.

## CI

Core operations:

- `ci.config.get`
- `ci.config.set`
- `ci.job.get`
- `ci.job.trigger`
- `ci.build.get`
- `ci.build.console`
- `ci.queue.get`

Enhanced operations (optional): parameterized job trigger helpers.

## Quality

Core operations:

- `quality.config.get`
- `quality.config.set`
- `quality.project.search`
- `quality.analysis.status`
- `quality.analysis.result`
- `quality.quality-gate.get`
- `quality.issue.search`

Enhanced operations (optional): `project.export-findings`, scoped branch or pull-request quality helpers.

## Security scan

Core operations:

- `security_scan.config.get`
- `security_scan.config.set`
- `security_scan.project.list`
- `security_scan.findings.list`

Enhanced operations (optional): passthrough read helpers.
