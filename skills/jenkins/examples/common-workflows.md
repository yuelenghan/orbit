# Common workflows

## Verify runtime health when diagnostics are needed

1. Resolve `BIN` to the actual launcher path for this session.
2. Run `BIN version`.
3. Run `BIN doctor`.

## First-time setup before a Jenkins read or write

1. Resolve `BIN` to the actual launcher path for this session.
2. Run `BIN config get`.
3. If the CLI returns `CONFIG_ERROR` or `stored config was not found`, run `BIN config set --base-url <URL> --user <USER> --token <API_TOKEN>`.
4. Rerun `BIN config get` and confirm it succeeds.
5. Continue with the original `job`, `build`, `queue`, or `system` command.

## Read config status

- `BIN config get`

## List all visible jobs

1. Resolve `BIN` to the actual launcher path for this session.
2. Run `BIN config get`.
3. If config is missing, run `BIN config set --base-url <URL> --user <USER> --token <API_TOKEN>`, then rerun `BIN config get`.
4. Run `BIN job list`.
5. Do not run `BIN job list` in parallel with `BIN config get` when config state is unknown.

## Trigger a non-parameterized job

1. Confirm the target job path with the user.
2. Run `BIN job build --job <path>`.
3. If Jenkins returns a queue location, follow it with `BIN queue get --id <ID>`.
4. After the queue item gains an executable number, switch to `BIN build get --job <path> --number <N>`.

## Trigger a parameterized job

1. Confirm the target job path and parameter payload with the user.
2. Run `BIN job build-with-params --job <path> --params-json '{"BRANCH":"dev","ENV":"test"}'`.
3. Follow the queue item with `BIN queue get --id <ID>`.

## Read build console output

1. Confirm the target job path and build number.
2. Run `BIN build console --job <path> --number <N> --tail 200`.
3. If full output is needed, omit `--tail`.

## List jobs inside a folder

1. Confirm the folder path.
2. Run `BIN config get`.
3. If config is missing, run `BIN config set --base-url <URL> --user <USER> --token <API_TOKEN>`, then rerun `BIN config get`.
4. Run `BIN job list --folder <path>`.
5. Use `BIN job get --job <folder/job>` for the specific job you need next.
