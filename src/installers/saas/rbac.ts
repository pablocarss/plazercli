import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const rbacInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, dependencies } = opts;

  const rbacDir = path.join(apiDir, 'src', 'rbac');
  await ensureDir(rbacDir);

  // ── Dependencies ─────────────────────────────────────────────────────
  dependencies['@casl/ability'] = deps['@casl/ability'];
  if (config.usePrisma) {
    dependencies['@casl/prisma'] = deps['@casl/prisma'];
  }

  // ── NestJS ───────────────────────────────────────────────────────────
  if (config.backend === 'nestjs') {
    await writeNestjsFiles(rbacDir, config.usePrisma);
  }

  // ── Express ──────────────────────────────────────────────────────────
  if (config.backend === 'express') {
    await writeExpressFiles(rbacDir, config.usePrisma);
  }

  // ── Fastify ──────────────────────────────────────────────────────────
  if (config.backend === 'fastify') {
    await writeFastifyFiles(rbacDir, config.usePrisma);
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// NestJS
// ═══════════════════════════════════════════════════════════════════════════

async function writeNestjsFiles(rbacDir: string, usePrisma: boolean) {
  // roles.enum.ts
  await writeFile(path.join(rbacDir, 'roles.enum.ts'), `export enum Role {
  ADMIN = 'admin',
  USER = 'user',
  OWNER = 'owner',
}
`);

  // roles.decorator.ts
  await writeFile(path.join(rbacDir, 'roles.decorator.ts'), `import { SetMetadata } from '@nestjs/common';
import { Role } from './roles.enum';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
`);

  // roles.guard.ts
  await writeFile(path.join(rbacDir, 'roles.guard.ts'), `import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from './roles.enum';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    if (!user || !user.role) {
      throw new ForbiddenException('User role not found in request');
    }

    const hasRole = requiredRoles.some((role) => user.role === role);

    if (!hasRole) {
      throw new ForbiddenException(
        \`Insufficient permissions. Required: \${requiredRoles.join(', ')}\`,
      );
    }

    return true;
  }
}
`);

  // abilities.factory.ts
  const abilitiesImport = usePrisma
    ? `import { AbilityBuilder, PureAbility } from '@casl/ability';
import { createPrismaAbility, PrismaQuery, Subjects } from '@casl/prisma';`
    : `import { AbilityBuilder, createMongoAbility, MongoAbility } from '@casl/ability';`;

  const abilitiesContent = usePrisma
    ? `import { Injectable } from '@nestjs/common';
${abilitiesImport}
import { Role } from './roles.enum';

// Define the subject types that match your Prisma models.
// Extend this union as you add more models.
type AppSubjects = 'User' | 'Post' | 'Organization' | 'all';

type AppAbility = PureAbility<[string, AppSubjects], PrismaQuery>;

export type { AppAbility };

export interface UserContext {
  id: string;
  role: Role;
  organizationId?: string;
}

@Injectable()
export class AbilitiesFactory {
  /**
   * Build CASL abilities for a given user context.
   * This factory centralises all permission logic so guards,
   * services and controllers can reuse it.
   */
  createForUser(user: UserContext): AppAbility {
    const builder = new AbilityBuilder<AppAbility>(createPrismaAbility);
    const { can, cannot, build } = builder;

    switch (user.role) {
      case Role.ADMIN:
        // Admins can do everything
        can('manage', 'all');
        break;

      case Role.OWNER:
        // Owners can manage their own organization and its resources
        can('manage', 'Organization', { id: user.organizationId });
        can('read', 'Organization');
        can('manage', 'Post', { organizationId: user.organizationId });
        can('manage', 'User', { organizationId: user.organizationId });
        // Owners cannot delete other owners or admins
        cannot('delete', 'User', { role: { in: [Role.ADMIN, Role.OWNER] } });
        // But they can always manage their own profile
        can('manage', 'User', { id: user.id });
        break;

      case Role.USER:
        // Regular users can read organizations they belong to
        can('read', 'Organization', { id: user.organizationId });
        // They can manage their own profile
        can('read', 'User', { id: user.id });
        can('update', 'User', { id: user.id });
        // They can create posts and manage their own
        can('create', 'Post');
        can('read', 'Post', { organizationId: user.organizationId });
        can('update', 'Post', { authorId: user.id });
        can('delete', 'Post', { authorId: user.id });
        break;

      default:
        // No permissions by default
        break;
    }

    return build();
  }
}
`
    : `import { Injectable } from '@nestjs/common';
${abilitiesImport}
import { Role } from './roles.enum';

type Actions = 'manage' | 'create' | 'read' | 'update' | 'delete';
type Subjects = 'User' | 'Post' | 'Organization' | 'all';

type AppAbility = MongoAbility<[Actions, Subjects]>;

export type { AppAbility };

export interface UserContext {
  id: string;
  role: Role;
  organizationId?: string;
}

@Injectable()
export class AbilitiesFactory {
  /**
   * Build CASL abilities for a given user context.
   * This factory centralises all permission logic so guards,
   * services and controllers can reuse it.
   */
  createForUser(user: UserContext): AppAbility {
    const { can, cannot, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

    switch (user.role) {
      case Role.ADMIN:
        // Admins can do everything
        can('manage', 'all');
        break;

      case Role.OWNER:
        // Owners can manage their own organization and its resources
        can('manage', 'Organization', { id: user.organizationId });
        can('read', 'Organization');
        can('manage', 'Post', { organizationId: user.organizationId });
        can('manage', 'User', { organizationId: user.organizationId });
        // Owners cannot delete other owners or admins
        cannot('delete', 'User', { role: { $in: [Role.ADMIN, Role.OWNER] } });
        // But they can always manage their own profile
        can('manage', 'User', { id: user.id });
        break;

      case Role.USER:
        // Regular users can read organizations they belong to
        can('read', 'Organization', { id: user.organizationId });
        // They can manage their own profile
        can('read', 'User', { id: user.id });
        can('update', 'User', { id: user.id });
        // They can create posts and manage their own
        can('create', 'Post');
        can('read', 'Post', { organizationId: user.organizationId });
        can('update', 'Post', { authorId: user.id });
        can('delete', 'Post', { authorId: user.id });
        break;

      default:
        // No permissions by default
        break;
    }

    return build();
  }
}
`;

  await writeFile(path.join(rbacDir, 'abilities.factory.ts'), abilitiesContent);

  // rbac.module.ts
  await writeFile(path.join(rbacDir, 'rbac.module.ts'), `import { Module, Global } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { AbilitiesFactory } from './abilities.factory';

@Global()
@Module({
  providers: [
    AbilitiesFactory,
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
  exports: [AbilitiesFactory],
})
export class RbacModule {}
`);
}

// ═══════════════════════════════════════════════════════════════════════════
// Express
// ═══════════════════════════════════════════════════════════════════════════

async function writeExpressFiles(rbacDir: string, usePrisma: boolean) {
  // roles.ts
  await writeFile(path.join(rbacDir, 'roles.ts'), `export enum Role {
  ADMIN = 'admin',
  USER = 'user',
  OWNER = 'owner',
}
`);

  // rbac.middleware.ts
  await writeFile(path.join(rbacDir, 'rbac.middleware.ts'), `import type { Request, Response, NextFunction } from 'express';
import { Role } from './roles.js';

/**
 * Middleware factory that restricts access to users with specific roles.
 * Assumes req.user has been populated by an auth middleware upstream.
 *
 * Usage:
 *   router.delete('/users/:id', requireRole(Role.ADMIN, Role.OWNER), handler);
 */
export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!user || !user.role) {
      return res.status(403).json({ error: 'User role not found in request' });
    }

    if (!roles.includes(user.role)) {
      return res.status(403).json({
        error: \`Insufficient permissions. Required: \${roles.join(', ')}\`,
      });
    }

    next();
  };
}
`);

  // abilities.ts
  const abilitiesImport = usePrisma
    ? `import { AbilityBuilder, PureAbility } from '@casl/ability';
import { createPrismaAbility, PrismaQuery, Subjects } from '@casl/prisma';`
    : `import { AbilityBuilder, createMongoAbility, MongoAbility } from '@casl/ability';`;

  const abilitiesContent = usePrisma
    ? `${abilitiesImport}
import { Role } from './roles.js';

// Define the subject types that match your Prisma models.
// Extend this union as you add more models.
type AppSubjects = 'User' | 'Post' | 'Organization' | 'all';

type AppAbility = PureAbility<[string, AppSubjects], PrismaQuery>;

export type { AppAbility };

export interface UserContext {
  id: string;
  role: Role;
  organizationId?: string;
}

/**
 * Build CASL abilities for a given user context.
 * Import and call this wherever you need fine-grained permission checks.
 *
 * Example:
 *   const ability = defineAbilitiesFor(req.user);
 *   if (ability.can('update', subject('Post', post))) { ... }
 */
export function defineAbilitiesFor(user: UserContext): AppAbility {
  const builder = new AbilityBuilder<AppAbility>(createPrismaAbility);
  const { can, cannot, build } = builder;

  switch (user.role) {
    case Role.ADMIN:
      // Admins can do everything
      can('manage', 'all');
      break;

    case Role.OWNER:
      // Owners can manage their own organization and its resources
      can('manage', 'Organization', { id: user.organizationId });
      can('read', 'Organization');
      can('manage', 'Post', { organizationId: user.organizationId });
      can('manage', 'User', { organizationId: user.organizationId });
      // Owners cannot delete other owners or admins
      cannot('delete', 'User', { role: { in: [Role.ADMIN, Role.OWNER] } });
      // But they can always manage their own profile
      can('manage', 'User', { id: user.id });
      break;

    case Role.USER:
      // Regular users can read organizations they belong to
      can('read', 'Organization', { id: user.organizationId });
      // They can manage their own profile
      can('read', 'User', { id: user.id });
      can('update', 'User', { id: user.id });
      // They can create posts and manage their own
      can('create', 'Post');
      can('read', 'Post', { organizationId: user.organizationId });
      can('update', 'Post', { authorId: user.id });
      can('delete', 'Post', { authorId: user.id });
      break;

    default:
      // No permissions by default
      break;
  }

  return build();
}
`
    : `${abilitiesImport}
import { Role } from './roles.js';

type Actions = 'manage' | 'create' | 'read' | 'update' | 'delete';
type Subjects = 'User' | 'Post' | 'Organization' | 'all';

type AppAbility = MongoAbility<[Actions, Subjects]>;

export type { AppAbility };

export interface UserContext {
  id: string;
  role: Role;
  organizationId?: string;
}

/**
 * Build CASL abilities for a given user context.
 * Import and call this wherever you need fine-grained permission checks.
 *
 * Example:
 *   const ability = defineAbilitiesFor(req.user);
 *   if (ability.can('update', subject('Post', post))) { ... }
 */
export function defineAbilitiesFor(user: UserContext): AppAbility {
  const { can, cannot, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

  switch (user.role) {
    case Role.ADMIN:
      // Admins can do everything
      can('manage', 'all');
      break;

    case Role.OWNER:
      // Owners can manage their own organization and its resources
      can('manage', 'Organization', { id: user.organizationId });
      can('read', 'Organization');
      can('manage', 'Post', { organizationId: user.organizationId });
      can('manage', 'User', { organizationId: user.organizationId });
      // Owners cannot delete other owners or admins
      cannot('delete', 'User', { role: { $in: [Role.ADMIN, Role.OWNER] } });
      // But they can always manage their own profile
      can('manage', 'User', { id: user.id });
      break;

    case Role.USER:
      // Regular users can read organizations they belong to
      can('read', 'Organization', { id: user.organizationId });
      // They can manage their own profile
      can('read', 'User', { id: user.id });
      can('update', 'User', { id: user.id });
      // They can create posts and manage their own
      can('create', 'Post');
      can('read', 'Post', { organizationId: user.organizationId });
      can('update', 'Post', { authorId: user.id });
      can('delete', 'Post', { authorId: user.id });
      break;

    default:
      // No permissions by default
      break;
  }

  return build();
}
`;

  await writeFile(path.join(rbacDir, 'abilities.ts'), abilitiesContent);
}

// ═══════════════════════════════════════════════════════════════════════════
// Fastify
// ═══════════════════════════════════════════════════════════════════════════

async function writeFastifyFiles(rbacDir: string, usePrisma: boolean) {
  // roles.ts
  await writeFile(path.join(rbacDir, 'roles.ts'), `export enum Role {
  ADMIN = 'admin',
  USER = 'user',
  OWNER = 'owner',
}
`);

  // rbac.hook.ts
  await writeFile(path.join(rbacDir, 'rbac.hook.ts'), `import type { FastifyRequest, FastifyReply } from 'fastify';
import { Role } from './roles.js';

/**
 * Fastify preHandler hook factory that restricts access to users with
 * specific roles.  Assumes request.user has been populated by an auth
 * hook upstream.
 *
 * Usage:
 *   app.delete('/users/:id', { preHandler: [requireRole(Role.ADMIN, Role.OWNER)] }, handler);
 */
export function requireRole(...roles: Role[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const user = (request as any).user;

    if (!user || !user.role) {
      return reply.status(403).send({ error: 'User role not found in request' });
    }

    if (!roles.includes(user.role)) {
      return reply.status(403).send({
        error: \`Insufficient permissions. Required: \${roles.join(', ')}\`,
      });
    }
  };
}
`);

  // abilities.ts
  const abilitiesImport = usePrisma
    ? `import { AbilityBuilder, PureAbility } from '@casl/ability';
import { createPrismaAbility, PrismaQuery, Subjects } from '@casl/prisma';`
    : `import { AbilityBuilder, createMongoAbility, MongoAbility } from '@casl/ability';`;

  const abilitiesContent = usePrisma
    ? `${abilitiesImport}
import { Role } from './roles.js';

// Define the subject types that match your Prisma models.
// Extend this union as you add more models.
type AppSubjects = 'User' | 'Post' | 'Organization' | 'all';

type AppAbility = PureAbility<[string, AppSubjects], PrismaQuery>;

export type { AppAbility };

export interface UserContext {
  id: string;
  role: Role;
  organizationId?: string;
}

/**
 * Build CASL abilities for a given user context.
 * Import and call this wherever you need fine-grained permission checks.
 *
 * Example:
 *   const ability = defineAbilitiesFor(request.user);
 *   if (ability.can('update', subject('Post', post))) { ... }
 */
export function defineAbilitiesFor(user: UserContext): AppAbility {
  const builder = new AbilityBuilder<AppAbility>(createPrismaAbility);
  const { can, cannot, build } = builder;

  switch (user.role) {
    case Role.ADMIN:
      // Admins can do everything
      can('manage', 'all');
      break;

    case Role.OWNER:
      // Owners can manage their own organization and its resources
      can('manage', 'Organization', { id: user.organizationId });
      can('read', 'Organization');
      can('manage', 'Post', { organizationId: user.organizationId });
      can('manage', 'User', { organizationId: user.organizationId });
      // Owners cannot delete other owners or admins
      cannot('delete', 'User', { role: { in: [Role.ADMIN, Role.OWNER] } });
      // But they can always manage their own profile
      can('manage', 'User', { id: user.id });
      break;

    case Role.USER:
      // Regular users can read organizations they belong to
      can('read', 'Organization', { id: user.organizationId });
      // They can manage their own profile
      can('read', 'User', { id: user.id });
      can('update', 'User', { id: user.id });
      // They can create posts and manage their own
      can('create', 'Post');
      can('read', 'Post', { organizationId: user.organizationId });
      can('update', 'Post', { authorId: user.id });
      can('delete', 'Post', { authorId: user.id });
      break;

    default:
      // No permissions by default
      break;
  }

  return build();
}
`
    : `${abilitiesImport}
import { Role } from './roles.js';

type Actions = 'manage' | 'create' | 'read' | 'update' | 'delete';
type Subjects = 'User' | 'Post' | 'Organization' | 'all';

type AppAbility = MongoAbility<[Actions, Subjects]>;

export type { AppAbility };

export interface UserContext {
  id: string;
  role: Role;
  organizationId?: string;
}

/**
 * Build CASL abilities for a given user context.
 * Import and call this wherever you need fine-grained permission checks.
 *
 * Example:
 *   const ability = defineAbilitiesFor(request.user);
 *   if (ability.can('update', subject('Post', post))) { ... }
 */
export function defineAbilitiesFor(user: UserContext): AppAbility {
  const { can, cannot, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

  switch (user.role) {
    case Role.ADMIN:
      // Admins can do everything
      can('manage', 'all');
      break;

    case Role.OWNER:
      // Owners can manage their own organization and its resources
      can('manage', 'Organization', { id: user.organizationId });
      can('read', 'Organization');
      can('manage', 'Post', { organizationId: user.organizationId });
      can('manage', 'User', { organizationId: user.organizationId });
      // Owners cannot delete other owners or admins
      cannot('delete', 'User', { role: { $in: [Role.ADMIN, Role.OWNER] } });
      // But they can always manage their own profile
      can('manage', 'User', { id: user.id });
      break;

    case Role.USER:
      // Regular users can read organizations they belong to
      can('read', 'Organization', { id: user.organizationId });
      // They can manage their own profile
      can('read', 'User', { id: user.id });
      can('update', 'User', { id: user.id });
      // They can create posts and manage their own
      can('create', 'Post');
      can('read', 'Post', { organizationId: user.organizationId });
      can('update', 'Post', { authorId: user.id });
      can('delete', 'Post', { authorId: user.id });
      break;

    default:
      // No permissions by default
      break;
  }

  return build();
}
`;

  await writeFile(path.join(rbacDir, 'abilities.ts'), abilitiesContent);
}
