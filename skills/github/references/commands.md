# GitHub CLI command reference

Use the packaged launcher through `${GITHUB_SKILL_DIR}` so commands work from the current shell directory.

## Configuration

- `config set --base-url <URL> --token <TOKEN>` — store GitHub or GHES base URL and token locally.
- `config get` — read stored config metadata.
- `config clear` — remove stored config.

## Repository operations

- `repo list --namespace <OWNER>` — list repositories visible under an owner or organization.
- `repo get --namespace <OWNER> --repo <NAME>` — read one repository.
- `repo search --query <TEXT>` — search repositories.
- `repo content --namespace <OWNER> --repo <NAME> --path <PATH> [--at <REF>]` — read repository file content.
- `repo default-branch-get --namespace <OWNER> --repo <NAME>` — read the default branch.

## Branch operations

- `branch list --namespace <OWNER> --repo <NAME>` — list branches.
- `branch create --namespace <OWNER> --repo <NAME> --name <BRANCH> --start-point <SHA_OR_REF>` — create a branch.

## Pull request operations

- `pr list --namespace <OWNER> --repo <NAME> [--state <open|closed|all>] [--head <REF>] [--base <REF>]` — list pull requests.
- `pr get --namespace <OWNER> --repo <NAME> --number <PR_NUMBER>` — read pull request details.
- `pr changes --namespace <OWNER> --repo <NAME> --number <PR_NUMBER>` — list changed files.
- `pr diff --namespace <OWNER> --repo <NAME> --number <PR_NUMBER>` — read the pull request diff.
- `pr activities --namespace <OWNER> --repo <NAME> --number <PR_NUMBER>` — read review and issue timeline details for the pull request.
- `pr create --namespace <OWNER> --repo <NAME> --title <TEXT> --head <REF> --base <REF> [--description <TEXT>]` — create a pull request.
- `pr update --namespace <OWNER> --repo <NAME> --number <PR_NUMBER> [--title <TEXT>] [--description <TEXT>] [--base <REF>]` — update pull request metadata.
- `pr comment --namespace <OWNER> --repo <NAME> --number <PR_NUMBER> --text <TEXT>` — add a pull request-level comment.
- `pr review-comment --namespace <OWNER> --repo <NAME> --number <PR_NUMBER> --commit-id <SHA> --path <FILE> --line <N> --side RIGHT --text <TEXT>` — add an inline review comment.
- `pr approve --namespace <OWNER> --repo <NAME> --number <PR_NUMBER> [--body <TEXT>]` — submit an approval review.
- `pr requested-reviewers --namespace <OWNER> --repo <NAME> --number <PR_NUMBER>` — list requested reviewers.

## Commit operations

- `commit list --namespace <OWNER> --repo <NAME>` — list repository commits.
- `commit get --namespace <OWNER> --repo <NAME> --sha <COMMIT_SHA>` — read one commit.
- `commit changes --namespace <OWNER> --repo <NAME> --sha <COMMIT_SHA>` — read changed files for a commit.
- `commit pull-requests --namespace <OWNER> --repo <NAME> --sha <COMMIT_SHA>` — list pull requests associated with a commit.

## Runtime

- `version` — print runtime and build version information.
- `doctor` — run local environment and configuration diagnostics.

## Notes

- This command surface is implemented by the packaged `github` skill, not by a host-level global CLI.
- Use normalized repo capability terms in shared workflow docs; map to these commands only after provider resolution.
- Read operations should emit JSON envelopes shaped like `{\"ok\":true,\"data\":...}`.
- `config get` / `config set` must work for both GitHub.com and GHES through `--base-url` and `--token`.
- `pr requested-reviewers` is a provider enhancement; workflows must degrade when no equivalent reviewer enhancement is available.
- `commit pull-requests` maps to the GitHub REST endpoint `GET /repos/{owner}/{repo}/commits/{commit_sha}/pulls`.
- `pr review-comment` maps to `POST /repos/{owner}/{repo}/pulls/{pull_number}/comments` with `commit_id`, `path`, `line`, and `side`.
- `pr approve` maps to `POST /repos/{owner}/{repo}/pulls/{pull_number}/reviews` with `event=APPROVE`.
- `repo content` maps to `GET /repos/{owner}/{repo}/contents/{path}` and should return decoded UTF-8 text when the API uses base64 content.
- `branch create` maps to `POST /repos/{owner}/{repo}/git/refs` and must resolve the start point to a commit SHA before creating `refs/heads/<name>`.
- `repo list` should support organization namespaces directly; if user namespaces are needed later, extend the service without breaking the current contract.
- `pr activities` may use issue timeline and review endpoints together; it is acceptable for the first version to return a conservative activity view as long as the command remains stable.
- `manifest.json` should list every packaged file except itself with SHA256 metadata.
- `version` and `doctor` must run without network access.
- Use the packaged launcher in `bin/` instead of calling `node app/dist/cli.js` directly.
- Keep this skill within the shared Orbit `repo` capability contract rather than inventing provider-only scenario fields.