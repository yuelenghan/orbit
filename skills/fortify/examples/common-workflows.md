# Common Fortify Workflows

Use `bash "<skill-root>/bin/fortify" ...` on macOS/Linux and `<skill-root>\bin\fortify.cmd ...` on Windows. The examples below show the macOS/Linux command form; keep the arguments unchanged when using the Windows launcher.

## Read stored config metadata

```bash
bash "<skill-root>/bin/fortify" config get
```

## Store credentials from the conversation

```bash
bash "<skill-root>/bin/fortify" config set \
  --ssc-url "https://ssc.example.com/ssc" \
  --ssc-token "<SSC_TOKEN>"
```

If the user provides `SSC_URL` and `SSC_TOKEN` in the conversation, store them locally through the packaged launcher before running any more SSC-backed commands.

## Legacy structured query compatibility

```bash
bash "<skill-root>/bin/fortify" \
  --application-name "sample-service" \
  --version "latest" \
  --output json
```

If you omit `--severity`, the structured query still falls back to all severities when the stored default filter would otherwise produce an empty result.

## Query the latest issues

```bash
bash "<skill-root>/bin/fortify" \
  query issues \
  --application-name "sample-service" \
  --version "latest" \
  --severity "critical" \
  --output json
```

## Query a named version

```bash
bash "<skill-root>/bin/fortify" \
  query issues \
  --application-name "sample-service" \
  --version "1.2.3" \
  --severity "critical,high" \
  --output json
```

## List all projects with High issues

```bash
bash "<skill-root>/bin/fortify" \
  query projects \
  --severity "high" \
  --output text
```

For requests like "all projects with high issues", prefer this packaged command instead of composing ad hoc `fcli` loops in the agent.

## List all Fortify applications

```bash
bash "<skill-root>/bin/fortify" \
  fcli -- ssc app list -o json
```

## List all versions for `sample-service`

```bash
bash "<skill-root>/bin/fortify" \
  fcli -- ssc appversion list -q 'application.name=="sample-service"' --include active,inactive -o json
```

## Fetch all applications for local sorting by `creationDate`

```bash
bash "<skill-root>/bin/fortify" \
  fcli -- ssc app list -o json
```

Use the returned JSON to sort locally in the agent when the user asks for creation-time ordering.

## Bundled `ssc` passthrough

User-facing shape: `fortify ssc -- ...`

```bash
bash "<skill-root>/bin/fortify" \
  ssc -- issue list --av "sample-service:1.2.3" -o json
```

## Bundled raw `fcli` passthrough

User-facing shape: `fortify fcli -- ...`

```bash
bash "<skill-root>/bin/fortify" \
  fcli -- ssc app list -q 'name=="sample-service"' -o json
```

## Write confirmation

```bash
bash "<skill-root>/bin/fortify" \
  --allow-write \
  ssc -- appversion create --copy-from "sample-service:1.2.3"
```

## Dangerous confirmation

```bash
bash "<skill-root>/bin/fortify" \
  --allow-dangerous \
  ssc -- token revoke --token "123456"
```
