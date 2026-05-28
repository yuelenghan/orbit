import { compactRecord } from '../lib/object.js';
function textEnvelope(content) {
    return {
        content,
        format: 'text',
    };
}
export function createSystemService(client) {
    return {
        async ping() {
            return textEnvelope(await client.getText('/api/system/ping'));
        },
        async getStatus() {
            return client.get('/api/system/status');
        },
        async getHealth() {
            return client.get('/api/system/health');
        },
        async getInfo() {
            return client.get('/api/system/info');
        },
        async getLogs(input) {
            return textEnvelope(await client.getText('/api/system/logs', compactRecord({
                name: input.name,
            })));
        },
        async getUpgrades() {
            return client.get('/api/system/upgrades');
        },
        async getDatabaseMigrationStatus() {
            return client.get('/api/system/db_migration_status');
        },
        async migrateDatabase() {
            await client.post('/api/system/migrate_db');
            return { action: 'migrate-db' };
        },
        async restart() {
            await client.post('/api/system/restart');
            return { action: 'restart' };
        },
        async changeLogLevel(input) {
            await client.post('/api/system/change_log_level', undefined, {
                level: input.level,
            });
            return { action: 'change-log-level', level: input.level };
        },
    };
}
