# Common Input Contract

## Repo identity fields

- `REPO_PROVIDER` — selected repo provider such as `bitbucket`, `github`, or `gitlab`
- `REPO_NAMESPACE` — repository container identifier
  - Bitbucket: project key
  - GitHub: owner or organization
  - GitLab: group or user path
- `REPO_NAME` — repository name or slug
- `PR_NUMBER` — pull request identifier in the selected provider
- `BASE_REF` — base branch or target ref
- `HEAD_REF` — source branch or head ref
- `COMMIT_SHA` — commit identifier
- `FILE_PATH` — repository-relative file path

## Tracker fields

- `TRACKER_PROJECT` — selected tracker project, workspace, or container key for the active provider
  - Jira: project key
  - GitHub Issue: owner/repo

## Docs fields

- `DOCS_SPACE` — selected docs space, container, or workspace identifier when the provider uses one
  - Confluence: space key
  - Obsidian: top-level folder name
- `DOCS_PARENT_REF` — parent page, folder, or document identifier when the provider uses one
  - Confluence: parent page identifier
  - Obsidian: nested folder path inside the vault

## Multi-repository fields

- `REPO_TARGETS` — comma-separated `<provider>:<namespace-or-scope>` or `<provider>:<namespace-or-scope>/<repo-or-scope>` targets when one scenario spans multiple repositories
- `REPO_NAMESPACES` — comma-separated namespaces when a scenario must discover repositories within multiple containers

## Rules

1. Scenario parameter tables must use these normalized field names for shared `repo`, `tracker`, and `docs` capability inputs.
2. Provider-specific names such as `BB_PROJECT`, `JIRA_PROJECT`, `PROJECT_KEY` (when used as tracker-project identity), `CONF_SPACE`, `REPORT_PARENT_ID`, and `KB_PARENT_ID` are not part of the primary shared capability contract.
3. Provider-native identifiers that do not yet have a shared contract mapping may still appear as conditional route-specific inputs, but they must stay scoped to the selected route instead of replacing the shared capability inputs.
4. Business inputs such as `ROOT_DIR`, `SPRINT_ID`, `JQL`, and `MODE` remain scenario-specific and are not replaced by this contract.
