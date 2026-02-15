export const dependencyVersionMap = {
  // Prisma
  'prisma': '^6.3.0',
  '@prisma/client': '^6.3.0',

  // Mongoose
  'mongoose': '^8.9.0',

  // Auth
  'jsonwebtoken': '^9.0.2',
  '@types/jsonwebtoken': '^9.0.7',
  'bcryptjs': '^2.4.3',
  '@types/bcryptjs': '^2.4.6',
  'passport': '^0.7.0',
  'passport-jwt': '^4.0.1',
  '@types/passport-jwt': '^4.0.1',
  'passport-google-oauth20': '^2.0.0',
  '@types/passport-google-oauth20': '^2.0.16',
  '@nestjs/jwt': '^11.0.0',
  '@nestjs/passport': '^11.0.0',
  'nanoid': '^5.0.9',

  // Queues
  'bullmq': '^5.30.0',
  '@nestjs/bullmq': '^11.0.0',
  'amqplib': '^0.10.5',
  '@types/amqplib': '^0.10.6',

  // Redis
  'ioredis': '^5.4.0',

  // SMTP
  'nodemailer': '^6.9.0',
  '@types/nodemailer': '^6.4.17',

  // Storage
  'minio': '^8.0.0',

  // Integrations
  'axios': '^1.7.0',
  'stripe': '^17.4.0',
  'mercadopago': '^2.0.0',

  // Express
  'express': '^4.21.0',
  '@types/express': '^4.17.21',
  'cors': '^2.8.5',
  '@types/cors': '^2.8.17',
  'helmet': '^8.0.0',
  'dotenv': '^16.4.0',

  // Fastify
  '@fastify/cors': '^10.0.0',
  '@fastify/helmet': '^12.0.0',
  'fastify': '^5.0.0',

  // NestJS
  '@nestjs/common': '^11.0.0',
  '@nestjs/core': '^11.0.0',
  '@nestjs/platform-express': '^11.0.0',
  '@nestjs/config': '^4.0.0',
  '@nestjs/cli': '^11.0.0',
  'reflect-metadata': '^0.2.2',
  'rxjs': '^7.8.1',

  // Next.js
  'next': '^15.0.0',
  'react': '^19.0.0',
  'react-dom': '^19.0.0',
  '@types/react': '^19.0.0',
  '@types/react-dom': '^19.0.0',

  // Vue
  'vue': '^3.5.0',
  'vue-router': '^4.5.0',
  '@vitejs/plugin-vue': '^5.0.0',

  // Angular
  '@angular/core': '^19.0.0',
  '@angular/cli': '^19.0.0',

  // Common
  'typescript': '^5.7.0',
  'vite': '^6.0.0',
  '@types/node': '^22.10.0',
  'tsx': '^4.19.0',
  'pm2': '^5.4.0',
} as const;
