# sonarqube commands

## config

- `sonarqube config set --base-url <URL> --token <TOKEN>`
- `sonarqube config get`
- `sonarqube config clear`

## project

- `sonarqube project search [--query <text>] [--qualifier <type>] [--page <n>] [--page-size <n>]`
- `sonarqube project get --project <projectNameOrKey>`
- `sonarqube project admin-search [--query <text>] [--analyzed-before <date>] [--on-provisioned-only <true|false>] [--project-keys <projectNamesOrKeys>] [--projects <projectNamesOrKeys>] [--qualifier <type>] [--page <n>] [--page-size <n>]`
- `sonarqube project create --project <projectKey> --name <projectName> [--main-branch <branch>] [--visibility <public|private>] [--new-code-type <type>] [--new-code-value <value>]`
- `sonarqube project delete --project <projectNameOrKey>`
- `sonarqube project bulk-delete [--analyzed-before <date>] [--on-provisioned-only <true|false>] [--projects <projectNamesOrKeys>] [--query <text>] [--qualifier <type>]`
- `sonarqube project update-key --from <projectNameOrKey> --to <projectKey>`
- `sonarqube project update-visibility --project <projectNameOrKey> --visibility <public|private>`
- `sonarqube project export-findings --project <projectNameOrKey> [--branch <branch>] [--pull-request <key>]`
- `sonarqube project license-usage`
- `sonarqube project ai-code-status --project <projectNameOrKey>`
- `sonarqube project set-ai-code-status --project <projectNameOrKey> --contains-ai-code <true|false>`

## project-branch

- `sonarqube project-branch list --project <projectNameOrKey>`
- `sonarqube project-branch delete --project <projectNameOrKey> --branch <branch>`
- `sonarqube project-branch rename --project <projectNameOrKey> --name <branchName>`
- `sonarqube project-branch set-automatic-deletion-protection --project <projectNameOrKey> --branch <branch> --value <true|false>`
- `sonarqube project-branch set-main --project <projectNameOrKey> --branch <branch>`

## project-link

- `sonarqube project-link list --project <projectNameOrKey>`
- `sonarqube project-link create --project <projectNameOrKey> --name <name> --url <url>`
- `sonarqube project-link delete --project <projectNameOrKey> --link <nameOrId>`

## project-pull-request

- `sonarqube project-pull-request list --project <projectNameOrKey>`
- `sonarqube project-pull-request delete --project <projectNameOrKey> --pull-request <key>`

## project-tag

- `sonarqube project-tag search [--query <text>] [--page <n>] [--page-size <n>]`
- `sonarqube project-tag set --project <projectNameOrKey> --tags <commaSeparatedTags>`

## issue

- `sonarqube issue search [--projects <projectNamesOrKeys>] [--assignees <logins>] [--statuses <statuses>] [--severities <levels>] [--types <types>] [--resolved <true|false>] [--query <text>] [--branch <branch> | --pull-request <key>] [--page <n>] [--page-size <n>]`
- `sonarqube issue get --key <issueKey>`
- `sonarqube issue assign --key <issueKey> --assignee <login>`
- `sonarqube issue add-comment --key <issueKey> --text <comment>`
- `sonarqube issue accept-risk --key <issueKey> [--comment <text>]`
- `sonarqube issue mark-false-positive --key <issueKey> [--comment <text>]`
- `sonarqube issue reopen --key <issueKey> [--comment <text>]`
- `sonarqube issue change-status --key <issueKey> --status <status> [--comment <text>]`
- `sonarqube issue set-severity --key <issueKey> --severity <severity>`
- `sonarqube issue set-type --key <issueKey> --type <type>`

## quality-gate

- `sonarqube quality-gate list`
- `sonarqube quality-gate show --name <gateName>`
- `sonarqube quality-gate get --project <projectNameOrKey> [--branch <branch> | --pull-request <key>]`
- `sonarqube quality-gate select --project <projectNameOrKey> --name <gateName>`

## quality-profile

- `sonarqube quality-profile search [--defaults <true|false>] [--language <language>] [--project <projectNameOrKey>] [--profile <profileNameOrKey>]`
- `sonarqube quality-profile create --language <language> --name <profileName>`
- `sonarqube quality-profile copy --from <profileNameOrKey> [--language <language>] --to-name <profileName>`
- `sonarqube quality-profile rename --profile <profileNameOrKey> [--language <language>] --name <profileName>`
- `sonarqube quality-profile delete --profile <profileNameOrKey> [--language <language>]`
- `sonarqube quality-profile backup --profile <profileNameOrKey> [--language <language>]`
- `sonarqube quality-profile export [--profile <profileNameOrKey>] [--language <language>]`
- `sonarqube quality-profile restore --file <backupXmlPath>`
- `sonarqube quality-profile importers`
- `sonarqube quality-profile exporters`
- `sonarqube quality-profile inheritance --profile <profileNameOrKey> [--language <language>]`
- `sonarqube quality-profile changelog --profile <profileNameOrKey> [--language <language>] [--page <n>] [--page-size <n>] [--filter-mode <mode>] [--since <date>] [--to <date>]`
- `sonarqube quality-profile projects --profile <profileNameOrKey> [--language <language>] [--query <text>] [--selected <selected|deselected|all>] [--page <n>] [--page-size <n>]`
- `sonarqube quality-profile add-project --profile <profileNameOrKey> [--language <language>] --project <projectNameOrKey>`
- `sonarqube quality-profile remove-project --profile <profileNameOrKey> [--language <language>] --project <projectNameOrKey>`
- `sonarqube quality-profile set-default --profile <profileNameOrKey> [--language <language>]`
- `sonarqube quality-profile change-parent --profile <profileNameOrKey> [--language <language>] [--parent-profile <profileNameOrKey>]`
- `sonarqube quality-profile activate-rule --profile <profileNameOrKey> [--language <language>] --rule <ruleKey> [--severity <severity>] [--impacts <impacts>] [--params <key=value;...>] [--prioritized <true|false>] [--reset <true|false>]`
- `sonarqube quality-profile activate-rules --target-profile <profileNameOrKey> [--language <language>] [--profile <profileNameOrKey>] [--activation <state>] [--active-impact-severities <levels>] [--active-severities <levels>] [--asc <true|false>] [--available-since <date>] [--clean-code-attribute-categories <categories>] [--cwe <values>] [--impact-severities <levels>] [--impact-software-qualities <qualities>] [--inheritance <values>] [--is-template <true|false>] [--languages <languages>] [--owasp-mobile-top10-2024 <values>] [--owasp-top10 <values>] [--owasp-top10-2021 <values>] [--prioritized <true|false>] [--query <text>] [--repositories <repos>] [--rule-key <ruleKey>] [--sort <field>] [--sans-top25 <values>] [--severities <levels>] [--sonarsource-security <values>] [--statuses <statuses>] [--tags <tags>] [--target-severity <severity>] [--template-key <ruleKey>] [--types <types>]`
- `sonarqube quality-profile deactivate-rule --profile <profileNameOrKey> [--language <language>] --rule <ruleKey>`
- `sonarqube quality-profile deactivate-rules --target-profile <profileNameOrKey> [--language <language>] [--profile <profileNameOrKey>] [--activation <state>] [--active-impact-severities <levels>] [--active-severities <levels>] [--asc <true|false>] [--available-since <date>] [--clean-code-attribute-categories <categories>] [--cwe <values>] [--impact-severities <levels>] [--impact-software-qualities <qualities>] [--inheritance <values>] [--is-template <true|false>] [--languages <languages>] [--owasp-mobile-top10-2024 <values>] [--owasp-top10 <values>] [--owasp-top10-2021 <values>] [--query <text>] [--repositories <repos>] [--rule-key <ruleKey>] [--sort <field>] [--sans-top25 <values>] [--severities <levels>] [--sonarsource-security <values>] [--statuses <statuses>] [--tags <tags>] [--template-key <ruleKey>] [--types <types>]`

## new-code

- `sonarqube new-code list --project <projectNameOrKey>`
- `sonarqube new-code show [--project <projectNameOrKey>] [--branch <branch>]`
- `sonarqube new-code set [--project <projectNameOrKey>] [--branch <branch>] --type <type> [--value <value>]`
- `sonarqube new-code unset [--project <projectNameOrKey>] [--branch <branch>]`

## setting

- `sonarqube setting definitions [--project <projectNameOrKey>] [--component <componentKey>]`
- `sonarqube setting values [--project <projectNameOrKey>] [--component <componentKey>] [--keys <commaSeparatedKeys>]`
- `sonarqube setting set [--project <projectNameOrKey>] [--component <componentKey>] --key <settingKey> [--value <value>] [--values <commaSeparatedValues>] [--field-values <json>]`
- `sonarqube setting reset [--project <projectNameOrKey>] [--component <componentKey>] --keys <commaSeparatedKeys>`

## analysis

- `sonarqube analysis result --project <projectNameOrKey>`
- `sonarqube analysis status --project <projectNameOrKey>`
- `sonarqube analysis background-task --id <taskId>`

## metric

- `sonarqube metric search [--page <n>] [--page-size <n>]`
- `sonarqube metric types`

## rule

- `sonarqube rule search [--query <text>] [--languages <langs>] [--repositories <repos>] [--tags <tags>] [--severities <levels>] [--types <types>] [--statuses <statuses>] [--page <n>] [--page-size <n>]`
- `sonarqube rule get --key <ruleKey>`
- `sonarqube rule repositories [--language <language>] [--query <text>]`
- `sonarqube rule tags [--query <text>] [--page-size <n>]`

## hotspot

- `sonarqube hotspot search --project <projectNameOrKey> [--branch <branch>] [--status <status>] [--resolution <resolution>] [--only-mine <true|false>] [--page <n>] [--page-size <n>]`
- `sonarqube hotspot get --key <hotspotKey>`

## user

- `sonarqube user search [--query <text>] [--deactivated <true|false>] [--external-identity <identity>] [--managed <true|false>] [--last-connected-after <date>] [--last-connected-before <date>] [--sl-last-connected-after <date>] [--sl-last-connected-before <date>] [--page <n>] [--page-size <n>]`
- `sonarqube user create --login <login> --name <name> [--email <email>] [--local <true|false>] [--password <password>] [--scm-account <account>]`
- `sonarqube user update --login <login> [--name <name>] [--email <email>] [--scm-account <account>]`
- `sonarqube user deactivate --login <login> [--anonymize <true|false>]`
- `sonarqube user anonymize --login <login>`
- `sonarqube user groups --login <login> [--query <text>] [--selected <selected|deselected|all>] [--page <n>] [--page-size <n>]`
- `sonarqube user change-password --login <login> --password <password> [--previous-password <password>]`
- `sonarqube user update-login --login <login> --new-login <login>`
- `sonarqube user update-idp --login <login> --provider <provider> [--external-identity <identity>]`

## group

- `sonarqube group search [--query <text>] [--fields <fields>] [--managed <true|false>] [--page <n>] [--page-size <n>]`
- `sonarqube group create --group <groupName> [--description <text>]`
- `sonarqube group update --group <groupName> [--name <newName>] [--description <text>]`
- `sonarqube group delete --group <groupName>`
- `sonarqube group users --group <groupName> [--query <text>] [--selected <selected|deselected|all>] [--page <n>] [--page-size <n>]`
- `sonarqube group add-user --group <groupName> --login <login>`
- `sonarqube group remove-user --group <groupName> --login <login>`

## permission

- `sonarqube permission add-group --group <groupName> --permission <permission> [--project <projectNameOrKey>] [--project-id <id>]`
- `sonarqube permission remove-group --group <groupName> --permission <permission> [--project <projectNameOrKey>] [--project-id <id>]`
- `sonarqube permission add-user --login <login> --permission <permission> [--project <projectNameOrKey>] [--project-id <id>]`
- `sonarqube permission remove-user --login <login> --permission <permission> [--project <projectNameOrKey>] [--project-id <id>]`
- `sonarqube permission list-templates [--query <text>] [--page <n>] [--page-size <n>]`
- `sonarqube permission create-template --name <templateName> [--description <text>] [--project-key-pattern <pattern>]`
- `sonarqube permission update-template --template-id <id> [--name <templateName>] [--description <text>] [--project-key-pattern <pattern>]`
- `sonarqube permission delete-template [--template <templateName>] [--template-id <id>]`
- `sonarqube permission set-default-template [--qualifier <qualifier>] [--template <templateName>] [--template-id <id>]`
- `sonarqube permission apply-template [--project <projectNameOrKey>] [--project-id <id>] [--template <templateName>] [--template-id <id>]`
- `sonarqube permission bulk-apply-template [--template <templateName>] [--template-id <id>] [--analyzed-before <date>] [--on-provisioned-only <true|false>] [--projects <projectNamesOrKeys>] [--query <text>] [--qualifiers <types>]`
- `sonarqube permission add-group-to-template --group <groupName> --permission <permission> [--template <templateName>] [--template-id <id>]`
- `sonarqube permission remove-group-from-template --group <groupName> --permission <permission> [--template <templateName>] [--template-id <id>]`
- `sonarqube permission add-user-to-template --login <login> --permission <permission> [--template <templateName>] [--template-id <id>]`
- `sonarqube permission remove-user-from-template --login <login> --permission <permission> [--template <templateName>] [--template-id <id>]`
- `sonarqube permission add-project-creator-to-template --permission <permission> [--template <templateName>] [--template-id <id>]`
- `sonarqube permission remove-project-creator-from-template --permission <permission> [--template <templateName>] [--template-id <id>]`

## system

- `sonarqube system ping`
- `sonarqube system status`
- `sonarqube system health`
- `sonarqube system info`
- `sonarqube system logs [--name <access|app|ce|deprecation|es|web>]`
- `sonarqube system upgrades`
- `sonarqube system db-migration-status`
- `sonarqube system migrate-db`
- `sonarqube system restart`
- `sonarqube system change-log-level --level <level>`

## webhook

- `sonarqube webhook list [--project <projectNameOrKey>]`
- `sonarqube webhook create [--project <projectNameOrKey>] --name <name> --url <url> [--secret <secret>]`
- `sonarqube webhook update [--project <projectNameOrKey>] --webhook <nameOrId> --name <name> --url <url> [--secret <secret>]`
- `sonarqube webhook delete [--project <projectNameOrKey>] --webhook <nameOrId>`
- `sonarqube webhook deliveries [--project <projectNameOrKey>] [--ce-task-id <taskId>] [--webhook <nameOrId>] [--page <n>] [--page-size <n>]`
- `sonarqube webhook delivery --delivery-id <deliveryId>`

## alm-integration

- `sonarqube alm-integration import-azure-project [--setting <settingKey>] --project-name <name> --repository-name <name> [--new-code-type <type>] [--new-code-value <value>]`
- `sonarqube alm-integration import-bitbucketcloud-repo [--setting <settingKey>] --repository-slug <slug> [--new-code-type <type>] [--new-code-value <value>]`
- `sonarqube alm-integration import-bitbucketserver-project [--setting <settingKey>] --project-key <projectKey> --repository-slug <slug> [--new-code-type <type>] [--new-code-value <value>]`
- `sonarqube alm-integration import-github-project [--setting <settingKey>] --repository-key <repositoryKey> [--new-code-type <type>] [--new-code-value <value>]`
- `sonarqube alm-integration import-gitlab-project [--setting <settingKey>] --gitlab-project-id <id> [--new-code-type <type>] [--new-code-value <value>]`
- `sonarqube alm-integration list-azure-projects --setting <settingKey>`
- `sonarqube alm-integration list-bitbucketserver-projects --setting <settingKey> [--start <n>] [--page-size <n>]`
- `sonarqube alm-integration search-azure-repos --setting <settingKey> [--project-name <name>] [--search-query <text>]`
- `sonarqube alm-integration search-bitbucketcloud-repos --setting <settingKey> [--repository-name <name>] [--page <n>] [--page-size <n>]`
- `sonarqube alm-integration search-bitbucketserver-repos --setting <settingKey> [--project-name <name>] [--repository-name <name>] [--start <n>] [--page-size <n>]`
- `sonarqube alm-integration search-gitlab-repos --setting <settingKey> [--project-name <name>] [--page <n>] [--page-size <n>]`
- `sonarqube alm-integration set-pat [--setting <settingKey>] --pat <token> [--username <login>]`

## alm-setting

- `sonarqube alm-setting list [--project <projectNameOrKey>]`
- `sonarqube alm-setting list-definitions`
- `sonarqube alm-setting validate --setting <settingKey>`
- `sonarqube alm-setting count-binding --setting <settingKey>`
- `sonarqube alm-setting get-binding --project <projectNameOrKey>`
- `sonarqube alm-setting delete-binding --project <projectNameOrKey>`
- `sonarqube alm-setting delete --setting <settingKey>`
- `sonarqube alm-setting create-azure --setting <settingKey> --pat <token> --url <url>`
- `sonarqube alm-setting update-azure --setting <settingKey> [--new-setting <settingKey>] [--pat <token>] --url <url>`
- `sonarqube alm-setting set-azure-binding --setting <settingKey> --project <projectNameOrKey> --project-name <name> --repository-name <name> --monorepo <true|false> [--inline-annotations-enabled <true|false>]`
- `sonarqube alm-setting create-bitbucket --setting <settingKey> --pat <token> --url <url>`
- `sonarqube alm-setting update-bitbucket --setting <settingKey> [--new-setting <settingKey>] [--pat <token>] --url <url>`
- `sonarqube alm-setting set-bitbucket-binding --setting <settingKey> --project <projectNameOrKey> --repository <repository> --slug <slug> --monorepo <true|false>`
- `sonarqube alm-setting create-bitbucketcloud --setting <settingKey> --client-id <id> --client-secret <secret> --workspace <workspace>`
- `sonarqube alm-setting update-bitbucketcloud --setting <settingKey> [--new-setting <settingKey>] --client-id <id> --client-secret <secret> --workspace <workspace>`
- `sonarqube alm-setting set-bitbucketcloud-binding --setting <settingKey> --project <projectNameOrKey> --repository <repository> --monorepo <true|false>`
- `sonarqube alm-setting create-github --setting <settingKey> --app-id <id> --client-id <id> --client-secret <secret> --private-key <pem> --url <url> [--webhook-secret <secret>]`
- `sonarqube alm-setting update-github --setting <settingKey> [--new-setting <settingKey>] --app-id <id> --client-id <id> --client-secret <secret> --private-key <pem> --url <url> [--webhook-secret <secret>]`
- `sonarqube alm-setting set-github-binding --setting <settingKey> --project <projectNameOrKey> --repository <repository> --monorepo <true|false> [--summary-comment-enabled <true|false>]`
- `sonarqube alm-setting create-gitlab --setting <settingKey> --pat <token> --url <url>`
- `sonarqube alm-setting update-gitlab --setting <settingKey> [--new-setting <settingKey>] [--pat <token>] --url <url>`
- `sonarqube alm-setting set-gitlab-binding --setting <settingKey> --project <projectNameOrKey> --repository <repository> --monorepo <true|false>`

## runtime

- `sonarqube runtime version`
- `sonarqube runtime doctor`
