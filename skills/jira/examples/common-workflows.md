# Common workflows

## Verify runtime health when diagnostics are needed

1. Resolve `BIN` to the actual launcher path for this session.
2. The launcher first reuses a compatible system Node runtime when available (currently Node `>= 20`), and only downloads the required runtime into the local cache when the machine does not already have one.
3. Supported bootstrap targets: `darwin-arm64`, `darwin-x64`, `linux-arm64`, `linux-x64`, `win32-x64`.
4. Run `BIN version`.
5. Run `BIN doctor`.

## Read config status

- `BIN config get`

## Close an active sprint

- Confirm the sprint name and id with the user.
- `BIN agile sprint get --id <SPRINT_ID>`
- `BIN agile sprint update --id <SPRINT_ID> --state closed`
- Read the sprint again to verify it moved to `closed`.

## Resolve a defect with a required resolution

- Confirm the issue key and target workflow transition with the user.
- `BIN issue transition list --key <ISSUE_KEY>`
- `BIN meta resolutions`
- `BIN issue transition apply --key <ISSUE_KEY> --transition <ID_OR_NAME> --resolution <ID_OR_NAME>`
- `BIN issue get --key <ISSUE_KEY>`
