# GitLab CLI command reference

Use the packaged launcher through `${GITLAB_SKILL_DIR}` so commands work from the current shell directory.

## Configuration

- `config set --base-url <URL> --token <TOKEN>` — store GitLab base URL and token locally.
- `config get` — read stored config metadata.
- `config clear` — remove stored config.

## Repository operations

- `repo list --namespace <GROUP_OR_USER>` — list repositories visible under a namespace.
- `repo get --namespace <GROUP_OR_USER> --repo <NAME>` — read one repository.
- `repo search --query <TEXT>` — search repositories.
- `repo content --namespace <GROUP_OR_USER> --repo <NAME> --path <PATH> [--at <REF>]` — read repository file content.
- `repo default-branch-get --namespace <GROUP_OR_USER> --repo <NAME>` — read the default branch.

## Branch operations

- `branch list --namespace <GROUP_OR_USER> --repo <NAME>` — list branches.
- `branch create --namespace <GROUP_OR_USER> --repo <NAME> --name <BRANCH> --start-point <SHA_OR_REF>` — create a branch.

## Merge request operations

- `pr list --namespace <GROUP_OR_USER> --repo <NAME> [--state <opened|closed|merged|all>]` — list merge requests.
- `pr get --namespace <GROUP_OR_USER> --repo <NAME> --number <MR_IID>` — read merge request details.
- `pr changes --namespace <GROUP_OR_USER> --repo <NAME> --number <MR_IID>` — list changed files.
- `pr diff --namespace <GROUP_OR_USER> --repo <NAME> --number <MR_IID>` — read the merge request diff.
- `pr activities --namespace <GROUP_OR_USER> --repo <NAME> --number <MR_IID>` — read notes and discussion details for the merge request.
- `pr create --namespace <GROUP_OR_USER> --repo <NAME> --title <TEXT> --head <REF> --base <REF> [--description <TEXT>]` — create a merge request.
- `pr update --namespace <GROUP_OR_USER> --repo <NAME> --number <MR_IID> [--title <TEXT>] [--description <TEXT>] [--base <REF>]` — update merge request metadata.
- `pr comment --namespace <GROUP_OR_USER> --repo <NAME> --number <MR_IID> --text <TEXT>` — add a merge request note.
- `pr review-comment --namespace <GROUP_OR_USER> --repo <NAME> --number <MR_IID> --path <FILE> --line <N> --text <TEXT>` — add a path-aware review note.
- `pr approve --namespace <GROUP_OR_USER> --repo <NAME> --number <MR_IID>` — approve a merge request.

## Commit operations

- `commit list --namespace <GROUP_OR_USER> --repo <NAME>` — list repository commits.
- `commit get --namespace <GROUP_OR_USER> --repo <NAME> --sha <COMMIT_SHA>` — read one commit.
- `commit changes --namespace <GROUP_OR_USER> --repo <NAME> --sha <COMMIT_SHA>` — read changed files for a commit.
- `commit pull-requests --namespace <GROUP_OR_USER> --repo <NAME> --sha <COMMIT_SHA>` — list merge requests associated with a commit.

## Runtime

- `version` — print runtime and build version information.
- `doctor` — run local environment and configuration diagnostics.
