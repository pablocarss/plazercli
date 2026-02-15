import { InstallerFn } from '../../types/installer.js';

export const firebaseInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, webDir, envEntries, dependencies } = opts;

  dependencies['firebase-admin'] = '^12.6.0';

  envEntries.push(
    '# Firebase',
    'FIREBASE_PROJECT_ID=your-project-id',
    'FIREBASE_CLIENT_EMAIL=your-client-email@your-project.iam.gserviceaccount.com',
    'FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\\nYOUR_KEY\\n-----END PRIVATE KEY-----"',
    'FIREBASE_STORAGE_BUCKET=your-project.appspot.com',
    ''
  );

  const isNest = config.backend === 'nestjs';

  if (isNest) {
    const serviceContent = `import { Injectable, OnModuleInit } from '@nestjs/common';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private app: admin.app.App;

  onModuleInit() {
    this.app = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\\\n/g, '\\n'),
      }),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });
  }

  getAuth() {
    return this.app.auth();
  }

  getFirestore() {
    return this.app.firestore();
  }

  getStorage() {
    return this.app.storage();
  }

  getMessaging() {
    return this.app.messaging();
  }

  async verifyIdToken(token: string) {
    return this.app.auth().verifyIdToken(token);
  }
}
`;

    const moduleContent = `import { Module, Global } from '@nestjs/common';
import { FirebaseService } from './firebase.service';

@Global()
@Module({
  providers: [FirebaseService],
  exports: [FirebaseService],
})
export class FirebaseModule {}
`;

    await opts.writeFile(`${apiDir}/src/integrations/firebase.service.ts`, serviceContent);
    await opts.writeFile(`${apiDir}/src/integrations/firebase.module.ts`, moduleContent);
  } else {
    const serviceContent = `import * as admin from 'firebase-admin';

let app: admin.app.App;

export function initFirebase(): admin.app.App {
  if (!app) {
    app = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\\\n/g, '\\n'),
      }),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });
  }
  return app;
}

export function getAuth() {
  return initFirebase().auth();
}

export function getFirestore() {
  return initFirebase().firestore();
}

export function getStorage() {
  return initFirebase().storage();
}

export function getMessaging() {
  return initFirebase().messaging();
}

export async function verifyIdToken(token: string) {
  return initFirebase().auth().verifyIdToken(token);
}
`;

    await opts.writeFile(`${apiDir}/src/integrations/firebase.ts`, serviceContent);
  }

  // Frontend SDK
  if (config.frontend === 'nextjs' || config.frontend === 'react') {
    dependencies['firebase'] = '^10.14.0';

    const clientContent = `import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
`;

    await opts.writeFile(`${webDir}/src/lib/firebase.ts`, clientContent);

    envEntries.push(
      '# Firebase (Frontend)',
      'NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key',
      'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com',
      'NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id',
      'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com',
      'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id',
      'NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id',
      ''
    );
  }
};
