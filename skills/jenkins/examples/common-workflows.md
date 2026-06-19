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

## Verify a deployment build result

1. Confirm the target job path and build number (or use `lastCompletedBuild`).
2. Run `BIN build get --job <path> --number lastCompletedBuild`.
3. Check the `result` field: `SUCCESS` → deployment likely succeeded; `FAILURE` → deployment likely failed.
4. If `FAILURE`, read the console: `BIN build console --job <path> --number <N> --tail 100`.
5. Compare against the last successful build: `BIN build get --job <path> --number lastSuccessfulBuild`.

## Trigger a rollback build

1. Confirm the target job path and the previous version parameters with the user.
2. Run `BIN job build-with-params --job <path> --params-json '{"BRANCH":"<prev-branch>","VERSION":"<prev-version>"}'`.
3. Follow the queue item with `BIN queue get --id <ID>` until an executable build number appears.
4. Switch to `BIN build get --job <path> --number <N>` and verify the result.

## Check a multi-branch pipeline build

1. Identify the folder, repository, and branch in the Jenkins path.
2. Run `BIN build get --job <folder>/<repo>/<branch> --number lastCompletedBuild`.
3. The `fullDisplayName` confirms the resolved pipeline and branch.
4. Use `BIN build console --job <folder>/<repo>/<branch> --number <N> --tail 50` for recent output.

## Create a freestyle job from an existing config.xml

1. Confirm the target parent folder and the new job name with the user.
2. Verify the parent and check for collisions with `BIN job list --folder <parent>`.
3. Run `BIN job create --job <parent>/<new-name> --config-xml-file ./config.xml`.
4. Read back the result with `BIN job get --job <parent>/<new-name>`.

## Create a folder

1. Confirm the parent path and the new folder name with the user.
2. Run `BIN job create-folder --folder <parent>/<new-folder>`.
3. Run `BIN job list --folder <parent>` to confirm the folder appears.

## Create a multi-branch pipeline scanning a Git repo

1. Confirm the parent folder, the new pipeline name, the Git repo URL, and the credentials ID with the user.
2. Run `BIN job create-multi-branch --job <parent>/<new-name> --repo-url <url> --credentials-id <id>`.
3. Run `BIN job get --job <parent>/<new-name>` to verify creation. Branch indexing on Jenkins is asynchronous; per-branch jobs may take a moment to appear.

## Copy an existing job within the same folder

1. Confirm the source job and the new name with the user.
2. Run `BIN job copy --from <parent>/<source> --to <parent>/<new-name>`.
3. Read back the new job with `BIN job get --job <parent>/<new-name>`.
