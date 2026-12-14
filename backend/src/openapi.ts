import { OpenApiGeneratorV31 } from '@asteasolutions/zod-to-openapi';
import { registry } from './lib/route.js';

/** Gọi sau khi mọi module đã nạp, vì mỗi module tự đăng ký route của mình. */
export const buildOpenApi = () =>
  new OpenApiGeneratorV31(registry.definitions).generateDocument({
    openapi: '3.1.0',
    info: {
      title: 'ProTOEIC Mobile API',
      version: '1.0.0',
      description: 'Quy ước chung, mã lỗi và thứ tự đồng bộ: xem doc/be/02-api.md.',
    },
    servers: [{ url: '/' }],
  });
