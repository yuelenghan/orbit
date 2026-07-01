#!/usr/bin/env node

import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const GUIDED_CONFIG_SET_ACTION =
  'Ask the user in the conversation for SSC_URL and SSC_TOKEN, then run the packaged fortify config set command.'
const GUIDED_CONFIG_SET_AND_RETRY_ACTION =
  'Ask the user in the conversation for SSC_URL and SSC_TOKEN, then run the packaged fortify config set command and retry the original query.'
const CONFIG_INVALID_ACTION =
  'Check SSC_URL, SSC_TOKEN, SSC_DEFAULT_LIMIT, and SSC_DEFAULT_SEVERITY, or rerun fortify config set with corrected values.'
const SSC_ENDPOINT_NOT_FOUND_ACTION =
  'Check SSC_URL and rerun fortify config set with the correct SSC base URL before retrying.'
const READ_PREFIXES = [
  'count',
  'describe',
  'download',
  'export',
  'get',
  'help',
  'list',
  'show',
  'status',
  'version',
  'view',
]
const WRITE_PREFIXES = [
  'activate',
  'add',
  'apply',
  'copy',
  'create',
  'import',
  'install',
  'login',
  'publish',
  'run',
  'set',
  'start',
  'trigger',
  'update',
  'upload',
]
const DANGEROUS_PREFIXES = [
  'clear',
  'delete',
  'destroy',
  'logout',
  'purge',
  'remove',
  'reset',
  'restore',
  'revoke',
]
const HELP_TOKENS = new Set(['help', '--help', 'version', '--version'])
const MAIN_HELP_TEXT = [
  'Usage:',
  '  fortify --application-name <name> [--version latest] [--severity <list>] [--limit <n>] [--output json|text]',
  '  fortify query issues --application-name <name> [--version latest] [--severity <list>] [--limit <n>] [--output json|text]',
  '  fortify query projects --severity <list> [--output json|text]',
  '  fortify config get [--config <path>]',
  '  fortify config set --ssc-url <url> --ssc-token <token> [--default-limit <n>] [--default-severity <list>] [--insecure] [--config <path>]',
  '  fortify ssc -- <raw fcli ssc args...>',
  '  fortify fcli -- <raw fcli args...>',
].join('\n')
const CONFIG_HELP_TEXT = [
  'Usage:',
  '  fortify config get [--config <path>]',
  '  fortify config set --ssc-url <url> --ssc-token <token> [--default-limit <n>] [--default-severity <list>] [--insecure] [--config <path>]',
].join('\n')
const PROCESS_MAX_BUFFER = 1024 * 1024 * 128

class FortifyCliError extends Error {
  constructor(code, message, action) {
    super(message)
    this.name = 'FortifyCliError'
    this.code = code
    this.action = action
  }
}

class UsageError extends Error {}

function errorResult(code, message, action) {
  return { error: { code, message, action } }
}

function unsupportedPlatformError(system, machine) {
  return new FortifyCliError(
    'UNSUPPORTED_PLATFORM',
    `Published fortify.zip does not support ${system}/${machine}.`,
    'Use the packaged skill on macOS arm64, macOS x64, or Windows x64, or publish a build that supports the current platform runtime target.',
  )
}

function authFailedError() {
  return new FortifyCliError(
    'AUTH_FAILED',
    'SSC authentication failed.',
    'Check SSC_URL and SSC_TOKEN in ~/.config/fortify/config.json and retry the query.',
  )
}

function applicationNotFoundError() {
  return new FortifyCliError(
    'APPLICATION_NOT_FOUND',
    'Fortify SSC application was not found.',
    'Check the application name and confirm it exists in SSC.',
  )
}

function versionNotFoundError() {
  return new FortifyCliError(
    'VERSION_NOT_FOUND',
    'Fortify SSC application version was not found.',
    'Check the version name or use --version latest.',
  )
}

function sscRequestFailedError() {
  return new FortifyCliError(
    'SSC_REQUEST_FAILED',
    'Fortify SSC request failed.',
    'Retry the query and verify that SSC is reachable.',
  )
}

function sscEndpointNotFoundError() {
  return new FortifyCliError(
    'CONFIG_INVALID',
    'Fortify SSC API endpoint was not found.',
    SSC_ENDPOINT_NOT_FOUND_ACTION,
  )
}

function confirmationRequiredError() {
  return new FortifyCliError(
    'CONFIRMATION_REQUIRED',
    'Fortify command requires write confirmation.',
    'Re-run the packaged fortify command with --allow-write after confirming the command should modify Fortify state.',
  )
}

function dangerousConfirmationRequiredError() {
  return new FortifyCliError(
    'DANGEROUS_CONFIRMATION_REQUIRED',
    'Fortify command requires dangerous-operation confirmation.',
    'Re-run the packaged fortify command with --allow-dangerous only after confirming the command may delete, reset, or revoke Fortify state.',
  )
}

function projectRoot() {
  const configuredRoot = process.env.FORTIFY_SKILL_ROOT
  if (configuredRoot) {
    return configuredRoot
  }
  return path.resolve(__dirname, '..', '..')
}

function defaultConfigPath() {
  return path.join(os.homedir(), '.config', 'fortify', 'config.json')
}

function resolveConfigPath(value) {
  return value || defaultConfigPath()
}

function detectHostRuntime() {
  if (process.platform === 'darwin' && ['arm64', 'aarch64'].includes(process.arch)) {
    return {
      system: 'darwin',
      machine: process.arch,
      target: 'darwin-arm64',
      nodeBinName: 'node',
      javaBinName: 'java',
    }
  }
  if (process.platform === 'darwin' && ['x64'].includes(process.arch)) {
    return {
      system: 'darwin',
      machine: process.arch,
      target: 'darwin-x64',
      nodeBinName: 'node',
      javaBinName: 'java',
    }
  }
  if (process.platform === 'win32' && ['x64'].includes(process.arch)) {
    return {
      system: 'windows',
      machine: process.arch,
      target: 'win32-x64',
      nodeBinName: 'node.exe',
      javaBinName: 'java.exe',
    }
  }
  return {
    system: process.platform,
    machine: process.arch,
    target: null,
    nodeBinName: process.platform === 'win32' ? 'node.exe' : 'node',
    javaBinName: process.platform === 'win32' ? 'java.exe' : 'java',
  }
}

function resolveRuntimeLayout(skillRoot, runtimeTarget, javaBinName, nodeBinName) {
  const hostRuntime = detectHostRuntime()
  const resolvedTarget = runtimeTarget || hostRuntime.target || 'darwin-arm64'
  const resolvedJavaBinName = javaBinName || (resolvedTarget.startsWith('win32-') ? 'java.exe' : 'java')
  const resolvedNodeBinName = nodeBinName || (resolvedTarget.startsWith('win32-') ? 'node.exe' : 'node')
  const configuredFcliJar = process.env.FORTIFY_SKILL_FCLI_JAR
  const packagedFcliJar = path.join(skillRoot, 'app', 'lib', 'fcli.jar')
  const packagedJavaBin = path.join(
    skillRoot,
    'runtimes',
    resolvedTarget,
    'jre',
    'bin',
    resolvedJavaBinName,
  )
  const configuredJavaRuntime = process.env.FORTIFY_SKILL_JAVA_RUNTIME
  return {
    skillRoot,
    clientScript: path.join(skillRoot, 'app', 'dist', 'cli.js'),
    fcliJar: configuredFcliJar || packagedFcliJar,
    fcliJarMode: configuredFcliJar ? process.env.FORTIFY_FCLI_MODE || 'configured' : 'packaged',
    packagedFcliJar,
    javaBin: configuredJavaRuntime || packagedJavaBin,
    javaRuntimeMode: configuredJavaRuntime
      ? process.env.FORTIFY_JAVA_RUNTIME_MODE || 'system'
      : 'packaged',
    packagedJavaBin,
  }
}

function ensureFileIsExecutable(filePath) {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return false
  }
  if (process.platform === 'win32') {
    return true
  }
  try {
    fs.accessSync(filePath, fs.constants.X_OK)
    return true
  } catch {}
  try {
    const mode = fs.statSync(filePath).mode
    fs.chmodSync(filePath, mode | 0o111)
    fs.accessSync(filePath, fs.constants.X_OK)
    return true
  } catch {
    return false
  }
}

function validateRuntime(rootDir) {
  const hostRuntime = detectHostRuntime()
  if (!hostRuntime.target) {
    const error = unsupportedPlatformError(hostRuntime.system, hostRuntime.machine)
    return errorResult(error.code, error.message, error.action).error
  }
  const layout = resolveRuntimeLayout(rootDir, hostRuntime.target, hostRuntime.javaBinName, hostRuntime.nodeBinName)
  if (!fs.existsSync(layout.fcliJar)) {
    return layout.fcliJarMode === 'packaged'
      ? {
          code: 'RUNTIME_MISSING',
          message: 'Packaged Fortify runtime payload is missing or incomplete.',
          action: 'Check whether the skill package was fully extracted.',
        }
      : {
          code: 'RUNTIME_MISSING',
          message: 'Selected Fortify CLI jar is missing or incomplete.',
          action:
            'Check FORTIFY_SKILL_FCLI_JAR or rerun the command through the packaged fortify launcher.',
        }
  }
  if (!fs.existsSync(layout.javaBin)) {
    return layout.javaRuntimeMode === 'packaged'
      ? {
          code: 'RUNTIME_MISSING',
          message: 'Launcher-managed Fortify Java runtime is missing or incomplete.',
          action:
            'Rerun the command through the packaged fortify launcher so it can resolve a system, bundled, or bootstrapped Java runtime.',
        }
      : {
          code: 'RUNTIME_MISSING',
          message: 'Selected Fortify Java runtime is missing or incomplete.',
          action:
            'Check FORTIFY_SKILL_JAVA_RUNTIME or rerun the command through the packaged fortify launcher.',
        }
  }
  if (!ensureFileIsExecutable(layout.javaBin)) {
    return layout.javaRuntimeMode === 'packaged'
      ? {
          code: 'RUNTIME_NOT_EXECUTABLE',
          message: 'Launcher-managed Fortify Java runtime is present but not executable.',
          action:
            'Rerun the command through the packaged fortify launcher or restore execute permissions on the resolved Java runtime.',
        }
      : {
          code: 'RUNTIME_NOT_EXECUTABLE',
          message: 'Selected Fortify Java runtime is present but not executable.',
          action:
            'Restore execute permissions on FORTIFY_SKILL_JAVA_RUNTIME or rerun the command through the packaged fortify launcher.',
        }
  }
  return null
}

function materializeFcliCommand(skillRoot, logicalCommand) {
  if (!logicalCommand.length || logicalCommand[0] !== 'fcli') {
    return logicalCommand
  }
  const layout = resolveRuntimeLayout(skillRoot)
  return [layout.javaBin, '-jar', layout.fcliJar, ...logicalCommand.slice(1)]
}

function runProcess(command, { check, parseJson }) {
  const completed = spawnSync(command[0], command.slice(1), {
    encoding: 'utf8',
    env: process.env,
    maxBuffer: PROCESS_MAX_BUFFER,
  })
  const stdout = completed.stdout || ''
  const stderr = completed.stderr || ''
  if (completed.error) {
    const error = new Error(completed.error.message)
    error.stdout = stdout
    error.stderr = stderr
    error.returncode = completed.status || 1
    throw error
  }
  if (check && completed.status !== 0) {
    const error = new Error(`${command[0]} failed with exit code ${completed.status}`)
    error.stdout = stdout
    error.stderr = stderr
    error.returncode = completed.status || 1
    throw error
  }
  if (parseJson) {
    return JSON.parse(stdout)
  }
  return {
    stdout,
    stderr,
    returncode: completed.status || 0,
  }
}

function runFcliJson(command) {
  return runProcess(materializeFcliCommand(projectRoot(), command), { check: true, parseJson: true })
}

function runFcliCommand(command) {
  return runProcess(materializeFcliCommand(projectRoot(), command), { check: false, parseJson: false })
}

function commandErrorText(error) {
  return [error.stderr || '', error.stdout || '', error.message || '']
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

function isAuthFailureText(text) {
  return [
    '401',
    '403',
    'unauthorized',
    'forbidden',
    'authentication failed',
    'auth failed',
    'could not be decoded',
    'invalid token',
    'insufficient permission',
    'valid application token format',
  ].some((keyword) => text.includes(keyword))
}

function isNotFoundText(text) {
  return ['404', 'not found', 'does not exist', 'no such'].some((keyword) => text.includes(keyword))
}

function classifyCommandFailure(error) {
  const text = commandErrorText(error)
  if (isAuthFailureText(text)) {
    return authFailedError()
  }
  if (isNotFoundText(text)) {
    return sscEndpointNotFoundError()
  }
  return sscRequestFailedError()
}

function loadEnvConfig(configFile) {
  if (!fs.existsSync(configFile)) {
    throw new Error(`missing config file: ${configFile}`)
  }
  if (configFile.endsWith('.json')) {
    const values = JSON.parse(fs.readFileSync(configFile, 'utf8'))
    return {
      ssc_url: values.SSC_URL,
      ssc_token: values.SSC_TOKEN,
      default_limit: Number.parseInt(String(values.SSC_DEFAULT_LIMIT ?? 50), 10),
      default_severity: values.SSC_DEFAULT_SEVERITY || 'critical,high',
      insecure: Boolean(values.SSC_INSECURE || false),
    }
  }
  const values = {}
  for (const rawLine of fs.readFileSync(configFile, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#') || !line.includes('=')) {
      continue
    }
    const [key, ...rest] = line.split('=')
    values[key.trim()] = rest.join('=').trim()
  }
  return {
    ssc_url: values.SSC_URL,
    ssc_token: values.SSC_TOKEN,
    default_limit: Number.parseInt(values.SSC_DEFAULT_LIMIT || '50', 10),
    default_severity: values.SSC_DEFAULT_SEVERITY || 'critical,high',
    insecure: String(values.SSC_INSECURE || 'false').toLowerCase() === 'true',
  }
}

function configMetadata(config) {
  return {
    sscUrl: config.ssc_url,
    hasToken: Boolean(String(config.ssc_token || '').trim()),
    defaultLimit: config.default_limit,
    defaultSeverity: config.default_severity,
    insecure: config.insecure,
  }
}

function writeEnvConfig(configFile, config) {
  fs.mkdirSync(path.dirname(configFile), { recursive: true })
  const payload = {
    SSC_URL: config.ssc_url,
    SSC_TOKEN: config.ssc_token,
    SSC_DEFAULT_LIMIT: config.default_limit,
    SSC_DEFAULT_SEVERITY: config.default_severity,
    SSC_INSECURE: config.insecure,
  }
  fs.writeFileSync(configFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  if (process.platform !== 'win32') {
    fs.chmodSync(configFile, 0o600)
  }
}

function loadStoredConfig(configFile, missingAction) {
  if (!fs.existsSync(configFile)) {
    throw new FortifyCliError('CONFIG_MISSING', 'SSC config file is missing.', missingAction)
  }
  try {
    return loadEnvConfig(configFile)
  } catch {
    throw new FortifyCliError('CONFIG_INVALID', 'SSC config file is invalid.', CONFIG_INVALID_ACTION)
  }
}

function loginCommand(config) {
  const command = [
    'fcli',
    'ssc',
    'session',
    'login',
    '--url',
    config.ssc_url,
    '--token',
    config.ssc_token,
    '-o',
    'json',
  ]
  if (config.insecure) {
    command.push('-k')
  }
  return command
}

function buildAppversionGetCommand(applicationName, version) {
  return ['fcli', 'ssc', 'appversion', 'get', `${applicationName}:${version}`, '-o', 'json']
}

function buildAppversionListCommand(applicationName) {
  return ['fcli', 'ssc', 'appversion', 'list', '-q', `application.name=="${applicationName}"`, '-o', 'json']
}

function resolveExplicitVersionFailure(applicationName, error, runner) {
  const text = commandErrorText(error)
  if (isAuthFailureText(text)) {
    return authFailedError()
  }
  if (!isNotFoundText(text)) {
    return sscRequestFailedError()
  }
  try {
    const versions = runner(buildAppversionListCommand(applicationName))
    if (!versions.length) {
      return applicationNotFoundError()
    }
    return versionNotFoundError()
  } catch (listError) {
    return classifyCommandFailure(listError)
  }
}

function resolveAppversion(applicationName, version, runner) {
  if (version !== 'latest') {
    try {
      return runner(buildAppversionGetCommand(applicationName, version))
    } catch (error) {
      throw resolveExplicitVersionFailure(applicationName, error, runner)
    }
  }
  let versions
  try {
    versions = runner(buildAppversionListCommand(applicationName))
  } catch (error) {
    throw classifyCommandFailure(error)
  }
  if (!versions.length) {
    throw applicationNotFoundError()
  }
  return [...versions].sort((left, right) => String(left.name).localeCompare(String(right.name))).at(-1)
}

function buildIssueListCommand(appversionRef) {
  return ['fcli', 'ssc', 'issue', 'list', '--av', appversionRef, '-o', 'json']
}

function buildAnalyzedAppversionListCommand() {
  return ['fcli', 'ssc', 'appversion', 'list', '-q', 'currentState.analysisResultsExist', '-o', 'json']
}

function buildIssueMatchCommand(appversionId, severity) {
  const label = String(severity).trim().toLowerCase()
  return [
    'fcli',
    'ssc',
    'issue',
    'list',
    '--av',
    String(appversionId),
    '--filter',
    `Folder:${label.charAt(0).toUpperCase()}${label.slice(1)}`,
    '--fetch',
    '1',
    '-o',
    'json',
  ]
}

function normalizeIssue(rawIssue) {
  const issueId = rawIssue.id || rawIssue.issueInstanceId || ''
  const location = String(
    rawIssue.primaryLocationFull ||
      rawIssue.fullFileName ||
      rawIssue.location ||
      rawIssue.primaryLocation ||
      '',
  )
  let filePath = location
  let lineNumber = null
  if (rawIssue.lineNumber !== undefined && rawIssue.lineNumber !== null) {
    const parsed = Number.parseInt(String(rawIssue.lineNumber), 10)
    if (!Number.isNaN(parsed)) {
      lineNumber = parsed
    }
  }
  if (location.includes(':')) {
    const splitIndex = location.lastIndexOf(':')
    const candidateLine = location.slice(splitIndex + 1)
    const candidateFile = location.slice(0, splitIndex)
    if (/^\d+$/.test(candidateLine)) {
      filePath = candidateFile
      if (lineNumber === null) {
        lineNumber = Number.parseInt(candidateLine, 10)
      }
    }
  }
  return {
    id: String(issueId),
    severity: rawIssue.friority || rawIssue.severity || '',
    category: rawIssue.kingdom || rawIssue.category || '',
    file: filePath,
    line: lineNumber,
    summary: rawIssue.brief || rawIssue.summary || rawIssue.issueName || '',
  }
}

function filterIssuesBySeverity(issues, severity) {
  if (!severity) {
    return issues
  }
  const allowed = new Set(
    severity
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean),
  )
  if (!allowed.size) {
    return issues
  }
  return issues.filter((issue) => allowed.has(String(issue.severity || '').trim().toLowerCase()))
}

function normalizeSeverityValues(severity) {
  const values = []
  const seen = new Set()
  for (const item of String(severity || '').split(',')) {
    const value = item.trim().toLowerCase()
    if (!value || seen.has(value)) {
      continue
    }
    seen.add(value)
    values.push(value)
  }
  return values
}

function formatProjectQueryTextOutput(payload) {
  const lines = [
    `severity: ${payload.severity}`,
    `scanned_active_appversions_with_analysis_results: ${payload.scanned_active_appversions_with_analysis_results}`,
    `matched_project_count: ${payload.matched_project_count}`,
  ]
  if (!payload.projects.length) {
    lines.push('No matching projects found.')
    return lines.join('\n')
  }
  for (const project of payload.projects) {
    lines.push(`- ${project.application_name}`)
    for (const version of project.versions) {
      lines.push(`  ${version.version} (appversion_id: ${version.appversion_id})`)
    }
  }
  return lines.join('\n')
}

function formatTextOutput(payload) {
  const lines = [
    `application_name: ${payload.application_name}`,
    `version: ${payload.version}`,
    `total_count: ${payload.total_count}`,
  ]
  if (!payload.issues.length) {
    lines.push('No issues matched.')
    return lines.join('\n')
  }
  for (const issue of payload.issues) {
    let location = String(issue.file)
    if (issue.line !== null && issue.line !== undefined) {
      location = `${location}:${issue.line}`
    }
    lines.push(`- [${issue.severity}] ${issue.summary}`)
    lines.push(`  category: ${issue.category}`)
    lines.push(`  location: ${location}`)
  }
  return lines.join('\n')
}

function runQuery({ applicationName, version, severity, limit, output, runner, config, fallbackToAllSeveritiesWhenEmpty }) {
  try {
    runner(loginCommand(config))
  } catch (error) {
    throw classifyCommandFailure(error)
  }
  const resolved = resolveAppversion(applicationName, version, runner)
  const appversionRef = `${applicationName}:${resolved.name}`
  let rawIssues
  try {
    rawIssues = runner(buildIssueListCommand(appversionRef))
  } catch (error) {
    throw classifyCommandFailure(error)
  }
  const issues = rawIssues.map(normalizeIssue)
  let filtered = filterIssuesBySeverity(issues, severity)
  if (fallbackToAllSeveritiesWhenEmpty && !filtered.length && issues.length) {
    filtered = issues
  }
  const limited = filtered.slice(0, limit)
  const payload = {
    application_name: applicationName,
    version: resolved.name,
    total_count: limited.length,
    issues: limited,
  }
  if (output === 'text') {
    return formatTextOutput(payload)
  }
  return payload
}

function resolveProjectApplicationName(appversion) {
  if (appversion.application && appversion.application.name) {
    return String(appversion.application.name)
  }
  if (appversion.project && appversion.project.name) {
    return String(appversion.project.name)
  }
  if (appversion.applicationName) {
    return String(appversion.applicationName)
  }
  throw applicationNotFoundError()
}

function runProjectQuery({ severity, output, runner, config }) {
  const severities = normalizeSeverityValues(severity)
  if (!severities.length) {
    throw new FortifyCliError(
      'CONFIG_INVALID',
      'At least one severity must be provided.',
      'Provide --severity with one or more values such as high or critical,high.',
    )
  }
  try {
    runner(loginCommand(config))
  } catch (error) {
    throw classifyCommandFailure(error)
  }
  let appversions
  try {
    appversions = runner(buildAnalyzedAppversionListCommand())
  } catch (error) {
    throw classifyCommandFailure(error)
  }

  const grouped = new Map()
  for (const appversion of appversions) {
    const applicationName = resolveProjectApplicationName(appversion)
    const version = String(appversion.name)
    const appversionId = Number.parseInt(String(appversion.id), 10)
    let matched = false
    for (const value of severities) {
      let issues
      try {
        issues = runner(buildIssueMatchCommand(appversionId, value))
      } catch (error) {
        throw classifyCommandFailure(error)
      }
      if (Array.isArray(issues) && issues.length) {
        matched = true
        break
      }
    }
    if (!matched) {
      continue
    }
    if (!grouped.has(applicationName)) {
      grouped.set(applicationName, [])
    }
    grouped.get(applicationName).push({
      version,
      appversion_id: appversionId,
    })
  }

  const projects = [...grouped.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([applicationName, versions]) => ({
      application_name: applicationName,
      versions: [...versions].sort((left, right) => {
        const versionComparison = String(left.version).localeCompare(String(right.version))
        if (versionComparison !== 0) {
          return versionComparison
        }
        return Number(left.appversion_id) - Number(right.appversion_id)
      }),
    }))

  const payload = {
    severity: severities.join(','),
    scanned_active_appversions_with_analysis_results: appversions.length,
    matched_project_count: projects.length,
    projects,
  }
  if (output === 'text') {
    return formatProjectQueryTextOutput(payload)
  }
  return payload
}

function normalizePassthroughArgs(rawArgs) {
  const args = [...rawArgs]
  while (args.length && args[0] === '--') {
    args.shift()
  }
  if (!args.length) {
    return ['--help']
  }
  return args
}

function buildPassthroughCommand(args) {
  const passthroughArgs = normalizePassthroughArgs(args.passthroughArgs)
  if (args.command === 'ssc') {
    return ['fcli', 'ssc', ...passthroughArgs]
  }
  return ['fcli', ...passthroughArgs]
}

function tokenHasPrefix(token, prefixes) {
  const lowered = token.toLowerCase()
  return prefixes.some((prefix) => lowered === prefix || lowered.startsWith(`${prefix}-`))
}

function classifyPassthroughRisk(command) {
  const lowered = command.map((token) => token.toLowerCase())
  if (lowered.some((token) => HELP_TOKENS.has(token))) {
    return 'read'
  }
  let tokens = lowered.filter((token) => token !== '--' && !token.startsWith('-'))
  if (tokens[0] === 'fcli') {
    tokens = tokens.slice(1)
  }
  if (!tokens.length) {
    return 'read'
  }
  if (tokens.includes('rest')) {
    return 'dangerous'
  }
  let sawRead = false
  let sawWrite = false
  for (const token of tokens) {
    if (tokenHasPrefix(token, DANGEROUS_PREFIXES)) {
      return 'dangerous'
    }
    if (tokenHasPrefix(token, WRITE_PREFIXES)) {
      sawWrite = true
    }
    if (tokenHasPrefix(token, READ_PREFIXES)) {
      sawRead = true
    }
  }
  if (sawWrite) {
    return 'write'
  }
  if (sawRead) {
    return 'read'
  }
  return 'write'
}

function guardPassthroughCommand(riskLevel, allowWrite, allowDangerous) {
  if (riskLevel === 'dangerous' && !allowDangerous) {
    throw dangerousConfirmationRequiredError()
  }
  if (riskLevel === 'write' && !(allowWrite || allowDangerous)) {
    throw confirmationRequiredError()
  }
}

function needsPassthroughLogin(command) {
  const lowered = command.map((token) => token.toLowerCase())
  if (lowered.length < 2 || lowered[0] !== 'fcli' || lowered[1] !== 'ssc') {
    return false
  }
  const remaining = lowered.slice(2)
  if (!remaining.length || remaining.some((token) => HELP_TOKENS.has(token))) {
    return false
  }
  return remaining[0] !== 'session'
}

function tryParseJsonOutput(text) {
  const stripped = String(text || '').trim()
  if (!stripped) {
    return null
  }
  try {
    return JSON.parse(stripped)
  } catch {
    return null
  }
}

function buildPassthroughPayload(command, completed, riskLevel) {
  const payload = {
    mode: 'passthrough',
    command,
    exit_code: completed.returncode,
    stdout: completed.stdout,
    stderr: completed.stderr,
    risk_level: riskLevel,
  }
  const parsed = tryParseJsonOutput(completed.stdout)
  if (parsed !== null) {
    payload.parsed = parsed
  }
  return payload
}

function executePassthroughCommand(args) {
  const command = buildPassthroughCommand(args)
  const riskLevel = classifyPassthroughRisk(command)
  try {
    guardPassthroughCommand(riskLevel, args.allowWrite, args.allowDangerous)
  } catch (error) {
    return [1, errorResult(error.code, error.message, error.action)]
  }
  const runtimeError = validateRuntime(projectRoot())
  if (runtimeError) {
    return [1, { error: runtimeError }]
  }
  if (needsPassthroughLogin(command)) {
    try {
      const config = loadStoredConfig(resolveConfigPath(args.config), GUIDED_CONFIG_SET_AND_RETRY_ACTION)
      runFcliJson(loginCommand(config))
    } catch (error) {
      if (error instanceof FortifyCliError) {
        return [1, errorResult(error.code, error.message, error.action)]
      }
      const classified = classifyCommandFailure(error)
      return [1, errorResult(classified.code, classified.message, classified.action)]
    }
  }
  const completed = runFcliCommand(command)
  return [completed.returncode, buildPassthroughPayload(command, completed, riskLevel)]
}

function executeQuery(args) {
  let config
  try {
    config = loadStoredConfig(resolveConfigPath(args.config), GUIDED_CONFIG_SET_AND_RETRY_ACTION)
  } catch (error) {
    return [1, errorResult(error.code, error.message, error.action)]
  }
  const runtimeError = validateRuntime(projectRoot())
  if (runtimeError) {
    return [1, { error: runtimeError }]
  }
  try {
    const payload =
      args.queryAction === 'projects'
        ? runProjectQuery({
            severity: args.severity,
            output: args.output,
            runner: runFcliJson,
            config,
          })
        : runQuery({
            applicationName: args.applicationName,
            version: args.version,
            severity: args.severity || config.default_severity,
            limit: args.limit || config.default_limit,
            output: args.output,
            runner: runFcliJson,
            config,
            fallbackToAllSeveritiesWhenEmpty: args.severity === null,
          })
    return [0, payload]
  } catch (error) {
    if (error instanceof FortifyCliError) {
      return [1, errorResult(error.code, error.message, error.action)]
    }
    const classified = sscRequestFailedError()
    return [1, errorResult(classified.code, classified.message, classified.action)]
  }
}

function runConfigCommand(argv) {
  if (!argv.length || HELP_TOKENS.has(argv[0])) {
    return [0, CONFIG_HELP_TEXT]
  }
  const action = argv[0]
  if (action === 'get') {
    try {
      const args = parseConfigGetArgs(argv.slice(1))
      const config = loadStoredConfig(resolveConfigPath(args.config), GUIDED_CONFIG_SET_ACTION)
      return [0, configMetadata(config)]
    } catch (error) {
      if (error instanceof FortifyCliError) {
        return [1, errorResult(error.code, error.message, error.action)]
      }
      throw error
    }
  }
  if (action === 'set') {
    const args = parseConfigSetArgs(argv.slice(1))
    const config = {
      ssc_url: args.sscUrl,
      ssc_token: args.sscToken,
      default_limit: args.defaultLimit,
      default_severity: args.defaultSeverity,
      insecure: args.insecure,
    }
    writeEnvConfig(resolveConfigPath(args.config), config)
    return [0, configMetadata(config)]
  }
  throw new UsageError(`unsupported config action: ${action}`)
}

function dispatchCommand(argv) {
  if (argv.length && argv[0] === 'config') {
    return runConfigCommand(argv.slice(1))
  }
  if (argv.length && HELP_TOKENS.has(argv[0])) {
    return [0, MAIN_HELP_TEXT]
  }
  const args = parseMainArgs(argv)
  if (!args.command || args.command === 'query') {
    return executeQuery(args)
  }
  if (args.command === 'ssc' || args.command === 'fcli') {
    return executePassthroughCommand(args)
  }
  throw new UsageError(`unsupported command: ${args.command}`)
}

function parseMainArgs(argv) {
  const args = {
    allowWrite: false,
    allowDangerous: false,
    applicationName: null,
    version: 'latest',
    severity: null,
    limit: null,
    output: 'json',
    config: null,
    command: null,
    queryAction: null,
    passthroughArgs: [],
  }
  let index = 0
  while (index < argv.length) {
    const token = argv[index]
    if (token === '--allow-write') {
      args.allowWrite = true
      index += 1
      continue
    }
    if (token === '--allow-dangerous') {
      args.allowDangerous = true
      index += 1
      continue
    }
    if (token === 'query') {
      if (argv[index + 1] === 'issues') {
        args.command = 'query'
        args.queryAction = 'issues'
        return parseQueryArgs(argv.slice(index + 2), args)
      }
      if (argv[index + 1] === 'projects') {
        args.command = 'query'
        args.queryAction = 'projects'
        return parseProjectQueryArgs(argv.slice(index + 2), args)
      }
      if (!argv[index + 1]) {
        throw new UsageError('unsupported query action')
      }
      throw new UsageError('unsupported query action')
    }
    if (token === 'ssc' || token === 'fcli') {
      args.command = token
      return parsePassthroughArgs(argv.slice(index + 1), args)
    }
    index = parseSharedQueryOption(argv, index, args)
  }
  if (!args.applicationName) {
    throw new UsageError('the following arguments are required: --application-name')
  }
  return args
}

function parseQueryArgs(argv, args) {
  let index = 0
  while (index < argv.length) {
    index = parseSharedQueryOption(argv, index, args)
  }
  if (!args.applicationName) {
    throw new UsageError('the following arguments are required: --application-name')
  }
  return args
}

function parseProjectQueryArgs(argv, args) {
  let index = 0
  while (index < argv.length) {
    const token = argv[index]
    if (token === '--severity') {
      args.severity = requireValue(argv, index + 1, '--severity')
      index += 2
      continue
    }
    if (token === '--output') {
      const value = requireValue(argv, index + 1, '--output')
      if (!['json', 'text'].includes(value)) {
        throw new UsageError(`invalid --output: ${value}`)
      }
      args.output = value
      index += 2
      continue
    }
    if (token === '--config') {
      args.config = requireValue(argv, index + 1, '--config')
      index += 2
      continue
    }
    throw new UsageError(`unrecognized argument: ${token}`)
  }
  if (!args.severity) {
    throw new UsageError('the following arguments are required: --severity')
  }
  return args
}

function parsePassthroughArgs(argv, args) {
  let index = 0
  while (index < argv.length) {
    const token = argv[index]
    if (token === '--config') {
      args.config = requireValue(argv, index + 1, '--config')
      index += 2
      continue
    }
    args.passthroughArgs = argv.slice(index)
    return args
  }
  return args
}

function parseConfigGetArgs(argv) {
  const args = { config: null }
  for (let index = 0; index < argv.length; ) {
    const token = argv[index]
    if (token === '--config') {
      args.config = requireValue(argv, index + 1, '--config')
      index += 2
      continue
    }
    throw new UsageError(`unrecognized argument: ${token}`)
  }
  return args
}

function parseConfigSetArgs(argv) {
  const args = {
    sscUrl: null,
    sscToken: null,
    defaultLimit: 50,
    defaultSeverity: 'critical,high',
    insecure: false,
    config: null,
  }
  for (let index = 0; index < argv.length; ) {
    const token = argv[index]
    if (token === '--ssc-url') {
      args.sscUrl = requireValue(argv, index + 1, '--ssc-url')
      index += 2
      continue
    }
    if (token === '--ssc-token') {
      args.sscToken = requireValue(argv, index + 1, '--ssc-token')
      index += 2
      continue
    }
    if (token === '--default-limit') {
      args.defaultLimit = Number.parseInt(requireValue(argv, index + 1, '--default-limit'), 10)
      index += 2
      continue
    }
    if (token === '--default-severity') {
      args.defaultSeverity = requireValue(argv, index + 1, '--default-severity')
      index += 2
      continue
    }
    if (token === '--insecure') {
      args.insecure = true
      index += 1
      continue
    }
    if (token === '--config') {
      args.config = requireValue(argv, index + 1, '--config')
      index += 2
      continue
    }
    throw new UsageError(`unrecognized argument: ${token}`)
  }
  if (!args.sscUrl || !args.sscToken) {
    throw new UsageError('the following arguments are required: --ssc-url --ssc-token')
  }
  return args
}

function parseSharedQueryOption(argv, index, args) {
  const token = argv[index]
  if (token === '--application-name') {
    args.applicationName = requireValue(argv, index + 1, '--application-name')
    return index + 2
  }
  if (token === '--version') {
    args.version = requireValue(argv, index + 1, '--version')
    return index + 2
  }
  if (token === '--severity') {
    args.severity = requireValue(argv, index + 1, '--severity')
    return index + 2
  }
  if (token === '--limit') {
    args.limit = Number.parseInt(requireValue(argv, index + 1, '--limit'), 10)
    return index + 2
  }
  if (token === '--output') {
    const value = requireValue(argv, index + 1, '--output')
    if (!['json', 'text'].includes(value)) {
      throw new UsageError(`invalid --output: ${value}`)
    }
    args.output = value
    return index + 2
  }
  if (token === '--config') {
    args.config = requireValue(argv, index + 1, '--config')
    return index + 2
  }
  throw new UsageError(`unrecognized argument: ${token}`)
}

function requireValue(argv, index, flag) {
  const value = argv[index]
  if (value === undefined) {
    throw new UsageError(`missing value for ${flag}`)
  }
  return value
}

function main(argv) {
  try {
    const [exitCode, payload] = dispatchCommand(argv)
    if (typeof payload === 'string') {
      console.log(payload)
    } else {
      console.log(JSON.stringify(payload))
    }
    return exitCode
  } catch (error) {
    if (error instanceof UsageError) {
      console.error(`${error.message}\n\n${MAIN_HELP_TEXT}`)
      return 2
    }
    throw error
  }
}

process.exitCode = main(process.argv.slice(2))
