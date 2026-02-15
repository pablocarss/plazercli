import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const zodInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, dependencies } = opts;

  const validationDir = path.join(apiDir, 'src', 'common', 'validation');
  const schemasDir = path.join(validationDir, 'schemas');

  await ensureDir(validationDir);
  await ensureDir(schemasDir);

  // ── Shared example schemas ──────────────────────────────────────────────
  await writeFile(path.join(schemasDir, 'example.schema.ts'), `import { z } from 'zod';

// ── User ──────────────────────────────────────────────────────────────────

export const CreateUserSchema = z.object({
  name: z
    .string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(100, 'Nome deve ter no maximo 100 caracteres'),
  email: z
    .string()
    .email('Email invalido'),
  password: z
    .string()
    .min(8, 'Senha deve ter pelo menos 8 caracteres')
    .max(128, 'Senha deve ter no maximo 128 caracteres')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)/,
      'Senha deve conter pelo menos uma letra minuscula, uma maiuscula e um numero',
    ),
});

export type CreateUserDto = z.infer<typeof CreateUserSchema>;

// ── Login ─────────────────────────────────────────────────────────────────

export const LoginSchema = z.object({
  email: z
    .string()
    .email('Email invalido'),
  password: z
    .string()
    .min(1, 'Senha e obrigatoria'),
});

export type LoginDto = z.infer<typeof LoginSchema>;

// ── Update Profile ────────────────────────────────────────────────────────

export const UpdateProfileSchema = z.object({
  name: z
    .string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(100, 'Nome deve ter no maximo 100 caracteres')
    .optional(),
  avatarUrl: z
    .string()
    .url('URL do avatar invalida')
    .optional(),
});

export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>;

// ── Pagination ────────────────────────────────────────────────────────────

export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type PaginationDto = z.infer<typeof PaginationSchema>;

// ── ID Param ──────────────────────────────────────────────────────────────

export const IdParamSchema = z.object({
  id: z.string().uuid('ID deve ser um UUID valido'),
});

export type IdParamDto = z.infer<typeof IdParamSchema>;
`);

  // ── Framework-specific validation infrastructure ────────────────────────

  if (config.backend === 'nestjs') {
    await writeFile(path.join(validationDir, 'zod-validation.pipe.ts'), `import { BadRequestException, type PipeTransform, Injectable } from '@nestjs/common';
import { ZodSchema, ZodError } from 'zod';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodSchema) {}

  transform(value: unknown) {
    const result = this.schema.safeParse(value);

    if (!result.success) {
      const errors = this.formatErrors(result.error);
      throw new BadRequestException({
        message: 'Erro de validacao',
        errors,
      });
    }

    return result.data;
  }

  private formatErrors(error: ZodError): Record<string, string[]> {
    const formatted: Record<string, string[]> = {};

    for (const issue of error.issues) {
      const path = issue.path.join('.') || '_root';
      if (!formatted[path]) {
        formatted[path] = [];
      }
      formatted[path].push(issue.message);
    }

    return formatted;
  }
}

/**
 * Usage in a NestJS controller:
 *
 * import { ZodValidationPipe } from '../common/validation/zod-validation.pipe';
 * import { CreateUserSchema, CreateUserDto } from '../common/validation/schemas/example.schema';
 *
 * @Post()
 * create(@Body(new ZodValidationPipe(CreateUserSchema)) dto: CreateUserDto) {
 *   return this.usersService.create(dto);
 * }
 */
`);

    dependencies['nestjs-zod'] = deps['nestjs-zod'];
  } else {
    // Express / Fastify
    if (config.backend === 'express') {
      await writeFile(path.join(validationDir, 'validate.ts'), `import type { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

/**
 * Express middleware factory that validates req.body against a Zod schema.
 * On success, replaces req.body with the parsed (and coerced) data.
 * On failure, responds with 400 and structured validation errors.
 *
 * Usage:
 *   import { validate } from '../common/validation/validate';
 *   import { CreateUserSchema } from '../common/validation/schemas/example.schema';
 *
 *   router.post('/users', validate(CreateUserSchema), (req, res) => {
 *     // req.body is fully typed and validated
 *     res.json(req.body);
 *   });
 */
export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = formatZodErrors(result.error);
      return res.status(400).json({
        message: 'Erro de validacao',
        errors,
      });
    }

    req.body = result.data;
    next();
  };
}

/**
 * Validates query parameters against a Zod schema.
 *
 * Usage:
 *   import { validateQuery } from '../common/validation/validate';
 *   import { PaginationSchema } from '../common/validation/schemas/example.schema';
 *
 *   router.get('/users', validateQuery(PaginationSchema), (req, res) => {
 *     const { page, limit } = req.query as any;
 *   });
 */
export function validateQuery(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      const errors = formatZodErrors(result.error);
      return res.status(400).json({
        message: 'Erro de validacao',
        errors,
      });
    }

    (req as any).validatedQuery = result.data;
    next();
  };
}

/**
 * Validates route parameters against a Zod schema.
 *
 * Usage:
 *   import { validateParams } from '../common/validation/validate';
 *   import { IdParamSchema } from '../common/validation/schemas/example.schema';
 *
 *   router.get('/users/:id', validateParams(IdParamSchema), (req, res) => {
 *     const { id } = req.params;
 *   });
 */
export function validateParams(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      const errors = formatZodErrors(result.error);
      return res.status(400).json({
        message: 'Erro de validacao',
        errors,
      });
    }

    req.params = result.data;
    next();
  };
}

function formatZodErrors(error: ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const path = issue.path.join('.') || '_root';
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(issue.message);
  }

  return formatted;
}
`);
    } else {
      // Fastify
      await writeFile(path.join(validationDir, 'validate.ts'), `import type { FastifyRequest, FastifyReply, HookHandlerDoneFunction } from 'fastify';
import { ZodSchema, ZodError } from 'zod';

/**
 * Fastify preHandler hook factory that validates request.body against a Zod schema.
 * On success, replaces request.body with the parsed (and coerced) data.
 * On failure, responds with 400 and structured validation errors.
 *
 * Usage:
 *   import { validate } from '../common/validation/validate';
 *   import { CreateUserSchema } from '../common/validation/schemas/example.schema';
 *
 *   app.post('/users', { preHandler: validate(CreateUserSchema) }, async (request) => {
 *     // request.body is fully validated
 *     return request.body;
 *   });
 */
export function validate(schema: ZodSchema) {
  return (request: FastifyRequest, reply: FastifyReply, done: HookHandlerDoneFunction) => {
    const result = schema.safeParse(request.body);

    if (!result.success) {
      const errors = formatZodErrors(result.error);
      reply.status(400).send({
        message: 'Erro de validacao',
        errors,
      });
      return;
    }

    request.body = result.data;
    done();
  };
}

/**
 * Validates query parameters against a Zod schema.
 *
 * Usage:
 *   import { validateQuery } from '../common/validation/validate';
 *   import { PaginationSchema } from '../common/validation/schemas/example.schema';
 *
 *   app.get('/users', { preHandler: validateQuery(PaginationSchema) }, async (request) => {
 *     const query = (request as any).validatedQuery;
 *   });
 */
export function validateQuery(schema: ZodSchema) {
  return (request: FastifyRequest, reply: FastifyReply, done: HookHandlerDoneFunction) => {
    const result = schema.safeParse(request.query);

    if (!result.success) {
      const errors = formatZodErrors(result.error);
      reply.status(400).send({
        message: 'Erro de validacao',
        errors,
      });
      return;
    }

    (request as any).validatedQuery = result.data;
    done();
  };
}

/**
 * Validates route parameters against a Zod schema.
 *
 * Usage:
 *   import { validateParams } from '../common/validation/validate';
 *   import { IdParamSchema } from '../common/validation/schemas/example.schema';
 *
 *   app.get('/users/:id', { preHandler: validateParams(IdParamSchema) }, async (request) => {
 *     const { id } = request.params as any;
 *   });
 */
export function validateParams(schema: ZodSchema) {
  return (request: FastifyRequest, reply: FastifyReply, done: HookHandlerDoneFunction) => {
    const result = schema.safeParse(request.params);

    if (!result.success) {
      const errors = formatZodErrors(result.error);
      reply.status(400).send({
        message: 'Erro de validacao',
        errors,
      });
      return;
    }

    (request as any).validatedParams = result.data;
    done();
  };
}

function formatZodErrors(error: ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const path = issue.path.join('.') || '_root';
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(issue.message);
  }

  return formatted;
}
`);
    }
  }

  // ── Dependencies ────────────────────────────────────────────────────────

  dependencies['zod'] = deps.zod;
};
