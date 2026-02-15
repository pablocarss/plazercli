import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const mongooseInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'database'));
  await ensureDir(path.join(apiDir, 'src', 'database', 'models'));

  // Connection
  if (config.multiTenant) {
    await writeFile(path.join(apiDir, 'src', 'database', 'connection.ts'), `import mongoose from 'mongoose';

const connections = new Map<string, mongoose.Connection>();

export async function connectDB(): Promise<mongoose.Connection> {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/${config.projectName.replace(/-/g, '_')}';
  const conn = await mongoose.connect(uri);
  console.log('MongoDB conectado');
  return conn.connection;
}

export function getTenantConnection(tenantId: string): mongoose.Connection {
  if (connections.has(tenantId)) {
    return connections.get(tenantId)!;
  }

  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
  const conn = mongoose.createConnection(\`\${uri}/tenant_\${tenantId}\`);
  connections.set(tenantId, conn);
  return conn;
}

export default { connectDB, getTenantConnection };
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'database', 'connection.ts'), `import mongoose from 'mongoose';

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/${config.projectName.replace(/-/g, '_')}';
  await mongoose.connect(uri);
  console.log('MongoDB conectado');
}

export default { connectDB };
`);
  }

  // User model
  await writeFile(path.join(apiDir, 'src', 'database', 'models', 'user.model.ts'), `import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  name?: string;
  password?: string;
${config.multiTenant ? '  tenantId: string;\n' : ''}  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true },
    name: { type: String },
    password: { type: String },
${config.multiTenant ? "    tenantId: { type: String, required: true, index: true },\n" : ''}  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);
`);

  dependencies['mongoose'] = deps.mongoose;
};
