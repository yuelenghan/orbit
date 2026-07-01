# Fortify Commands

Use the platform launcher for every command:

- macOS/Linux: `bash "<skill-root>/bin/fortify" ...`
- Windows: `<skill-root>\bin\fortify.cmd ...`

The examples below show the macOS/Linux command form. On Windows, replace `bash "<skill-root>/bin/fortify"` with `<skill-root>\bin\fortify.cmd` and keep the remaining arguments unchanged.

## Read stored config metadata

```bash
bash "<skill-root>/bin/fortify" config get
```

## Persist config before continuing

```bash
bash "<skill-root>/bin/fortify" config set --ssc-url "https://ssc.example.com/ssc" --ssc-token "<SSC_TOKEN>"
```

## Legacy structured query

```bash
bash "<skill-root>/bin/fortify" --application-name "sample-service" --version "latest" --output json
```

## Explicit structured query

```bash
bash "<skill-root>/bin/fortify" query issues --application-name "sample-service" --version "latest" --output json
```

## Cross-project severity query

```bash
bash "<skill-root>/bin/fortify" query projects --severity "high" --output json
```

## SSC inventory: all applications

```bash
bash "<skill-root>/bin/fortify" fcli -- ssc app list -o json
```

## SSC inventory: all versions for one application

```bash
bash "<skill-root>/bin/fortify" fcli -- ssc appversion list -q 'application.name=="sample-service"' --include active,inactive -o json
```

## SSC inventory: fetch application metadata for local sorting

```bash
bash "<skill-root>/bin/fortify" fcli -- ssc app list -o json
```

Use this JSON result when the request asks for ordering or filtering by fields like `id`, `name`, or `creationDate`.

## Launcher-managed `ssc` passthrough

User-facing shape: `fortify ssc -- ...`

```bash
bash "<skill-root>/bin/fortify" ssc -- issue list --av "sample-service:1.2.3" -o json
```

## Launcher-managed raw `fcli` passthrough

User-facing shape: `fortify fcli -- ...`

```bash
bash "<skill-root>/bin/fortify" fcli -- ssc app list -q 'name=="sample-service"' -o json
```

## Write commands require `--allow-write`

```bash
bash "<skill-root>/bin/fortify" --allow-write ssc -- appversion create --copy-from "sample-service:1.2.3"
```

## Dangerous commands require `--allow-dangerous`

```bash
bash "<skill-root>/bin/fortify" --allow-dangerous ssc -- token revoke --token "123456"
```
