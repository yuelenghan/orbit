import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { CliError } from '../lib/errors.js';
import { compactRecord } from '../lib/object.js';
import { resolveOptionalProjectKey, resolveProjectKey } from './project-service.js';
function normalizeProfileRef(ref) {
    return ref.trim();
}
function normalizeProfileName(name) {
    return name?.trim().toLowerCase();
}
function describeProfiles(profiles) {
    return profiles
        .map((profile) => `${profile.name ?? 'unknown'} (${profile.language ?? 'unknown'}:${profile.key ?? 'unknown'})`)
        .join(', ');
}
async function searchQualityProfiles(client, input) {
    return client.get('/api/qualityprofiles/search', compactRecord({
        language: input.language,
        project: await resolveOptionalProjectKey(client, input.project),
        qualityProfile: input.profile,
        defaults: input.defaults,
    }));
}
export async function resolveQualityProfile(client, input) {
    const normalizedRef = normalizeProfileRef(input.profile);
    if (!normalizedRef) {
        throw new CliError('VALIDATION_ERROR', 'quality profile reference cannot be empty');
    }
    const response = await searchQualityProfiles(client, {
        language: input.language,
        project: input.project,
    });
    const profiles = response.profiles ?? [];
    const exactKeyMatch = profiles.find((profile) => profile.key === normalizedRef);
    if (exactKeyMatch?.key && exactKeyMatch.name && exactKeyMatch.language) {
        return {
            key: exactKeyMatch.key,
            name: exactKeyMatch.name,
            language: exactKeyMatch.language,
            isDefault: exactKeyMatch.isDefault,
        };
    }
    const exactNameMatches = profiles.filter((profile) => normalizeProfileName(profile.name) === normalizedRef.toLowerCase() && (!input.language || profile.language === input.language));
    if (exactNameMatches.length === 1 && exactNameMatches[0]?.key && exactNameMatches[0]?.name && exactNameMatches[0]?.language) {
        return {
            key: exactNameMatches[0].key,
            name: exactNameMatches[0].name,
            language: exactNameMatches[0].language,
            isDefault: exactNameMatches[0].isDefault,
        };
    }
    if (exactNameMatches.length > 1) {
        throw new CliError('VALIDATION_ERROR', `quality profile name '${normalizedRef}' is ambiguous; matched profiles: ${describeProfiles(exactNameMatches)}`);
    }
    throw new CliError('VALIDATION_ERROR', `quality profile not found: ${normalizedRef}`);
}
async function resolveOptionalQualityProfile(client, input) {
    if (input.profile === undefined) {
        return undefined;
    }
    return resolveQualityProfile(client, {
        profile: input.profile,
        language: input.language,
        project: input.project,
    });
}
function toXmlEnvelope(content) {
    return {
        content,
        format: 'xml',
    };
}
export function createQualityProfileService(client) {
    return {
        async searchProfiles(input) {
            return searchQualityProfiles(client, input);
        },
        async createProfile(input) {
            await client.post('/api/qualityprofiles/create', undefined, {
                language: input.language,
                name: input.name,
            });
            return {
                action: 'create',
                profile: {
                    language: input.language,
                    name: input.name,
                },
            };
        },
        async copyProfile(input) {
            const from = await resolveQualityProfile(client, {
                profile: input.from,
                language: input.language,
            });
            await client.post('/api/qualityprofiles/copy', undefined, {
                fromKey: from.key,
                toName: input.toName,
            });
            return {
                action: 'copy',
                from,
                toName: input.toName,
            };
        },
        async renameProfile(input) {
            const profile = await resolveQualityProfile(client, input);
            await client.post('/api/qualityprofiles/rename', undefined, {
                key: profile.key,
                name: input.name,
            });
            return {
                action: 'rename',
                profile: profile.key,
                name: input.name,
            };
        },
        async deleteProfile(input) {
            const profile = await resolveQualityProfile(client, input);
            await client.post('/api/qualityprofiles/delete', undefined, {
                language: profile.language,
                qualityProfile: profile.name,
            });
            return {
                action: 'delete',
                profile: profile.key,
            };
        },
        async backupProfile(input) {
            const profile = await resolveQualityProfile(client, input);
            return toXmlEnvelope(await client.getText('/api/qualityprofiles/backup', {
                language: profile.language,
                qualityProfile: profile.name,
            }));
        },
        async exportProfile(input) {
            const profile = input.profile
                ? await resolveQualityProfile(client, {
                    profile: input.profile,
                    language: input.language,
                })
                : undefined;
            return toXmlEnvelope(await client.getText('/api/qualityprofiles/export', compactRecord({
                language: profile?.language ?? input.language,
                qualityProfile: profile?.name,
            })));
        },
        async restoreProfile(input) {
            const content = await readFile(input.file);
            const form = new FormData();
            form.append('backup', new Blob([content], { type: 'application/xml' }), basename(input.file));
            await client.postForm('/api/qualityprofiles/restore', form);
            return {
                action: 'restore',
                file: input.file,
            };
        },
        async listImporters() {
            return client.get('/api/qualityprofiles/importers');
        },
        async listExporters() {
            return client.get('/api/qualityprofiles/exporters');
        },
        async getInheritance(input) {
            const profile = await resolveQualityProfile(client, input);
            return client.get('/api/qualityprofiles/inheritance', {
                language: profile.language,
                qualityProfile: profile.name,
            });
        },
        async getChangelog(input) {
            const profile = await resolveQualityProfile(client, input);
            return client.get('/api/qualityprofiles/changelog', compactRecord({
                language: profile.language,
                qualityProfile: profile.name,
                p: input.page,
                ps: input.pageSize,
                filterMode: input.filterMode,
                since: input.since,
                to: input.to,
            }));
        },
        async listProfileProjects(input) {
            const profile = await resolveQualityProfile(client, input);
            return client.get('/api/qualityprofiles/projects', compactRecord({
                key: profile.key,
                p: input.page,
                ps: input.pageSize,
                q: input.query,
                selected: input.selected,
            }));
        },
        async addProjectToProfile(input) {
            const profile = await resolveQualityProfile(client, input);
            await client.post('/api/qualityprofiles/add_project', undefined, {
                language: profile.language,
                qualityProfile: profile.name,
                project: await resolveProjectKey(client, input.project),
            });
            return {
                action: 'add-project',
                profile: profile.key,
                project: input.project,
            };
        },
        async removeProjectFromProfile(input) {
            const profile = await resolveQualityProfile(client, input);
            await client.post('/api/qualityprofiles/remove_project', undefined, {
                language: profile.language,
                qualityProfile: profile.name,
                project: await resolveProjectKey(client, input.project),
            });
            return {
                action: 'remove-project',
                profile: profile.key,
                project: input.project,
            };
        },
        async setDefaultProfile(input) {
            const profile = await resolveQualityProfile(client, input);
            await client.post('/api/qualityprofiles/set_default', undefined, {
                language: profile.language,
                qualityProfile: profile.name,
            });
            return {
                action: 'set-default',
                profile: profile.key,
            };
        },
        async changeParent(input) {
            const profile = await resolveQualityProfile(client, input);
            const parentProfile = input.parentProfile
                ? await resolveQualityProfile(client, {
                    profile: input.parentProfile,
                    language: profile.language,
                })
                : undefined;
            await client.post('/api/qualityprofiles/change_parent', undefined, compactRecord({
                language: profile.language,
                qualityProfile: profile.name,
                parentQualityProfile: parentProfile?.name,
            }));
            return {
                action: 'change-parent',
                profile: profile.key,
                parentProfile: parentProfile?.key,
            };
        },
        async activateRule(input) {
            const profile = await resolveQualityProfile(client, input);
            await client.post('/api/qualityprofiles/activate_rule', undefined, compactRecord({
                key: profile.key,
                rule: input.rule,
                severity: input.severity,
                impacts: input.impacts,
                params: input.params,
                prioritizedRule: input.prioritized,
                reset: input.reset,
            }));
            return {
                action: 'activate-rule',
                profile: profile.key,
                rule: input.rule,
            };
        },
        async activateRules(input) {
            const targetProfile = await resolveQualityProfile(client, {
                profile: input.targetProfile,
                language: input.language,
            });
            const filterProfile = await resolveOptionalQualityProfile(client, {
                profile: input.profile,
                language: input.language,
            });
            await client.post('/api/qualityprofiles/activate_rules', undefined, compactRecord({
                activation: input.activation,
                active_impactSeverities: input.activeImpactSeverities,
                active_severities: input.activeSeverities,
                asc: input.asc,
                available_since: input.availableSince,
                cleanCodeAttributeCategories: input.cleanCodeAttributeCategories,
                cwe: input.cwe,
                impactSeverities: input.impactSeverities,
                impactSoftwareQualities: input.impactSoftwareQualities,
                inheritance: input.inheritance,
                is_template: input.isTemplate,
                languages: input.languages,
                'owaspMobileTop10-2024': input.owaspMobileTop10_2024,
                owaspTop10: input.owaspTop10,
                'owaspTop10-2021': input.owaspTop10_2021,
                prioritizedRule: input.prioritized,
                q: input.query,
                qprofile: filterProfile?.key,
                repositories: input.repositories,
                rule_key: input.ruleKey,
                s: input.sort,
                sansTop25: input.sansTop25,
                severities: input.severities,
                sonarsourceSecurity: input.sonarsourceSecurity,
                statuses: input.statuses,
                tags: input.tags,
                targetKey: targetProfile.key,
                targetSeverity: input.targetSeverity,
                template_key: input.templateKey,
                types: input.types,
            }));
            return {
                action: 'activate-rules',
                targetProfile: targetProfile.key,
            };
        },
        async deactivateRule(input) {
            const profile = await resolveQualityProfile(client, input);
            await client.post('/api/qualityprofiles/deactivate_rule', undefined, {
                key: profile.key,
                rule: input.rule,
            });
            return {
                action: 'deactivate-rule',
                profile: profile.key,
                rule: input.rule,
            };
        },
        async deactivateRules(input) {
            const targetProfile = await resolveQualityProfile(client, {
                profile: input.targetProfile,
                language: input.language,
            });
            const filterProfile = await resolveOptionalQualityProfile(client, {
                profile: input.profile,
                language: input.language,
            });
            await client.post('/api/qualityprofiles/deactivate_rules', undefined, compactRecord({
                activation: input.activation,
                active_impactSeverities: input.activeImpactSeverities,
                active_severities: input.activeSeverities,
                asc: input.asc,
                available_since: input.availableSince,
                cleanCodeAttributeCategories: input.cleanCodeAttributeCategories,
                cwe: input.cwe,
                impactSeverities: input.impactSeverities,
                impactSoftwareQualities: input.impactSoftwareQualities,
                inheritance: input.inheritance,
                is_template: input.isTemplate,
                languages: input.languages,
                'owaspMobileTop10-2024': input.owaspMobileTop10_2024,
                owaspTop10: input.owaspTop10,
                'owaspTop10-2021': input.owaspTop10_2021,
                q: input.query,
                qprofile: filterProfile?.key,
                repositories: input.repositories,
                rule_key: input.ruleKey,
                s: input.sort,
                sansTop25: input.sansTop25,
                severities: input.severities,
                sonarsourceSecurity: input.sonarsourceSecurity,
                statuses: input.statuses,
                tags: input.tags,
                targetKey: targetProfile.key,
                template_key: input.templateKey,
                types: input.types,
            }));
            return {
                action: 'deactivate-rules',
                targetProfile: targetProfile.key,
            };
        },
    };
}
