import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const pm2Installer: InstallerFn = async (opts) => {
  const { config, projectDir, devDependencies, scripts } = opts;

  const ecosystem = `module.exports = {
  apps: [
    {
      name: '${config.projectName}-api',
      script: '${config.backend === 'nestjs' ? 'dist/main.js' : 'dist/index.js'}',
      cwd: './apps/api',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      watch: false,
      max_memory_restart: '1G',
      // Zero-downtime reload
      wait_ready: true,
      listen_timeout: 10000,
      kill_timeout: 5000,
    },
  ],
};
`;

  await writeFile(path.join(projectDir, 'ecosystem.config.cjs'), ecosystem);

  devDependencies['pm2'] = deps.pm2;
  scripts['pm2:start'] = 'pm2 start ecosystem.config.cjs';
  scripts['pm2:stop'] = 'pm2 stop ecosystem.config.cjs';
  scripts['pm2:restart'] = 'pm2 reload ecosystem.config.cjs';
  scripts['pm2:logs'] = 'pm2 logs';
};
