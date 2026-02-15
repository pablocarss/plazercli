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

  // ---- NEW: v1.1+ features ----

  // Zod (validation)
  'zod': '^3.23.0',
  'nestjs-zod': '^4.0.0',

  // Rate Limiting
  'express-rate-limit': '^7.4.0',
  '@fastify/rate-limit': '^10.0.0',
  '@nestjs/throttler': '^6.0.0',

  // Logging (Pino)
  'pino': '^9.5.0',
  'pino-pretty': '^13.0.0',
  'pino-http': '^10.3.0',
  'nestjs-pino': '^4.0.0',

  // Swagger / OpenAPI
  '@nestjs/swagger': '^8.0.0',
  '@fastify/swagger': '^9.0.0',
  '@fastify/swagger-ui': '^5.0.0',
  'swagger-jsdoc': '^6.2.0',
  '@types/swagger-jsdoc': '^6.0.4',
  'swagger-ui-express': '^5.0.0',
  '@types/swagger-ui-express': '^4.1.7',

  // RBAC
  'casl': '^6.7.0',
  '@casl/ability': '^6.7.0',
  '@casl/prisma': '^1.5.0',

  // WebSockets
  '@nestjs/websockets': '^11.0.0',
  '@nestjs/platform-socket.io': '^11.0.0',
  'socket.io': '^4.8.0',
  'socket.io-client': '^4.8.0',

  // Tailwind CSS
  'tailwindcss': '^3.4.0',
  'postcss': '^8.4.0',
  'autoprefixer': '^10.4.0',

  // ESLint & Prettier
  'eslint': '^9.15.0',
  'prettier': '^3.4.0',
  '@typescript-eslint/eslint-plugin': '^8.0.0',
  '@typescript-eslint/parser': '^8.0.0',

  // i18n
  'next-intl': '^3.25.0',
  'vue-i18n': '^10.0.0',
  'i18next': '^23.16.0',
  'react-i18next': '^15.1.0',

  // Stripe Billing (same stripe package, just noting it)
  // uses 'stripe' above

  // ---- NEW: v3.0 features ----

  // OAuth Providers
  'passport-github2': '^0.1.12',
  '@types/passport-github2': '^1.2.9',
  '@fastify/oauth2': '^8.0.0',
  'apple-signin-auth': '^1.7.6',
  'passport-discord': '^0.1.4',

  // Auth Services
  '@clerk/nextjs': '^6.0.0',
  '@clerk/express': '^1.0.0',
  'next-auth': '^5.0.0',
  '@auth/prisma-adapter': '^2.0.0',

  // Email - Resend
  'resend': '^4.0.0',

  // Monitoring
  '@sentry/node': '^8.0.0',
  '@sentry/nextjs': '^8.0.0',

  // Analytics
  '@next/third-parties': '^15.0.0',

  // API Patterns
  '@trpc/server': '^11.0.0',
  '@trpc/client': '^11.0.0',
  '@trpc/next': '^11.0.0',
  '@trpc/react-query': '^11.0.0',
  '@tanstack/react-query': '^5.60.0',
  'superjson': '^2.2.0',

  // Storage
  '@aws-sdk/client-s3': '^3.700.0',
  '@aws-sdk/s3-request-presigner': '^3.700.0',

  // Communication
  'twilio': '^5.0.0',
  'telegraf': '^4.16.0',

  // Security - 2FA/TOTP
  'otplib': '^12.0.1',
  'qrcode': '^1.5.4',
  '@types/qrcode': '^1.5.5',

  // Testing
  'vitest': '^2.0.0',
  'supertest': '^7.0.0',
  '@types/supertest': '^6.0.2',

  // Search
  'meilisearch': '^0.44.0',

  // Scheduling
  'node-cron': '^3.0.3',
  '@types/node-cron': '^3.0.11',

  // Payments
  '@paypal/checkout-server-sdk': '^1.0.3',

  // PDF
  'pdfkit': '^0.15.0',
  '@types/pdfkit': '^0.13.5',

  // AI
  'openai': '^4.70.0',
  'ai': '^4.0.0',
  '@ai-sdk/openai': '^1.0.0',

  // Misc
  'compression': '^1.7.4',
  '@types/compression': '^1.7.5',
  '@fastify/compress': '^8.0.0',
  '@nestjs/terminus': '^11.0.0',

  // ---- NEW: v3.1 features ----

  // More OAuth Providers
  'passport-facebook': '^3.0.0',
  '@types/passport-facebook': '^3.0.3',
  'passport-azure-ad': '^4.3.5',
  'passport-linkedin-oauth2': '^2.0.0',
  'passport-twitter': '^1.0.4',
  '@types/passport-twitter': '^1.0.40',
  'passport-spotify': '^2.0.0',

  // More Auth Services
  'auth0': '^4.0.0',
  'express-openid-connect': '^2.17.0',
  '@supabase/supabase-js': '^2.45.0',

  // More Email
  '@sendgrid/mail': '^8.1.0',
  '@aws-sdk/client-ses': '^3.700.0',

  // More Payments
  '@paddle/paddle-node-sdk': '^1.0.0',
  '@lemonsqueezy/lemonsqueezy.js': '^3.0.0',

  // More AI
  '@anthropic-ai/sdk': '^0.30.0',
  '@google/generative-ai': '^0.21.0',
  'langchain': '^0.3.0',
  '@langchain/openai': '^0.3.0',

  // More Communication
  '@slack/web-api': '^7.5.0',
  'discord.js': '^14.16.0',
  'firebase-admin': '^12.7.0',
  'onesignal-node': '^3.4.0',

  // More Analytics
  'posthog-node': '^4.2.0',
  'mixpanel': '^0.18.0',

  // More Search
  'algoliasearch': '^5.14.0',
  '@elastic/elasticsearch': '^8.16.0',
  'typesense': '^1.8.0',

  // GraphQL
  '@apollo/server': '^4.11.0',
  'graphql': '^16.9.0',
  '@nestjs/graphql': '^12.0.0',
  '@nestjs/apollo': '^12.0.0',

  // Security
  'express-recaptcha': '^5.1.0',

  // More Testing
  '@playwright/test': '^1.48.0',

  // More PDF
  'puppeteer': '^23.0.0',

  // Maps
  '@mapbox/mapbox-sdk': '^0.16.0',

  // More Scheduling
  'inngest': '^3.27.0',

  // CMS
  '@sanity/client': '^6.22.0',

  // Storage
  'uploadthing': '^7.0.0',
  'cloudinary': '^2.5.0',

  // BaaS
  '@supabase/ssr': '^0.5.0',
  '@neon-ai/serverless': '^0.10.0',
  '@upstash/redis': '^1.34.0',

  // Feature Flags
  'flagsmith-nodejs': '^4.0.0',
  'launchdarkly-node-server-sdk': '^9.7.0',
} as const;
