import path from 'path';
import type { ProjectConfig } from '../types/config.js';
import { writeFile } from '../helpers/filesystem.js';

export async function generateDocker(
  config: ProjectConfig,
  projectDir: string,
  extraServices: string[]
): Promise<void> {
  const services: string[] = [];

  // Database services
  if (config.database === 'postgresql') {
    services.push(`  postgres:
    image: postgres:16-alpine
    container_name: ${config.projectName}-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: ${config.projectName.replace(/-/g, '_')}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data`);
  }

  if (config.database === 'mysql') {
    services.push(`  mysql:
    image: mysql:8
    container_name: ${config.projectName}-mysql
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: ${config.projectName.replace(/-/g, '_')}
      MYSQL_USER: user
      MYSQL_PASSWORD: password
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql`);
  }

  if (config.database === 'mongodb') {
    services.push(`  mongodb:
    image: mongo:7
    container_name: ${config.projectName}-mongodb
    restart: unless-stopped
    environment:
      MONGO_INITDB_ROOT_USERNAME: root
      MONGO_INITDB_ROOT_PASSWORD: root
      MONGO_INITDB_DATABASE: ${config.projectName.replace(/-/g, '_')}
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db`);
  }

  // Redis
  if (config.redis) {
    services.push(`  redis:
    image: redis:7-alpine
    container_name: ${config.projectName}-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data`);
  }

  // RabbitMQ
  if (config.queue === 'rabbitmq') {
    services.push(`  rabbitmq:
    image: rabbitmq:3-management-alpine
    container_name: ${config.projectName}-rabbitmq
    restart: unless-stopped
    environment:
      RABBITMQ_DEFAULT_USER: guest
      RABBITMQ_DEFAULT_PASS: guest
    ports:
      - "5672:5672"
      - "15672:15672"
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq`);
  }

  // MinIO
  if (config.minio) {
    services.push(`  minio:
    image: minio/minio
    container_name: ${config.projectName}-minio
    restart: unless-stopped
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    ports:
      - "9000:9000"
      - "9001:9001"
    volumes:
      - minio_data:/data`);
  }

  // Extra services from installers
  services.push(...extraServices);

  // Volumes
  const volumes: string[] = [];
  if (config.database === 'postgresql') volumes.push('  postgres_data:');
  if (config.database === 'mysql') volumes.push('  mysql_data:');
  if (config.database === 'mongodb') volumes.push('  mongodb_data:');
  if (config.redis) volumes.push('  redis_data:');
  if (config.queue === 'rabbitmq') volumes.push('  rabbitmq_data:');
  if (config.minio) volumes.push('  minio_data:');

  const content = `services:
${services.join('\n\n')}

volumes:
${volumes.join('\n')}
`;

  await writeFile(path.join(projectDir, 'docker-compose.yml'), content);
}
