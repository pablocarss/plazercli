import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';

export const organizationsInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries } = opts;

  const orgDir = path.join(apiDir, 'src', 'organizations');
  await ensureDir(orgDir);

  envEntries.push({
    key: 'APP_URL',
    value: 'http://localhost:3000',
    category: 'Organizations',
    comment: 'Base URL for invite links',
  });

  // ──────────────────────────────────────────────
  // NestJS backend
  // ──────────────────────────────────────────────
  if (config.backend === 'nestjs') {
    // ── DTOs ──
    await ensureDir(path.join(orgDir, 'dto'));

    await writeFile(path.join(orgDir, 'dto', 'create-organization.dto.ts'), `export class CreateOrganizationDto {
  name: string;
  slug?: string;
  description?: string;
}

export class UpdateOrganizationDto {
  name?: string;
  description?: string;
}

export class InviteMemberDto {
  email: string;
  role?: 'admin' | 'member';
}
`);

    // ── Service ──
    await writeFile(path.join(orgDir, 'organizations.service.ts'), `import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CreateOrganizationDto, UpdateOrganizationDto, InviteMemberDto } from './dto/create-organization.dto';

export type OrgRole = 'owner' | 'admin' | 'member';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  createdAt: Date;
}

export interface OrgMember {
  id: string;
  userId: string;
  email: string;
  orgId: string;
  role: OrgRole;
  joinedAt: Date;
}

@Injectable()
export class OrganizationsService {
  constructor(private configService: ConfigService) {}

  async create(dto: CreateOrganizationDto, ownerId: string): Promise<Organization> {
    const slug = dto.slug || this.generateSlug(dto.name);

    // TODO: Persist organization to database
    const org: Organization = {
      id: 'org-' + Date.now(),
      name: dto.name,
      slug,
      description: dto.description,
      createdAt: new Date(),
    };

    // TODO: Create owner membership record
    // await this.addMember(org.id, ownerId, ownerEmail, 'owner');

    return org;
  }

  async findAll(userId: string): Promise<Organization[]> {
    // TODO: Query organizations where user is a member
    return [];
  }

  async findById(orgId: string, userId: string): Promise<Organization> {
    // TODO: Query organization by ID and verify user membership
    throw new NotFoundException(\`Organization \${orgId} not found\`);
  }

  async update(orgId: string, dto: UpdateOrganizationDto, userId: string): Promise<Organization> {
    // TODO: Verify user has admin/owner role in org
    // TODO: Update organization in database
    throw new NotFoundException(\`Organization \${orgId} not found\`);
  }

  async delete(orgId: string, userId: string): Promise<void> {
    // TODO: Verify user is owner of org
    // TODO: Delete organization and all memberships from database
  }

  async inviteMember(orgId: string, dto: InviteMemberDto, inviterId: string): Promise<{ inviteLink: string }> {
    // TODO: Verify inviter has admin/owner role in org
    // TODO: Check if user is already a member

    const role = dto.role || 'member';
    const appUrl = this.configService.get<string>('APP_URL', 'http://localhost:3000');

    // TODO: Create pending invitation record in database
    const inviteToken = this.generateInviteToken();
    const inviteLink = \`\${appUrl}/invite/\${inviteToken}\`;

    // TODO: Send invitation email to dto.email with inviteLink

    return { inviteLink };
  }

  async acceptInvite(inviteToken: string, userId: string): Promise<OrgMember> {
    // TODO: Look up invitation by token, verify it is not expired
    // TODO: Create membership record for the user
    // TODO: Mark invitation as accepted
    throw new NotFoundException('Invalid or expired invite token');
  }

  async removeMember(orgId: string, memberId: string, removerId: string): Promise<void> {
    // TODO: Verify remover has admin/owner role
    // TODO: Prevent removing the last owner
    // TODO: Delete membership record from database
  }

  async listMembers(orgId: string, userId: string): Promise<OrgMember[]> {
    // TODO: Verify user is a member of the org
    // TODO: Query all members for the org
    return [];
  }

  async updateMemberRole(orgId: string, memberId: string, role: OrgRole, updaterId: string): Promise<OrgMember> {
    // TODO: Verify updater is owner (only owners can change roles)
    // TODO: Prevent demoting the last owner
    // TODO: Update membership role in database
    throw new NotFoundException(\`Member \${memberId} not found\`);
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private generateInviteToken(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
}
`);

    // ── Controller ──
    await writeFile(path.join(orgDir, 'organizations.controller.ts'), `import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto, UpdateOrganizationDto, InviteMemberDto } from './dto/create-organization.dto';

// TODO: Import your auth guard (e.g. JwtAuthGuard)
// import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('organizations')
// @UseGuards(JwtAuthGuard)
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Post()
  async create(@Body() dto: CreateOrganizationDto, @Req() req: any) {
    const userId = req.user?.id || req.user?.sub;
    return this.organizationsService.create(dto, userId);
  }

  @Get()
  async findAll(@Req() req: any) {
    const userId = req.user?.id || req.user?.sub;
    return this.organizationsService.findAll(userId);
  }

  @Get(':orgId')
  async findOne(@Param('orgId') orgId: string, @Req() req: any) {
    const userId = req.user?.id || req.user?.sub;
    return this.organizationsService.findById(orgId, userId);
  }

  @Put(':orgId')
  async update(
    @Param('orgId') orgId: string,
    @Body() dto: UpdateOrganizationDto,
    @Req() req: any,
  ) {
    const userId = req.user?.id || req.user?.sub;
    return this.organizationsService.update(orgId, dto, userId);
  }

  @Delete(':orgId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('orgId') orgId: string, @Req() req: any) {
    const userId = req.user?.id || req.user?.sub;
    return this.organizationsService.delete(orgId, userId);
  }

  @Post(':orgId/invite')
  async inviteMember(
    @Param('orgId') orgId: string,
    @Body() dto: InviteMemberDto,
    @Req() req: any,
  ) {
    const userId = req.user?.id || req.user?.sub;
    return this.organizationsService.inviteMember(orgId, dto, userId);
  }

  @Post('invite/:token/accept')
  async acceptInvite(@Param('token') token: string, @Req() req: any) {
    const userId = req.user?.id || req.user?.sub;
    return this.organizationsService.acceptInvite(token, userId);
  }

  @Delete(':orgId/members/:memberId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeMember(
    @Param('orgId') orgId: string,
    @Param('memberId') memberId: string,
    @Req() req: any,
  ) {
    const userId = req.user?.id || req.user?.sub;
    return this.organizationsService.removeMember(orgId, memberId, userId);
  }

  @Get(':orgId/members')
  async listMembers(@Param('orgId') orgId: string, @Req() req: any) {
    const userId = req.user?.id || req.user?.sub;
    return this.organizationsService.listMembers(orgId, userId);
  }

  @Put(':orgId/members/:memberId/role')
  async updateMemberRole(
    @Param('orgId') orgId: string,
    @Param('memberId') memberId: string,
    @Body('role') role: 'owner' | 'admin' | 'member',
    @Req() req: any,
  ) {
    const userId = req.user?.id || req.user?.sub;
    return this.organizationsService.updateMemberRole(orgId, memberId, role, userId);
  }
}
`);

    // ── Module ──
    await writeFile(path.join(orgDir, 'organizations.module.ts'), `import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { OrganizationsController } from './organizations.controller';
import { OrganizationsService } from './organizations.service';

@Module({
  imports: [ConfigModule],
  controllers: [OrganizationsController],
  providers: [OrganizationsService],
  exports: [OrganizationsService],
})
export class OrganizationsModule {}
`);

  // ──────────────────────────────────────────────
  // Express backend
  // ──────────────────────────────────────────────
  } else if (config.backend === 'express') {
    // ── Service ──
    await writeFile(path.join(orgDir, 'organizations.service.ts'), `export type OrgRole = 'owner' | 'admin' | 'member';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  createdAt: Date;
}

export interface OrgMember {
  id: string;
  userId: string;
  email: string;
  orgId: string;
  role: OrgRole;
  joinedAt: Date;
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function generateInviteToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export async function createOrganization(
  data: { name: string; slug?: string; description?: string },
  ownerId: string,
): Promise<Organization> {
  const slug = data.slug || generateSlug(data.name);

  // TODO: Persist organization to database
  const org: Organization = {
    id: 'org-' + Date.now(),
    name: data.name,
    slug,
    description: data.description,
    createdAt: new Date(),
  };

  // TODO: Create owner membership record
  // await addMemberToOrg(org.id, ownerId, ownerEmail, 'owner');

  return org;
}

export async function listOrganizations(userId: string): Promise<Organization[]> {
  // TODO: Query organizations where user is a member
  return [];
}

export async function getOrganization(orgId: string, userId: string): Promise<Organization | null> {
  // TODO: Query organization by ID and verify user membership
  return null;
}

export async function updateOrganization(
  orgId: string,
  data: { name?: string; description?: string },
  userId: string,
): Promise<Organization | null> {
  // TODO: Verify user has admin/owner role in org
  // TODO: Update organization in database
  return null;
}

export async function deleteOrganization(orgId: string, userId: string): Promise<boolean> {
  // TODO: Verify user is owner of org
  // TODO: Delete organization and all memberships from database
  return false;
}

export async function inviteMember(
  orgId: string,
  data: { email: string; role?: 'admin' | 'member' },
  inviterId: string,
): Promise<{ inviteLink: string }> {
  // TODO: Verify inviter has admin/owner role in org
  // TODO: Check if user is already a member

  const appUrl = process.env.APP_URL || 'http://localhost:3000';
  const inviteToken = generateInviteToken();
  const inviteLink = \`\${appUrl}/invite/\${inviteToken}\`;

  // TODO: Create pending invitation record in database
  // TODO: Send invitation email to data.email with inviteLink

  return { inviteLink };
}

export async function acceptInvite(
  inviteToken: string,
  userId: string,
): Promise<OrgMember | null> {
  // TODO: Look up invitation by token, verify it is not expired
  // TODO: Create membership record for the user
  // TODO: Mark invitation as accepted
  return null;
}

export async function removeMember(
  orgId: string,
  memberId: string,
  removerId: string,
): Promise<boolean> {
  // TODO: Verify remover has admin/owner role
  // TODO: Prevent removing the last owner
  // TODO: Delete membership record from database
  return false;
}

export async function listMembers(orgId: string, userId: string): Promise<OrgMember[]> {
  // TODO: Verify user is a member of the org
  // TODO: Query all members for the org
  return [];
}

export async function updateMemberRole(
  orgId: string,
  memberId: string,
  role: OrgRole,
  updaterId: string,
): Promise<OrgMember | null> {
  // TODO: Verify updater is owner (only owners can change roles)
  // TODO: Prevent demoting the last owner
  // TODO: Update membership role in database
  return null;
}
`);

    // ── Routes ──
    await writeFile(path.join(orgDir, 'organizations.routes.ts'), `import { Router } from 'express';
import type { Request, Response } from 'express';
import {
  createOrganization,
  listOrganizations,
  getOrganization,
  updateOrganization,
  deleteOrganization,
  inviteMember,
  acceptInvite,
  removeMember,
  listMembers,
  updateMemberRole,
} from './organizations.service.js';

// TODO: Import your auth middleware
// import { authMiddleware } from '../auth/auth.middleware.js';

const organizationsRouter = Router();

// TODO: Uncomment to protect all routes
// organizationsRouter.use(authMiddleware);

// Create organization
organizationsRouter.post('/', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id || (req as any).user?.sub;
    const org = await createOrganization(req.body, userId);
    res.status(201).json(org);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// List user's organizations
organizationsRouter.get('/', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id || (req as any).user?.sub;
    const orgs = await listOrganizations(userId);
    res.json(orgs);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get single organization
organizationsRouter.get('/:orgId', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id || (req as any).user?.sub;
    const org = await getOrganization(req.params.orgId, userId);
    if (!org) return res.status(404).json({ error: 'Organization not found' });
    res.json(org);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update organization
organizationsRouter.put('/:orgId', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id || (req as any).user?.sub;
    const org = await updateOrganization(req.params.orgId, req.body, userId);
    if (!org) return res.status(404).json({ error: 'Organization not found' });
    res.json(org);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Delete organization
organizationsRouter.delete('/:orgId', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id || (req as any).user?.sub;
    const deleted = await deleteOrganization(req.params.orgId, userId);
    if (!deleted) return res.status(404).json({ error: 'Organization not found' });
    res.status(204).send();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Invite member to organization
organizationsRouter.post('/:orgId/invite', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id || (req as any).user?.sub;
    const result = await inviteMember(req.params.orgId, req.body, userId);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Accept invitation
organizationsRouter.post('/invite/:token/accept', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id || (req as any).user?.sub;
    const member = await acceptInvite(req.params.token, userId);
    if (!member) return res.status(404).json({ error: 'Invalid or expired invite' });
    res.json(member);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// List organization members
organizationsRouter.get('/:orgId/members', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id || (req as any).user?.sub;
    const members = await listMembers(req.params.orgId, userId);
    res.json(members);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Remove member from organization
organizationsRouter.delete('/:orgId/members/:memberId', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id || (req as any).user?.sub;
    const removed = await removeMember(req.params.orgId, req.params.memberId, userId);
    if (!removed) return res.status(404).json({ error: 'Member not found' });
    res.status(204).send();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update member role
organizationsRouter.put('/:orgId/members/:memberId/role', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id || (req as any).user?.sub;
    const member = await updateMemberRole(
      req.params.orgId,
      req.params.memberId,
      req.body.role,
      userId,
    );
    if (!member) return res.status(404).json({ error: 'Member not found' });
    res.json(member);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export { organizationsRouter };
`);

  // ──────────────────────────────────────────────
  // Fastify backend
  // ──────────────────────────────────────────────
  } else {
    // ── Service ──
    await writeFile(path.join(orgDir, 'organizations.service.ts'), `export type OrgRole = 'owner' | 'admin' | 'member';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  createdAt: Date;
}

export interface OrgMember {
  id: string;
  userId: string;
  email: string;
  orgId: string;
  role: OrgRole;
  joinedAt: Date;
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function generateInviteToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export async function createOrganization(
  data: { name: string; slug?: string; description?: string },
  ownerId: string,
): Promise<Organization> {
  const slug = data.slug || generateSlug(data.name);

  // TODO: Persist organization to database
  const org: Organization = {
    id: 'org-' + Date.now(),
    name: data.name,
    slug,
    description: data.description,
    createdAt: new Date(),
  };

  // TODO: Create owner membership record
  // await addMemberToOrg(org.id, ownerId, ownerEmail, 'owner');

  return org;
}

export async function listOrganizations(userId: string): Promise<Organization[]> {
  // TODO: Query organizations where user is a member
  return [];
}

export async function getOrganization(orgId: string, userId: string): Promise<Organization | null> {
  // TODO: Query organization by ID and verify user membership
  return null;
}

export async function updateOrganization(
  orgId: string,
  data: { name?: string; description?: string },
  userId: string,
): Promise<Organization | null> {
  // TODO: Verify user has admin/owner role in org
  // TODO: Update organization in database
  return null;
}

export async function deleteOrganization(orgId: string, userId: string): Promise<boolean> {
  // TODO: Verify user is owner of org
  // TODO: Delete organization and all memberships from database
  return false;
}

export async function inviteMember(
  orgId: string,
  data: { email: string; role?: 'admin' | 'member' },
  inviterId: string,
): Promise<{ inviteLink: string }> {
  // TODO: Verify inviter has admin/owner role in org
  // TODO: Check if user is already a member

  const appUrl = process.env.APP_URL || 'http://localhost:3000';
  const inviteToken = generateInviteToken();
  const inviteLink = \`\${appUrl}/invite/\${inviteToken}\`;

  // TODO: Create pending invitation record in database
  // TODO: Send invitation email to data.email with inviteLink

  return { inviteLink };
}

export async function acceptInvite(
  inviteToken: string,
  userId: string,
): Promise<OrgMember | null> {
  // TODO: Look up invitation by token, verify it is not expired
  // TODO: Create membership record for the user
  // TODO: Mark invitation as accepted
  return null;
}

export async function removeMember(
  orgId: string,
  memberId: string,
  removerId: string,
): Promise<boolean> {
  // TODO: Verify remover has admin/owner role
  // TODO: Prevent removing the last owner
  // TODO: Delete membership record from database
  return false;
}

export async function listMembers(orgId: string, userId: string): Promise<OrgMember[]> {
  // TODO: Verify user is a member of the org
  // TODO: Query all members for the org
  return [];
}

export async function updateMemberRole(
  orgId: string,
  memberId: string,
  role: OrgRole,
  updaterId: string,
): Promise<OrgMember | null> {
  // TODO: Verify updater is owner (only owners can change roles)
  // TODO: Prevent demoting the last owner
  // TODO: Update membership role in database
  return null;
}
`);

    // ── Routes (Fastify plugin) ──
    await writeFile(path.join(orgDir, 'organizations.routes.ts'), `import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

// TODO: Import your auth hook
// import { authHook } from '../auth/auth.hook.js';

import {
  createOrganization,
  listOrganizations,
  getOrganization,
  updateOrganization,
  deleteOrganization,
  inviteMember,
  acceptInvite,
  removeMember,
  listMembers,
  updateMemberRole,
} from './organizations.service.js';

export async function organizationRoutes(app: FastifyInstance) {
  // TODO: Uncomment to protect all routes
  // app.addHook('onRequest', authHook);

  // Create organization
  app.post('/api/organizations', async (request: FastifyRequest, reply: FastifyReply) => {
    const userId = (request as any).user?.id || (request as any).user?.sub;
    const body = request.body as { name: string; slug?: string; description?: string };
    const org = await createOrganization(body, userId);
    return reply.status(201).send(org);
  });

  // List user's organizations
  app.get('/api/organizations', async (request: FastifyRequest) => {
    const userId = (request as any).user?.id || (request as any).user?.sub;
    return listOrganizations(userId);
  });

  // Get single organization
  app.get('/api/organizations/:orgId', async (request: FastifyRequest, reply: FastifyReply) => {
    const { orgId } = request.params as { orgId: string };
    const userId = (request as any).user?.id || (request as any).user?.sub;
    const org = await getOrganization(orgId, userId);
    if (!org) return reply.status(404).send({ error: 'Organization not found' });
    return org;
  });

  // Update organization
  app.put('/api/organizations/:orgId', async (request: FastifyRequest, reply: FastifyReply) => {
    const { orgId } = request.params as { orgId: string };
    const userId = (request as any).user?.id || (request as any).user?.sub;
    const body = request.body as { name?: string; description?: string };
    const org = await updateOrganization(orgId, body, userId);
    if (!org) return reply.status(404).send({ error: 'Organization not found' });
    return org;
  });

  // Delete organization
  app.delete('/api/organizations/:orgId', async (request: FastifyRequest, reply: FastifyReply) => {
    const { orgId } = request.params as { orgId: string };
    const userId = (request as any).user?.id || (request as any).user?.sub;
    const deleted = await deleteOrganization(orgId, userId);
    if (!deleted) return reply.status(404).send({ error: 'Organization not found' });
    return reply.status(204).send();
  });

  // Invite member to organization
  app.post('/api/organizations/:orgId/invite', async (request: FastifyRequest) => {
    const { orgId } = request.params as { orgId: string };
    const userId = (request as any).user?.id || (request as any).user?.sub;
    const body = request.body as { email: string; role?: 'admin' | 'member' };
    return inviteMember(orgId, body, userId);
  });

  // Accept invitation
  app.post('/api/organizations/invite/:token/accept', async (request: FastifyRequest, reply: FastifyReply) => {
    const { token } = request.params as { token: string };
    const userId = (request as any).user?.id || (request as any).user?.sub;
    const member = await acceptInvite(token, userId);
    if (!member) return reply.status(404).send({ error: 'Invalid or expired invite' });
    return member;
  });

  // List organization members
  app.get('/api/organizations/:orgId/members', async (request: FastifyRequest) => {
    const { orgId } = request.params as { orgId: string };
    const userId = (request as any).user?.id || (request as any).user?.sub;
    return listMembers(orgId, userId);
  });

  // Remove member from organization
  app.delete('/api/organizations/:orgId/members/:memberId', async (request: FastifyRequest, reply: FastifyReply) => {
    const { orgId, memberId } = request.params as { orgId: string; memberId: string };
    const userId = (request as any).user?.id || (request as any).user?.sub;
    const removed = await removeMember(orgId, memberId, userId);
    if (!removed) return reply.status(404).send({ error: 'Member not found' });
    return reply.status(204).send();
  });

  // Update member role
  app.put('/api/organizations/:orgId/members/:memberId/role', async (request: FastifyRequest, reply: FastifyReply) => {
    const { orgId, memberId } = request.params as { orgId: string; memberId: string };
    const userId = (request as any).user?.id || (request as any).user?.sub;
    const body = request.body as { role: 'owner' | 'admin' | 'member' };
    const member = await updateMemberRole(orgId, memberId, body.role, userId);
    if (!member) return reply.status(404).send({ error: 'Member not found' });
    return member;
  });
}
`);
  }
};
