import { runConfiguredCommand } from '../lib/command-parser.js';
export async function runSystemCommand(argv, deps) {
    return runConfiguredCommand(argv, 'system', {
        ping: { run: (service) => service.ping() },
        status: { run: (service) => service.getStatus() },
        health: { run: (service) => service.getHealth() },
        info: { run: (service) => service.getInfo() },
        logs: {
            options: [{ flag: '--name', key: 'name' }],
            run: (service, input) => service.getLogs({ name: input.name }),
        },
        upgrades: { run: (service) => service.getUpgrades() },
        'db-migration-status': { run: (service) => service.getDatabaseMigrationStatus() },
        'migrate-db': { run: (service) => service.migrateDatabase() },
        restart: { run: (service) => service.restart() },
        'change-log-level': {
            options: [{ flag: '--level', key: 'level', required: true }],
            run: (service, input) => service.changeLogLevel({ level: input.level }),
        },
    }, deps.systemService);
}
