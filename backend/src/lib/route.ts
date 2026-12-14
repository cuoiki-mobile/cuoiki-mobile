import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import express, { Router, type Request, type RequestHandler, type Response } from 'express';
import { env } from '../config/env.js';
import { authenticate, type AuthUser } from '../middleware/auth.js';
import { AppError, ERROR_CODES } from './errors.js';
import { z } from './zod.js';

export const API_PREFIX = '/api/v1';
export const registry = new OpenAPIRegistry();
registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

const errorBody = registry.register(
  'Error',
  z.object({
    error: z.object({
      code: z.enum(ERROR_CODES),
      message: z.string(),
      details: z.record(z.string(), z.unknown()).optional(),
    }),
  }),
);

/** guest: bỏ qua token. optional: có token thì nhận ra người dùng. */
type Access = 'guest' | 'optional' | 'user' | 'admin';
type UserOf<A extends Access> = A extends 'user' | 'admin'
  ? AuthUser
  : A extends 'optional'
    ? AuthUser | null
    : null;

interface RouteDef<A extends Access, P extends z.ZodType, Q extends z.ZodType, B extends z.ZodType> {
  access: A;
  summary: string;
  params?: P;
  query?: Q;
  body?: B;
  /** Body trong tài liệu, khi schema kiểm tra cố ý lỏng hơn (một phần tử sai không làm hỏng cả lô). */
  bodyDoc?: z.ZodType;
  /** Body dạng multipart, chỉ dùng cho tài liệu. */
  multipart?: z.ZodType;
  /** Dùng cho tài liệu, và để test tự phát hiện khi dữ liệu trả về khác tài liệu. */
  response: z.ZodType;
  status?: number;
  bodyLimit?: string;
  /** Chạy sau xác thực và trước khi kiểm tra đầu vào, ví dụ nhận tệp. */
  before?: RequestHandler[];
  /** Chạy sau khi đầu vào đã hợp lệ, ví dụ giới hạn tần suất. */
  after?: RequestHandler[];
}

interface Context<A extends Access, P extends z.ZodType, Q extends z.ZodType, B extends z.ZodType> {
  user: UserOf<A>;
  params: z.output<P>;
  query: z.output<Q>;
  body: z.output<B>;
  req: Request;
  res: Response;
}

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';

function parse(schema: z.ZodType | undefined, value: unknown, where: string): unknown {
  if (!schema) return undefined;
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const fields = result.error.issues.map((issue) => ({
    path: issue.path.join('.') || where,
    message: issue.message,
  }));
  throw new AppError('VALIDATION_ERROR', { fields });
}

/** Khai báo một lần cho cả định tuyến, phân quyền, kiểm tra đầu vào và tài liệu Swagger. */
export class ApiRouter {
  readonly router = Router();

  constructor(private readonly tag: string) {}

  add<A extends Access, P extends z.ZodType, Q extends z.ZodType, B extends z.ZodType>(
    method: Method,
    path: string,
    def: RouteDef<A, P, Q, B>,
    handler: (ctx: Context<A, P, Q, B>) => unknown,
  ) {
    const status = def.status ?? 200;
    this.document(method, path, def, status);

    const handlers: RequestHandler[] = [];
    if (def.access !== 'guest') handlers.push(authenticate(def.access as Exclude<Access, 'guest'>));
    if (def.body) handlers.push(express.json({ limit: def.bodyLimit ?? '200kb' }));
    handlers.push(...(def.before ?? []));
    handlers.push((req, _res, next) => {
      req.valid = {
        params: parse(def.params, req.params, 'params'),
        query: parse(def.query, req.query, 'query'),
        body: parse(def.body, req.body, 'body'),
      };
      next();
    });
    handlers.push(...(def.after ?? []));
    handlers.push(async (req, res) => {
      const result = await handler({
        ...req.valid,
        user: req.user ?? null,
        req,
        res,
      } as Context<A, P, Q, B>);
      if (env.NODE_ENV === 'test') def.response.parse(JSON.parse(JSON.stringify(result)));
      res.status(status).json(result);
    });
    this.router[method](path, ...handlers);
  }

  private document(
    method: Method,
    path: string,
    def: RouteDef<Access, z.ZodType, z.ZodType, z.ZodType>,
    status: number,
  ) {
    const jsonBody = def.bodyDoc ?? def.body;
    const content = def.multipart
      ? { 'multipart/form-data': { schema: def.multipart } }
      : jsonBody && { 'application/json': { schema: jsonBody } };
    registry.registerPath({
      method,
      path: API_PREFIX + path.replace(/:(\w+)/g, '{$1}'),
      tags: [this.tag],
      summary: def.summary,
      ...(def.access !== 'guest' && {
        security: def.access === 'optional' ? [{}, { bearerAuth: [] }] : [{ bearerAuth: [] }],
      }),
      request: {
        ...(def.params && { params: def.params as z.ZodObject }),
        ...(def.query && { query: def.query as z.ZodObject }),
        ...(content && { body: { required: true, content } }),
      },
      responses: {
        [status]: { description: 'Thành công', content: { 'application/json': { schema: def.response } } },
        default: { description: 'Lỗi', content: { 'application/json': { schema: errorBody } } },
      },
    });
  }
}

export const okResponse = z.strictObject({ ok: z.literal(true) });
export const ok = { ok: true } as const;

export const paged = <T extends z.ZodType>(item: T) =>
  z.strictObject({ items: z.array(item), total: z.number(), page: z.number(), limit: z.number() });
