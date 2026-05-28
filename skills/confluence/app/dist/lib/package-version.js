import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
export async function readNearestPackageVersion(fromFile) {
    let currentDir = dirname(fromFile);
    while (true) {
        const packageJsonPath = join(currentDir, 'package.json');
        try {
            const raw = await readFile(packageJsonPath, 'utf8');
            const parsed = JSON.parse(raw);
            return parsed.version ?? '0.0.0';
        }
        catch (error) {
            const readError = error;
            if (readError.code !== 'ENOENT')
                throw error;
            const parentDir = dirname(currentDir);
            if (parentDir === currentDir)
                return '0.0.0';
            currentDir = parentDir;
        }
    }
}
