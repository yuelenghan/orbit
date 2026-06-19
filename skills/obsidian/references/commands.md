# Obsidian CLI command reference

## Configuration

- `config set --vault-path <PATH>`
- `config get`
- `config clear`

## Content operations

- `content search --query <TEXT>`
- `content get --path <PATH>`
- `content create --space <SPACE> --title <TITLE> --body <TEXT> [--parent-ref <PATH_SEGMENT>]`
- `content update --path <PATH> --body <TEXT>`
- `content label-add --path <PATH> --label <LABEL>`

## Runtime

- `version`
- `doctor`
