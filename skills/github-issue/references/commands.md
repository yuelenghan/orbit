# GitHub Issue CLI command reference

## Configuration

- `config set --base-url <URL> --token <TOKEN>`
- `config get`
- `config clear`

## Issue operations

- `issue get --namespace <OWNER_OR_ORG> --repo <REPO> --number <ISSUE_NUMBER>`
- `issue search --namespace <OWNER_OR_ORG> --repo <REPO> --query <TEXT>`
- `issue create --namespace <OWNER_OR_ORG> --repo <REPO> --title <TEXT> [--description <TEXT>] [--labels <CSV>] [--project <TRACKER_PROJECT>]`
- `issue update --namespace <OWNER_OR_ORG> --repo <REPO> --number <ISSUE_NUMBER> [--title <TEXT>] [--description <TEXT>] [--state <open|closed>]`
- `issue assign --namespace <OWNER_OR_ORG> --repo <REPO> --number <ISSUE_NUMBER> --user <LOGIN>`

## Sprint operations

- `sprint get --namespace <OWNER_OR_ORG> --repo <REPO> --id <MILESTONE_ID>`
- `sprint issues --namespace <OWNER_OR_ORG> --repo <REPO> --id <MILESTONE_ID>`

## Runtime

- `version`
- `doctor`
