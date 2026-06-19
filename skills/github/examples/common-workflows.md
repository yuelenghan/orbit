# Common workflows

## Bootstrap configuration
```bash
BIN config set --base-url https://api.github.com --token <TOKEN>
BIN doctor
```

## Inspect repositories
```bash
BIN repo list --namespace my-org
BIN repo get --namespace my-org --repo my-repo
BIN repo default-branch-get --namespace my-org --repo my-repo
BIN repo content --namespace my-org --repo my-repo --path README.md --at main
BIN repo search --query my-repo
```

## Inspect branches
```bash
BIN branch list --namespace my-org --repo my-repo
BIN branch create --namespace my-org --repo my-repo --name feature/demo --start-point main
```

## Inspect pull requests and commits
```bash
BIN pr list --namespace my-org --repo my-repo --state open --head feature/demo --base main
BIN pr get --namespace my-org --repo my-repo --number 123
BIN pr changes --namespace my-org --repo my-repo --number 123
BIN pr diff --namespace my-org --repo my-repo --number 123
BIN pr activities --namespace my-org --repo my-repo --number 123
BIN pr requested-reviewers --namespace my-org --repo my-repo --number 123
BIN commit list --namespace my-org --repo my-repo
BIN commit get --namespace my-org --repo my-repo --sha 0123456789abcdef0123456789abcdef01234567
BIN commit changes --namespace my-org --repo my-repo --sha 0123456789abcdef0123456789abcdef01234567
BIN commit pull-requests --namespace my-org --repo my-repo --sha 0123456789abcdef0123456789abcdef01234567
```

## Create and update a pull request
```bash
BIN pr create --namespace my-org --repo my-repo --title "[PROJ-123] Implement login timeout handling" --head codex/proj-123 --base main --description "Implements the requested login timeout behavior."
BIN pr update --namespace my-org --repo my-repo --number 123 --description "Updated pull request description."
BIN pr comment --namespace my-org --repo my-repo --number 123 --text "Looks good overall."
BIN pr approve --namespace my-org --repo my-repo --number 123 --body "Approved."
BIN pr review-comment --namespace my-org --repo my-repo --number 123 --commit-id 0123456789abcdef0123456789abcdef01234567 --path src/auth/service.ts --line 42 --side RIGHT --text "Please rename this variable for clarity."
```

## Runtime diagnostics
```bash
BIN version
BIN doctor
BIN config get
BIN config clear
```
