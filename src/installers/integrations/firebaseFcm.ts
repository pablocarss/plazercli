import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const firebaseFcmInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'firebase'));

  envEntries.push(
    { key: 'FIREBASE_PROJECT_ID', value: '', category: 'Firebase', comment: 'Obtenha em https://console.firebase.google.com' },
    { key: 'FIREBASE_PRIVATE_KEY', value: '', category: 'Firebase', comment: 'Obtenha em https://console.firebase.google.com' },
    { key: 'FIREBASE_CLIENT_EMAIL', value: '', category: 'Firebase', comment: 'Obtenha em https://console.firebase.google.com' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'firebase', 'firebase.service.ts'), `import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private app: admin.app.App;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    this.app = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: this.configService.get('FIREBASE_PROJECT_ID', ''),
        privateKey: this.configService.get('FIREBASE_PRIVATE_KEY', '').replace(/\\\\n/g, '\\n'),
        clientEmail: this.configService.get('FIREBASE_CLIENT_EMAIL', ''),
      }),
    });
  }

  async sendPush(token: string, title: string, body: string) {
    return this.app.messaging().send({
      token,
      notification: { title, body },
    });
  }

  async sendToTopic(topic: string, title: string, body: string) {
    return this.app.messaging().send({
      topic,
      notification: { title, body },
    });
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'firebase', 'firebase.service.ts'), `import * as admin from 'firebase-admin';

const app = admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID || '',
    privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\\\n/g, '\\n'),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
  }),
});

export async function sendPush(token: string, title: string, body: string) {
  return app.messaging().send({
    token,
    notification: { title, body },
  });
}

export async function sendToTopic(topic: string, title: string, body: string) {
  return app.messaging().send({
    topic,
    notification: { title, body },
  });
}
`);
  }

  dependencies['firebase-admin'] = deps['firebase-admin'];
};
