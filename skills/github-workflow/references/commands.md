# GitHub Workflow CLI command reference

## Configuration

- `config set --base-url <URL> --token <TOKEN>`
- `config get`
- `config clear`

## Job operations

- `job get --namespace <OWNER_OR_ORG> --repo <REPO> --workflow <WORKFLOW_ID_OR_FILE>`
- `job build --namespace <OWNER_OR_ORG> --repo <REPO> --workflow <WORKFLOW_ID_OR_FILE> [--ref <BRANCH_OR_TAG>]`

## Build operations

- `build get --namespace <OWNER_OR_ORG> --repo <REPO> --number <RUN_ID>`
- `build console --namespace <OWNER_OR_ORG> --repo <REPO> --number <RUN_ID>`

## Queue operations

- `queue get --namespace <OWNER_OR_ORG> --repo <REPO> --number <RUN_ID>`

## Runtime

- `version`
- `doctor`
