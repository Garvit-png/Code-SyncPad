import { z } from 'zod';
import { sessions, users, files, messages, insertFileSchema } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string() }),
  notFound: z.object({ message: z.string() }),
};

export const api = {
  sessions: {
    create: {
      method: 'POST' as const,
      path: '/api/sessions',
      input: z.object({}),
      responses: {
        201: z.object({ code: z.string() }),
      },
    },
    join: {
      method: 'POST' as const,
      path: '/api/sessions/join',
      input: z.object({ code: z.string(), username: z.string() }),
      responses: {
        200: z.object({
            user: z.custom<typeof users.$inferSelect>(),
            session: z.custom<typeof sessions.$inferSelect>()
        }),
        404: errorSchemas.notFound,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/sessions/:code',
      responses: {
        200: z.object({
          session: z.custom<typeof sessions.$inferSelect>(),
          users: z.array(z.custom<typeof users.$inferSelect>()),
          files: z.array(z.custom<typeof files.$inferSelect>()),
          messages: z.array(z.custom<typeof messages.$inferSelect>()),
        }),
        404: errorSchemas.notFound,
      },
    },
  },
  files: {
    create: {
      method: 'POST' as const,
      path: '/api/sessions/:code/files',
      input: insertFileSchema.omit({ sessionId: true }),
      responses: {
        201: z.custom<typeof files.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/sessions/:code/files/:fileId',
      input: insertFileSchema.partial().omit({ sessionId: true }),
      responses: {
        200: z.custom<typeof files.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/sessions/:code/files/:fileId',
      responses: {
        204: z.void(),
      },
    }
  },
  chat: {
    send: {
      method: 'POST' as const,
      path: '/api/sessions/:code/chat',
      input: z.object({ userId: z.number(), content: z.string() }),
      responses: {
        201: z.custom<typeof messages.$inferSelect>(),
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
