# common workflows

1. Find a project by visible name with `sonarqube project search --query sample`.
2. Inspect a project's latest scan result with `sonarqube analysis result --project sample-service`.
3. Check a main-branch quality gate summary with `sonarqube quality-gate get --project sample-service`, a branch gate with `sonarqube quality-gate get --project sample-service --branch feature/login`, or a pull request gate with `sonarqube quality-gate get --project sample-service --pull-request 5461`; list available gates with `sonarqube quality-gate list`, or inspect one gate definition with `sonarqube quality-gate show --name "Default Gate"`.
4. Search one or more projects' issues in one call with `sonarqube issue search --projects sample-service,sample-hub --resolved false`, or inspect one branch / pull request's remaining issues with `sonarqube issue search --projects sample-service --branch feature/login --resolved false` or `sonarqube issue search --projects sample-service --pull-request 5461 --resolved false`.
5. Drill into a single issue detail with `sonarqube issue get --key <ISSUE_KEY>`.
6. After reading the detail, update ownership or discussion with `sonarqube issue assign --key <ISSUE_KEY> --assignee alice` or `sonarqube issue add-comment --key <ISSUE_KEY> --text <TEXT>`.
7. Apply an issue governance action only after the detail is understood, for example `sonarqube issue accept-risk --key <ISSUE_KEY> --comment <TEXT>` or `sonarqube issue mark-false-positive --key <ISSUE_KEY> --comment <TEXT>`.
8. Inspect the metric catalog with `sonarqube metric search --page 1 --page-size 20` or `sonarqube metric types`.
9. Search rule metadata with `sonarqube rule search --languages java --severities MAJOR --query exception`, inspect one rule with `sonarqube rule get --key java:S103`, and browse repositories or tags with `sonarqube rule repositories --language java` and `sonarqube rule tags --query security`.
10. Review project hotspots with `sonarqube hotspot search --project sample-service --status TO_REVIEW` and then `sonarqube hotspot get --key <HOTSPOT_KEY>`.
11. List visible projects that currently fail the quality gate with a zsh-safe shell loop:
   ```bash
   BIN="${SONARQUBE_SKILL_DIR}/bin/sonarqube"
   projects=$("$BIN" project search --page 1 --page-size 500 | jq -r '.data.components[].name')
   while IFS= read -r project_name; do
     [ -n "$project_name" ] || continue
     gate_status=$("$BIN" analysis status --project "$project_name" | jq -r '.data.qualityGateStatus // "UNKNOWN"')
     if [ "$gate_status" != "OK" ]; then
       printf '%s\t%s\n' "$project_name" "$gate_status"
     fi
   done <<< "$projects"
   ```
   Do not assign to `status=$(...)` in zsh; `status` is a read-only special parameter there.
12. Check a background task with `sonarqube analysis background-task --id <TASK_ID>`.
13. If configuration or runtime behavior is unclear, run `sonarqube runtime doctor`.
