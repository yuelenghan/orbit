#!/usr/bin/env node
import { runAlmIntegrationCommand } from './commands/alm-integration.js';
import { runAlmSettingCommand } from './commands/alm-setting.js';
import { runAnalysisCommand } from './commands/analysis.js';
import { runConfigCommand } from './commands/config.js';
import { runGroupCommand } from './commands/group.js';
import { runHotspotCommand } from './commands/hotspot.js';
import { runIssueCommand } from './commands/issue.js';
import { runMetricCommand } from './commands/metric.js';
import { runNewCodeCommand } from './commands/new-code.js';
import { runPermissionCommand } from './commands/permission.js';
import { runProjectBranchCommand } from './commands/project-branch.js';
import { runProjectLinkCommand } from './commands/project-link.js';
import { runProjectPullRequestCommand } from './commands/project-pull-request.js';
import { runProjectTagCommand } from './commands/project-tag.js';
import { runProjectCommand } from './commands/project.js';
import { runQualityGateCommand } from './commands/quality-gate.js';
import { runQualityProfileCommand } from './commands/quality-profile.js';
import { runRuleCommand } from './commands/rule.js';
import { runRuntimeCommand } from './commands/runtime.js';
import { runSettingCommand } from './commands/setting.js';
import { runSystemCommand } from './commands/system.js';
import { runUserCommand } from './commands/user.js';
import { runWebhookCommand } from './commands/webhook.js';
import { loadConfig } from './config/env.js';
import { CliError } from './lib/errors.js';
import { printError, printSuccess } from './lib/output.js';
import { createSonarQubeClient } from './sonarqube/client.js';
import { createAlmIntegrationService } from './services/alm-integration-service.js';
import { createAlmSettingService } from './services/alm-setting-service.js';
import { createAnalysisService } from './services/analysis-service.js';
import { createGroupService } from './services/group-service.js';
import { createHotspotService } from './services/hotspot-service.js';
import { createIssueService } from './services/issue-service.js';
import { createMetricService } from './services/metric-service.js';
import { createNewCodeService } from './services/new-code-service.js';
import { createPermissionService } from './services/permission-service.js';
import { createProjectBranchService } from './services/project-branch-service.js';
import { createProjectLinkService } from './services/project-link-service.js';
import { createProjectPullRequestService } from './services/project-pull-request-service.js';
import { createProjectTagService } from './services/project-tag-service.js';
import { createProjectService } from './services/project-service.js';
import { createQualityGateService } from './services/quality-gate-service.js';
import { createQualityProfileService } from './services/quality-profile-service.js';
import { createRuleService } from './services/rule-service.js';
import { createSettingService } from './services/setting-service.js';
import { createSystemService } from './services/system-service.js';
import { createUserService } from './services/user-service.js';
import { createWebhookService } from './services/webhook-service.js';
const HELP_TOKENS = new Set(['--help', '-h']);
const GROUP_DESCRIPTIONS = [
    ['config', 'Local config commands'],
    ['project', 'Project read and administration commands'],
    ['project-branch', 'Project branch governance commands'],
    ['project-link', 'Project link governance commands'],
    ['project-pull-request', 'Project pull request governance commands'],
    ['project-tag', 'Project tag governance commands'],
    ['issue', 'Issue read and governance commands'],
    ['quality-gate', 'Quality gate commands'],
    ['quality-profile', 'Quality profile commands'],
    ['new-code', 'New code definition commands'],
    ['setting', 'Quality setting commands'],
    ['analysis', 'Analysis and scan result commands'],
    ['metric', 'Metric reference commands'],
    ['rule', 'Rule reference commands'],
    ['hotspot', 'Security hotspot commands'],
    ['user', 'User administration commands'],
    ['group', 'User group administration commands'],
    ['permission', 'Permission template and assignment commands'],
    ['system', 'System administration commands'],
    ['webhook', 'Webhook administration commands'],
    ['alm-integration', 'ALM import and repository discovery commands'],
    ['alm-setting', 'ALM setting and binding commands'],
    ['runtime', 'Runtime diagnostics'],
];
const GROUP_PADDING = Math.max(...GROUP_DESCRIPTIONS.map(([name]) => name.length)) + 2;
const HELP_OUTPUT = [
    'sonarqube-cli',
    '',
    'Usage:',
    '  sonarqube <command-group> <command> [options]',
    '',
    'Command groups:',
    ...GROUP_DESCRIPTIONS.map(([name, description]) => `  ${name.padEnd(GROUP_PADDING)}${description}`),
].join('\n');
const GROUP_HELP = {
    config: ['sonarqube config <action> [options]', '', 'Actions:', '  set    Store base URL and token locally', '  get    Show the stored base URL and token status', '  clear  Remove the stored config'].join('\n'),
    project: ['sonarqube project <action> [options]', '', 'Actions:', '  search                Search projects by visible name or key', '  get                   Get one project by visible name or key', '  admin-search          Search administrative projects through api/projects/search', '  create                Create a project', '  delete                Delete a project', '  bulk-delete           Bulk delete projects', '  update-key            Rename a project key', '  update-visibility     Change project visibility', '  export-findings       Export findings for a project branch or PR', '  license-usage         Show project license usage', '  ai-code-status        Show whether a project contains AI code', '  set-ai-code-status    Update the AI-code flag for a project'].join('\n'),
    'project-branch': ['sonarqube project-branch <action> [options]', '', 'Actions:', '  list                             List project branches', '  delete                           Delete a non-main branch', '  rename                           Rename the main branch', '  set-automatic-deletion-protection  Protect or unprotect a branch from auto deletion', '  set-main                         Set a new main branch'].join('\n'),
    'project-link': ['sonarqube project-link <action> [options]', '', 'Actions:', '  list    List project links', '  create  Create a project link', '  delete  Delete a project link by visible name or id'].join('\n'),
    'project-pull-request': ['sonarqube project-pull-request <action> [options]', '', 'Actions:', '  list    List project pull requests', '  delete  Delete one project pull request'].join('\n'),
    'project-tag': ['sonarqube project-tag <action> [options]', '', 'Actions:', '  search  Search available project tags', '  set     Replace the tags on a project'].join('\n'),
    issue: ['sonarqube issue <action> [options]', '', 'Actions:', '  search               Search issues, including one project branch or pull request', '  get                  Get one issue by key', '  assign               Assign an issue', '  add-comment          Add a comment to an issue', '  accept-risk          Accept issue risk', '  mark-false-positive  Mark an issue as false positive', '  reopen               Reopen an issue', '  change-status        Change issue status', '  set-severity         Change issue severity', '  set-type             Change issue type'].join('\n'),
    'quality-gate': ['sonarqube quality-gate <action> [options]', '', 'Actions:', '  list    List available quality gates', '  show    Show one quality gate by name', '  get     Read the selected quality gate for a project, branch, or pull request', '  select  Select a quality gate for a project'].join('\n'),
    'quality-profile': ['sonarqube quality-profile <action> [options]', '', 'Actions:', '  search                         Search quality profiles', '  create                         Create a quality profile', '  copy                           Copy a quality profile', '  rename                         Rename a quality profile', '  delete                         Delete a quality profile', '  backup                         Export a quality profile as XML', '  export                         Export the default or named quality profile', '  restore                        Restore a quality profile from XML', '  importers                      List supported importers', '  exporters                      List supported exporters', '  inheritance                    Show profile inheritance', '  changelog                      Show profile change history', '  projects                       List projects bound to a profile', '  add-project                    Bind a project to a profile', '  remove-project                 Unbind a project from a profile', '  set-default                    Set a profile as the default', '  change-parent                  Change or clear a profile parent', '  activate-rule                  Activate one rule on a profile', '  activate-rules                 Bulk activate rules on a profile', '  deactivate-rule                Deactivate one rule on a profile', '  deactivate-rules               Bulk deactivate rules on a profile'].join('\n'),
    'new-code': ['sonarqube new-code <action> [options]', '', 'Actions:', '  list    List new-code definitions for all branches in a project', '  show    Show the effective new-code definition', '  set     Set a new-code definition', '  unset   Unset a new-code definition'].join('\n'),
    setting: ['sonarqube setting <action> [options]', '', 'Actions:', '  definitions  List setting definitions', '  values       List setting values', '  set          Update a setting value', '  reset        Reset a setting value'].join('\n'),
    analysis: ['sonarqube analysis <action> [options]', '', 'Actions:', '  result           Get the latest scan summary for a project', '  status           Get the latest quality gate status for a project', '  background-task  Get one compute-engine task by id'].join('\n'),
    metric: ['sonarqube metric <action> [options]', '', 'Actions:', '  search  List metrics with pagination', '  types   List metric types'].join('\n'),
    rule: ['sonarqube rule <action> [options]', '', 'Actions:', '  search        Search rules', '  get           Get one rule by key', '  repositories  List rule repositories', '  tags          List rule tags'].join('\n'),
    hotspot: ['sonarqube hotspot <action> [options]', '', 'Actions:', '  search  Search hotspots for one project', '  get     Get one hotspot by key'].join('\n'),
    user: ['sonarqube user <action> [options]', '', 'Actions:', '  search             Search users', '  create             Create a user', '  update             Update a user', '  deactivate         Deactivate a user', '  anonymize          Anonymize a user', '  groups             List a user\'s groups', '  change-password    Change a user password', '  update-login       Rename a user login', '  update-idp         Migrate a user to another identity provider'].join('\n'),
    group: ['sonarqube group <action> [options]', '', 'Actions:', '  search        Search user groups', '  create        Create a user group', '  update        Update a user group', '  delete        Delete a user group', '  users         List users in a group', '  add-user      Add a user to a group', '  remove-user   Remove a user from a group'].join('\n'),
    permission: ['sonarqube permission <action> [options]', '', 'Actions:', '  add-group                           Grant a permission to a group', '  remove-group                        Revoke a permission from a group', '  add-user                            Grant a permission to a user', '  remove-user                         Revoke a permission from a user', '  list-templates                      List permission templates', '  create-template                     Create a permission template', '  update-template                     Update a permission template', '  delete-template                     Delete a permission template', '  set-default-template                Set a default permission template', '  apply-template                      Apply one permission template to one project', '  bulk-apply-template                 Apply one permission template to many projects', '  add-group-to-template               Grant a template permission to a group', '  remove-group-from-template          Revoke a template permission from a group', '  add-user-to-template                Grant a template permission to a user', '  remove-user-from-template           Revoke a template permission from a user', '  add-project-creator-to-template     Grant project-creator permission in a template', '  remove-project-creator-from-template  Revoke project-creator permission in a template'].join('\n'),
    system: ['sonarqube system <action> [options]', '', 'Actions:', '  ping                 Ping the server', '  status               Show system status', '  health               Show system health', '  info                 Show system information', '  logs                 Show system logs', '  upgrades             Show available upgrades', '  db-migration-status  Show database migration status', '  migrate-db           Trigger a database migration', '  restart              Restart SonarQube', '  change-log-level     Change the live log level'].join('\n'),
    webhook: ['sonarqube webhook <action> [options]', '', 'Actions:', '  list         List global or project webhooks', '  create       Create a webhook', '  update       Update a webhook', '  delete       Delete a webhook', '  deliveries   List recent deliveries', '  delivery     Show one delivery by id'].join('\n'),
    'alm-integration': ['sonarqube alm-integration <action> [options]', '', 'Actions:', '  import-azure-project             Import an Azure DevOps project', '  import-bitbucketcloud-repo       Import a Bitbucket Cloud repository', '  import-bitbucketserver-project   Import a Bitbucket Server repository', '  import-github-project            Import a GitHub repository', '  import-gitlab-project            Import a GitLab project', '  list-azure-projects              List Azure projects', '  list-bitbucketserver-projects    List Bitbucket Server projects', '  search-azure-repos               Search Azure repositories', '  search-bitbucketcloud-repos      Search Bitbucket Cloud repositories', '  search-bitbucketserver-repos     Search Bitbucket Server repositories', '  search-gitlab-repos              Search GitLab repositories', '  set-pat                          Store an ALM personal access token'].join('\n'),
    'alm-setting': ['sonarqube alm-setting <action> [options]', '', 'Actions:', '  list                          List ALM settings', '  list-definitions              List ALM setting definitions', '  validate                      Validate an ALM setting', '  count-binding                 Count bound projects for a setting', '  get-binding                   Show the ALM binding for a project', '  delete-binding                Delete the ALM binding for a project', '  delete                        Delete an ALM setting', '  create-azure                  Create an Azure setting', '  update-azure                  Update an Azure setting', '  set-azure-binding             Bind a project to Azure', '  create-bitbucket              Create a Bitbucket Server/Data Center setting', '  update-bitbucket              Update a Bitbucket Server/Data Center setting', '  set-bitbucket-binding         Bind a project to Bitbucket Server/Data Center', '  create-bitbucketcloud         Create a Bitbucket Cloud setting', '  update-bitbucketcloud         Update a Bitbucket Cloud setting', '  set-bitbucketcloud-binding    Bind a project to Bitbucket Cloud', '  create-github                 Create a GitHub setting', '  update-github                 Update a GitHub setting', '  set-github-binding            Bind a project to GitHub', '  create-gitlab                 Create a GitLab setting', '  update-gitlab                 Update a GitLab setting', '  set-gitlab-binding            Bind a project to GitLab'].join('\n'),
    runtime: ['sonarqube runtime <action> [options]', '', 'Actions:', '  version  Show packaged runtime version information', '  doctor   Show packaged runtime and config diagnostics'].join('\n'),
};
export const ACTION_HELP = {
    config: {
        set: 'sonarqube config set --base-url <URL> --token <TOKEN>',
        get: 'sonarqube config get',
        clear: 'sonarqube config clear',
    },
    project: {
        search: 'sonarqube project search [--query <text>] [--qualifier <type>] [--page <n>] [--page-size <n>]',
        get: 'sonarqube project get --project <projectNameOrKey>',
        'admin-search': 'sonarqube project admin-search [--query <text>] [--analyzed-before <date>] [--on-provisioned-only <true|false>] [--project-keys <projectNamesOrKeys>] [--projects <projectNamesOrKeys>] [--qualifier <type>] [--page <n>] [--page-size <n>]',
        create: 'sonarqube project create --project <projectKey> --name <projectName> [--main-branch <branch>] [--visibility <public|private>] [--new-code-type <type>] [--new-code-value <value>]',
        delete: 'sonarqube project delete --project <projectNameOrKey>',
        'bulk-delete': 'sonarqube project bulk-delete [--analyzed-before <date>] [--on-provisioned-only <true|false>] [--projects <projectNamesOrKeys>] [--query <text>] [--qualifier <type>]',
        'update-key': 'sonarqube project update-key --from <projectNameOrKey> --to <projectKey>',
        'update-visibility': 'sonarqube project update-visibility --project <projectNameOrKey> --visibility <public|private>',
        'export-findings': 'sonarqube project export-findings --project <projectNameOrKey> [--branch <branch>] [--pull-request <key>]',
        'license-usage': 'sonarqube project license-usage',
        'ai-code-status': 'sonarqube project ai-code-status --project <projectNameOrKey>',
        'set-ai-code-status': 'sonarqube project set-ai-code-status --project <projectNameOrKey> --contains-ai-code <true|false>',
    },
    'project-branch': {
        list: 'sonarqube project-branch list --project <projectNameOrKey>',
        delete: 'sonarqube project-branch delete --project <projectNameOrKey> --branch <branch>',
        rename: 'sonarqube project-branch rename --project <projectNameOrKey> --name <branchName>',
        'set-automatic-deletion-protection': 'sonarqube project-branch set-automatic-deletion-protection --project <projectNameOrKey> --branch <branch> --value <true|false>',
        'set-main': 'sonarqube project-branch set-main --project <projectNameOrKey> --branch <branch>',
    },
    'project-link': {
        list: 'sonarqube project-link list --project <projectNameOrKey>',
        create: 'sonarqube project-link create --project <projectNameOrKey> --name <name> --url <url>',
        delete: 'sonarqube project-link delete --project <projectNameOrKey> --link <nameOrId>',
    },
    'project-pull-request': {
        list: 'sonarqube project-pull-request list --project <projectNameOrKey>',
        delete: 'sonarqube project-pull-request delete --project <projectNameOrKey> --pull-request <key>',
    },
    'project-tag': {
        search: 'sonarqube project-tag search [--query <text>] [--page <n>] [--page-size <n>]',
        set: 'sonarqube project-tag set --project <projectNameOrKey> --tags <commaSeparatedTags>',
    },
    issue: {
        search: 'sonarqube issue search [--projects <projectNamesOrKeys>] [--assignees <logins>] [--statuses <statuses>] [--severities <levels>] [--types <types>] [--resolved <true|false>] [--query <text>] [--branch <branch> | --pull-request <key>] [--page <n>] [--page-size <n>]',
        get: 'sonarqube issue get --key <issueKey>',
        assign: 'sonarqube issue assign --key <issueKey> --assignee <login>',
        'add-comment': 'sonarqube issue add-comment --key <issueKey> --text <comment>',
        'accept-risk': 'sonarqube issue accept-risk --key <issueKey> [--comment <text>]',
        'mark-false-positive': 'sonarqube issue mark-false-positive --key <issueKey> [--comment <text>]',
        reopen: 'sonarqube issue reopen --key <issueKey> [--comment <text>]',
        'change-status': 'sonarqube issue change-status --key <issueKey> --status <status> [--comment <text>]',
        'set-severity': 'sonarqube issue set-severity --key <issueKey> --severity <severity>',
        'set-type': 'sonarqube issue set-type --key <issueKey> --type <type>',
    },
    'quality-gate': {
        list: 'sonarqube quality-gate list',
        show: 'sonarqube quality-gate show --name <gateName>',
        get: 'sonarqube quality-gate get --project <projectNameOrKey> [--branch <branch> | --pull-request <key>]',
        select: 'sonarqube quality-gate select --project <projectNameOrKey> --name <gateName>',
    },
    'quality-profile': {
        search: 'sonarqube quality-profile search [--defaults <true|false>] [--language <language>] [--project <projectNameOrKey>] [--profile <profileNameOrKey>]',
        create: 'sonarqube quality-profile create --language <language> --name <profileName>',
        copy: 'sonarqube quality-profile copy --from <profileNameOrKey> [--language <language>] --to-name <profileName>',
        rename: 'sonarqube quality-profile rename --profile <profileNameOrKey> [--language <language>] --name <profileName>',
        delete: 'sonarqube quality-profile delete --profile <profileNameOrKey> [--language <language>]',
        backup: 'sonarqube quality-profile backup --profile <profileNameOrKey> [--language <language>]',
        export: 'sonarqube quality-profile export [--profile <profileNameOrKey>] [--language <language>]',
        restore: 'sonarqube quality-profile restore --file <backupXmlPath>',
        importers: 'sonarqube quality-profile importers',
        exporters: 'sonarqube quality-profile exporters',
        inheritance: 'sonarqube quality-profile inheritance --profile <profileNameOrKey> [--language <language>]',
        changelog: 'sonarqube quality-profile changelog --profile <profileNameOrKey> [--language <language>] [--page <n>] [--page-size <n>] [--filter-mode <mode>] [--since <date>] [--to <date>]',
        projects: 'sonarqube quality-profile projects --profile <profileNameOrKey> [--language <language>] [--query <text>] [--selected <selected|deselected|all>] [--page <n>] [--page-size <n>]',
        'add-project': 'sonarqube quality-profile add-project --profile <profileNameOrKey> [--language <language>] --project <projectNameOrKey>',
        'remove-project': 'sonarqube quality-profile remove-project --profile <profileNameOrKey> [--language <language>] --project <projectNameOrKey>',
        'set-default': 'sonarqube quality-profile set-default --profile <profileNameOrKey> [--language <language>]',
        'change-parent': 'sonarqube quality-profile change-parent --profile <profileNameOrKey> [--language <language>] [--parent-profile <profileNameOrKey>]',
        'activate-rule': 'sonarqube quality-profile activate-rule --profile <profileNameOrKey> [--language <language>] --rule <ruleKey> [--severity <severity>] [--impacts <impacts>] [--params <key=value;...>] [--prioritized <true|false>] [--reset <true|false>]',
        'activate-rules': 'sonarqube quality-profile activate-rules --target-profile <profileNameOrKey> [--language <language>] [--profile <profileNameOrKey>] [--activation <state>] [--active-impact-severities <levels>] [--active-severities <levels>] [--asc <true|false>] [--available-since <date>] [--clean-code-attribute-categories <categories>] [--cwe <values>] [--impact-severities <levels>] [--impact-software-qualities <qualities>] [--inheritance <values>] [--is-template <true|false>] [--languages <languages>] [--owasp-mobile-top10-2024 <values>] [--owasp-top10 <values>] [--owasp-top10-2021 <values>] [--prioritized <true|false>] [--query <text>] [--repositories <repos>] [--rule-key <ruleKey>] [--sort <field>] [--sans-top25 <values>] [--severities <levels>] [--sonarsource-security <values>] [--statuses <statuses>] [--tags <tags>] [--target-severity <severity>] [--template-key <ruleKey>] [--types <types>]',
        'deactivate-rule': 'sonarqube quality-profile deactivate-rule --profile <profileNameOrKey> [--language <language>] --rule <ruleKey>',
        'deactivate-rules': 'sonarqube quality-profile deactivate-rules --target-profile <profileNameOrKey> [--language <language>] [--profile <profileNameOrKey>] [--activation <state>] [--active-impact-severities <levels>] [--active-severities <levels>] [--asc <true|false>] [--available-since <date>] [--clean-code-attribute-categories <categories>] [--cwe <values>] [--impact-severities <levels>] [--impact-software-qualities <qualities>] [--inheritance <values>] [--is-template <true|false>] [--languages <languages>] [--owasp-mobile-top10-2024 <values>] [--owasp-top10 <values>] [--owasp-top10-2021 <values>] [--query <text>] [--repositories <repos>] [--rule-key <ruleKey>] [--sort <field>] [--sans-top25 <values>] [--severities <levels>] [--sonarsource-security <values>] [--statuses <statuses>] [--tags <tags>] [--template-key <ruleKey>] [--types <types>]',
    },
    'new-code': {
        list: 'sonarqube new-code list --project <projectNameOrKey>',
        show: 'sonarqube new-code show [--project <projectNameOrKey>] [--branch <branch>]',
        set: 'sonarqube new-code set [--project <projectNameOrKey>] [--branch <branch>] --type <type> [--value <value>]',
        unset: 'sonarqube new-code unset [--project <projectNameOrKey>] [--branch <branch>]',
    },
    setting: {
        definitions: 'sonarqube setting definitions [--project <projectNameOrKey>] [--component <componentKey>]',
        values: 'sonarqube setting values [--project <projectNameOrKey>] [--component <componentKey>] [--keys <commaSeparatedKeys>]',
        set: 'sonarqube setting set [--project <projectNameOrKey>] [--component <componentKey>] --key <settingKey> [--value <value>] [--values <commaSeparatedValues>] [--field-values <json>]',
        reset: 'sonarqube setting reset [--project <projectNameOrKey>] [--component <componentKey>] --keys <commaSeparatedKeys>',
    },
    analysis: {
        result: 'sonarqube analysis result --project <projectNameOrKey>',
        status: 'sonarqube analysis status --project <projectNameOrKey>',
        'background-task': 'sonarqube analysis background-task --id <taskId>',
    },
    metric: {
        search: 'sonarqube metric search [--page <n>] [--page-size <n>]',
        types: 'sonarqube metric types',
    },
    rule: {
        search: 'sonarqube rule search [--query <text>] [--languages <langs>] [--repositories <repos>] [--tags <tags>] [--severities <levels>] [--types <types>] [--statuses <statuses>] [--page <n>] [--page-size <n>]',
        get: 'sonarqube rule get --key <ruleKey>',
        repositories: 'sonarqube rule repositories [--language <language>] [--query <text>]',
        tags: 'sonarqube rule tags [--query <text>] [--page-size <n>]',
    },
    hotspot: {
        search: 'sonarqube hotspot search --project <projectNameOrKey> [--branch <branch>] [--status <status>] [--resolution <resolution>] [--only-mine <true|false>] [--page <n>] [--page-size <n>]',
        get: 'sonarqube hotspot get --key <hotspotKey>',
    },
    user: {
        search: 'sonarqube user search [--query <text>] [--deactivated <true|false>] [--external-identity <identity>] [--managed <true|false>] [--last-connected-after <date>] [--last-connected-before <date>] [--sl-last-connected-after <date>] [--sl-last-connected-before <date>] [--page <n>] [--page-size <n>]',
        create: 'sonarqube user create --login <login> --name <name> [--email <email>] [--local <true|false>] [--password <password>] [--scm-account <account>]',
        update: 'sonarqube user update --login <login> [--name <name>] [--email <email>] [--scm-account <account>]',
        deactivate: 'sonarqube user deactivate --login <login> [--anonymize <true|false>]',
        anonymize: 'sonarqube user anonymize --login <login>',
        groups: 'sonarqube user groups --login <login> [--query <text>] [--selected <selected|deselected|all>] [--page <n>] [--page-size <n>]',
        'change-password': 'sonarqube user change-password --login <login> --password <password> [--previous-password <password>]',
        'update-login': 'sonarqube user update-login --login <login> --new-login <login>',
        'update-idp': 'sonarqube user update-idp --login <login> --provider <provider> [--external-identity <identity>]',
    },
    group: {
        search: 'sonarqube group search [--query <text>] [--fields <fields>] [--managed <true|false>] [--page <n>] [--page-size <n>]',
        create: 'sonarqube group create --group <groupName> [--description <text>]',
        update: 'sonarqube group update --group <groupName> [--name <newName>] [--description <text>]',
        delete: 'sonarqube group delete --group <groupName>',
        users: 'sonarqube group users --group <groupName> [--query <text>] [--selected <selected|deselected|all>] [--page <n>] [--page-size <n>]',
        'add-user': 'sonarqube group add-user --group <groupName> --login <login>',
        'remove-user': 'sonarqube group remove-user --group <groupName> --login <login>',
    },
    permission: {
        'add-group': 'sonarqube permission add-group --group <groupName> --permission <permission> [--project <projectNameOrKey>] [--project-id <id>]',
        'remove-group': 'sonarqube permission remove-group --group <groupName> --permission <permission> [--project <projectNameOrKey>] [--project-id <id>]',
        'add-user': 'sonarqube permission add-user --login <login> --permission <permission> [--project <projectNameOrKey>] [--project-id <id>]',
        'remove-user': 'sonarqube permission remove-user --login <login> --permission <permission> [--project <projectNameOrKey>] [--project-id <id>]',
        'list-templates': 'sonarqube permission list-templates [--query <text>] [--page <n>] [--page-size <n>]',
        'create-template': 'sonarqube permission create-template --name <templateName> [--description <text>] [--project-key-pattern <pattern>]',
        'update-template': 'sonarqube permission update-template --template-id <id> [--name <templateName>] [--description <text>] [--project-key-pattern <pattern>]',
        'delete-template': 'sonarqube permission delete-template [--template <templateName>] [--template-id <id>]',
        'set-default-template': 'sonarqube permission set-default-template [--qualifier <qualifier>] [--template <templateName>] [--template-id <id>]',
        'apply-template': 'sonarqube permission apply-template [--project <projectNameOrKey>] [--project-id <id>] [--template <templateName>] [--template-id <id>]',
        'bulk-apply-template': 'sonarqube permission bulk-apply-template [--template <templateName>] [--template-id <id>] [--analyzed-before <date>] [--on-provisioned-only <true|false>] [--projects <projectNamesOrKeys>] [--query <text>] [--qualifiers <types>]',
        'add-group-to-template': 'sonarqube permission add-group-to-template --group <groupName> --permission <permission> [--template <templateName>] [--template-id <id>]',
        'remove-group-from-template': 'sonarqube permission remove-group-from-template --group <groupName> --permission <permission> [--template <templateName>] [--template-id <id>]',
        'add-user-to-template': 'sonarqube permission add-user-to-template --login <login> --permission <permission> [--template <templateName>] [--template-id <id>]',
        'remove-user-from-template': 'sonarqube permission remove-user-from-template --login <login> --permission <permission> [--template <templateName>] [--template-id <id>]',
        'add-project-creator-to-template': 'sonarqube permission add-project-creator-to-template --permission <permission> [--template <templateName>] [--template-id <id>]',
        'remove-project-creator-from-template': 'sonarqube permission remove-project-creator-from-template --permission <permission> [--template <templateName>] [--template-id <id>]',
    },
    system: {
        ping: 'sonarqube system ping',
        status: 'sonarqube system status',
        health: 'sonarqube system health',
        info: 'sonarqube system info',
        logs: 'sonarqube system logs [--name <access|app|ce|deprecation|es|web>]',
        upgrades: 'sonarqube system upgrades',
        'db-migration-status': 'sonarqube system db-migration-status',
        'migrate-db': 'sonarqube system migrate-db',
        restart: 'sonarqube system restart',
        'change-log-level': 'sonarqube system change-log-level --level <level>',
    },
    webhook: {
        list: 'sonarqube webhook list [--project <projectNameOrKey>]',
        create: 'sonarqube webhook create [--project <projectNameOrKey>] --name <name> --url <url> [--secret <secret>]',
        update: 'sonarqube webhook update [--project <projectNameOrKey>] --webhook <nameOrId> --name <name> --url <url> [--secret <secret>]',
        delete: 'sonarqube webhook delete [--project <projectNameOrKey>] --webhook <nameOrId>',
        deliveries: 'sonarqube webhook deliveries [--project <projectNameOrKey>] [--ce-task-id <taskId>] [--webhook <nameOrId>] [--page <n>] [--page-size <n>]',
        delivery: 'sonarqube webhook delivery --delivery-id <deliveryId>',
    },
    'alm-integration': {
        'import-azure-project': 'sonarqube alm-integration import-azure-project [--setting <settingKey>] --project-name <name> --repository-name <name> [--new-code-type <type>] [--new-code-value <value>]',
        'import-bitbucketcloud-repo': 'sonarqube alm-integration import-bitbucketcloud-repo [--setting <settingKey>] --repository-slug <slug> [--new-code-type <type>] [--new-code-value <value>]',
        'import-bitbucketserver-project': 'sonarqube alm-integration import-bitbucketserver-project [--setting <settingKey>] --project-key <projectKey> --repository-slug <slug> [--new-code-type <type>] [--new-code-value <value>]',
        'import-github-project': 'sonarqube alm-integration import-github-project [--setting <settingKey>] --repository-key <repositoryKey> [--new-code-type <type>] [--new-code-value <value>]',
        'import-gitlab-project': 'sonarqube alm-integration import-gitlab-project [--setting <settingKey>] --gitlab-project-id <id> [--new-code-type <type>] [--new-code-value <value>]',
        'list-azure-projects': 'sonarqube alm-integration list-azure-projects --setting <settingKey>',
        'list-bitbucketserver-projects': 'sonarqube alm-integration list-bitbucketserver-projects --setting <settingKey> [--start <n>] [--page-size <n>]',
        'search-azure-repos': 'sonarqube alm-integration search-azure-repos --setting <settingKey> [--project-name <name>] [--search-query <text>]',
        'search-bitbucketcloud-repos': 'sonarqube alm-integration search-bitbucketcloud-repos --setting <settingKey> [--repository-name <name>] [--page <n>] [--page-size <n>]',
        'search-bitbucketserver-repos': 'sonarqube alm-integration search-bitbucketserver-repos --setting <settingKey> [--project-name <name>] [--repository-name <name>] [--start <n>] [--page-size <n>]',
        'search-gitlab-repos': 'sonarqube alm-integration search-gitlab-repos --setting <settingKey> [--project-name <name>] [--page <n>] [--page-size <n>]',
        'set-pat': 'sonarqube alm-integration set-pat [--setting <settingKey>] --pat <token> [--username <login>]',
    },
    'alm-setting': {
        list: 'sonarqube alm-setting list [--project <projectNameOrKey>]',
        'list-definitions': 'sonarqube alm-setting list-definitions',
        validate: 'sonarqube alm-setting validate --setting <settingKey>',
        'count-binding': 'sonarqube alm-setting count-binding --setting <settingKey>',
        'get-binding': 'sonarqube alm-setting get-binding --project <projectNameOrKey>',
        'delete-binding': 'sonarqube alm-setting delete-binding --project <projectNameOrKey>',
        delete: 'sonarqube alm-setting delete --setting <settingKey>',
        'create-azure': 'sonarqube alm-setting create-azure --setting <settingKey> --pat <token> --url <url>',
        'update-azure': 'sonarqube alm-setting update-azure --setting <settingKey> [--new-setting <settingKey>] [--pat <token>] --url <url>',
        'set-azure-binding': 'sonarqube alm-setting set-azure-binding --setting <settingKey> --project <projectNameOrKey> --project-name <name> --repository-name <name> --monorepo <true|false> [--inline-annotations-enabled <true|false>]',
        'create-bitbucket': 'sonarqube alm-setting create-bitbucket --setting <settingKey> --pat <token> --url <url>',
        'update-bitbucket': 'sonarqube alm-setting update-bitbucket --setting <settingKey> [--new-setting <settingKey>] [--pat <token>] --url <url>',
        'set-bitbucket-binding': 'sonarqube alm-setting set-bitbucket-binding --setting <settingKey> --project <projectNameOrKey> --repository <repository> --slug <slug> --monorepo <true|false>',
        'create-bitbucketcloud': 'sonarqube alm-setting create-bitbucketcloud --setting <settingKey> --client-id <id> --client-secret <secret> --workspace <workspace>',
        'update-bitbucketcloud': 'sonarqube alm-setting update-bitbucketcloud --setting <settingKey> [--new-setting <settingKey>] --client-id <id> --client-secret <secret> --workspace <workspace>',
        'set-bitbucketcloud-binding': 'sonarqube alm-setting set-bitbucketcloud-binding --setting <settingKey> --project <projectNameOrKey> --repository <repository> --monorepo <true|false>',
        'create-github': 'sonarqube alm-setting create-github --setting <settingKey> --app-id <id> --client-id <id> --client-secret <secret> --private-key <pem> --url <url> [--webhook-secret <secret>]',
        'update-github': 'sonarqube alm-setting update-github --setting <settingKey> [--new-setting <settingKey>] --app-id <id> --client-id <id> --client-secret <secret> --private-key <pem> --url <url> [--webhook-secret <secret>]',
        'set-github-binding': 'sonarqube alm-setting set-github-binding --setting <settingKey> --project <projectNameOrKey> --repository <repository> --monorepo <true|false> [--summary-comment-enabled <true|false>]',
        'create-gitlab': 'sonarqube alm-setting create-gitlab --setting <settingKey> --pat <token> --url <url>',
        'update-gitlab': 'sonarqube alm-setting update-gitlab --setting <settingKey> [--new-setting <settingKey>] [--pat <token>] --url <url>',
        'set-gitlab-binding': 'sonarqube alm-setting set-gitlab-binding --setting <settingKey> --project <projectNameOrKey> --repository <repository> --monorepo <true|false>',
    },
    runtime: {
        version: 'sonarqube runtime version',
        doctor: 'sonarqube runtime doctor',
    },
};
const GROUP_RUNNERS = {
    config: {
        needsConfig: false,
        run: (argv) => runConfigCommand(argv),
    },
    runtime: {
        needsConfig: false,
        run: (argv) => runRuntimeCommand(argv),
    },
    project: {
        needsConfig: true,
        run: (argv, client) => runProjectCommand(argv, { projectService: createProjectService(client) }),
    },
    'project-branch': {
        needsConfig: true,
        run: (argv, client) => runProjectBranchCommand(argv, { projectBranchService: createProjectBranchService(client) }),
    },
    'project-link': {
        needsConfig: true,
        run: (argv, client) => runProjectLinkCommand(argv, { projectLinkService: createProjectLinkService(client) }),
    },
    'project-pull-request': {
        needsConfig: true,
        run: (argv, client) => runProjectPullRequestCommand(argv, { projectPullRequestService: createProjectPullRequestService(client) }),
    },
    'project-tag': {
        needsConfig: true,
        run: (argv, client) => runProjectTagCommand(argv, { projectTagService: createProjectTagService(client) }),
    },
    issue: {
        needsConfig: true,
        run: (argv, client) => runIssueCommand(argv, { issueService: createIssueService(client) }),
    },
    'quality-gate': {
        needsConfig: true,
        run: (argv, client) => runQualityGateCommand(argv, { qualityGateService: createQualityGateService(client) }),
    },
    'quality-profile': {
        needsConfig: true,
        run: (argv, client) => runQualityProfileCommand(argv, { qualityProfileService: createQualityProfileService(client) }),
    },
    'new-code': {
        needsConfig: true,
        run: (argv, client) => runNewCodeCommand(argv, { newCodeService: createNewCodeService(client) }),
    },
    setting: {
        needsConfig: true,
        run: (argv, client) => runSettingCommand(argv, { settingService: createSettingService(client) }),
    },
    analysis: {
        needsConfig: true,
        run: (argv, client) => runAnalysisCommand(argv, { analysisService: createAnalysisService(client) }),
    },
    metric: {
        needsConfig: true,
        run: (argv, client) => runMetricCommand(argv, { metricService: createMetricService(client) }),
    },
    rule: {
        needsConfig: true,
        run: (argv, client) => runRuleCommand(argv, { ruleService: createRuleService(client) }),
    },
    hotspot: {
        needsConfig: true,
        run: (argv, client) => runHotspotCommand(argv, { hotspotService: createHotspotService(client) }),
    },
    user: {
        needsConfig: true,
        run: (argv, client) => runUserCommand(argv, { userService: createUserService(client) }),
    },
    group: {
        needsConfig: true,
        run: (argv, client) => runGroupCommand(argv, { groupService: createGroupService(client) }),
    },
    permission: {
        needsConfig: true,
        run: (argv, client) => runPermissionCommand(argv, { permissionService: createPermissionService(client) }),
    },
    system: {
        needsConfig: true,
        run: (argv, client) => runSystemCommand(argv, { systemService: createSystemService(client) }),
    },
    webhook: {
        needsConfig: true,
        run: (argv, client) => runWebhookCommand(argv, { webhookService: createWebhookService(client) }),
    },
    'alm-integration': {
        needsConfig: true,
        run: (argv, client) => runAlmIntegrationCommand(argv, { almIntegrationService: createAlmIntegrationService(client) }),
    },
    'alm-setting': {
        needsConfig: true,
        run: (argv, client) => runAlmSettingCommand(argv, { almSettingService: createAlmSettingService(client) }),
    },
};
function isHelpToken(token) {
    return token !== undefined && HELP_TOKENS.has(token);
}
export async function runCli(argv) {
    try {
        const [group, ...commandArgv] = argv;
        if (!group || isHelpToken(group)) {
            process.stdout.write(`${HELP_OUTPUT}\n`);
            return;
        }
        if (isHelpToken(commandArgv[0])) {
            const help = GROUP_HELP[group];
            if (help) {
                process.stdout.write(`${help}\n`);
                return;
            }
        }
        if (isHelpToken(commandArgv[1])) {
            const help = ACTION_HELP[group]?.[commandArgv[0] ?? ''];
            if (help) {
                process.stdout.write(`${help}\n`);
                return;
            }
        }
        const groupRunner = GROUP_RUNNERS[group];
        if (!groupRunner) {
            throw new CliError('VALIDATION_ERROR', `unsupported command group: ${group}`);
        }
        if (!groupRunner.needsConfig) {
            printSuccess(await groupRunner.run(commandArgv));
            return;
        }
        const config = await loadConfig();
        const client = createSonarQubeClient(config);
        printSuccess(await groupRunner.run(commandArgv, client));
    }
    catch (error) {
        const cliError = error instanceof CliError ? error : new CliError('API_ERROR', error.message);
        printError({ code: cliError.code, message: cliError.message });
        process.exitCode = 1;
    }
}
if (process.argv[1]?.endsWith('cli.js')) {
    void runCli(process.argv.slice(2));
}
