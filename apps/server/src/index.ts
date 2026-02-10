import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Get the directory of the current file
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env file from the project root (go up from apps/server/src to project root)
const projectRoot = path.resolve(__dirname, "../../..");
dotenv.config({ path: path.join(projectRoot, ".env") });

import { createContext } from "@GhorBazar/api/context";
import { appRouter } from "@GhorBazar/api/routers/index";
import { auth } from "@GhorBazar/auth";
import { env } from "@GhorBazar/env/server";
import { OpenAPIGenerator } from "@orpc/openapi";
import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import { Hono } from "hono";
import type { Context as HonoContext } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

const app = new Hono();

app.use(logger());

// Security headers
app.use("/*", async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("X-XSS-Protection", "1; mode=block");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (env.NODE_ENV === "production") {
    c.header(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains",
    );
  }
});

app.use(
  "/*",
  cors({
    origin: env.CORS_ORIGIN,
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

app.on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw));

const openAPIGenerator = new OpenAPIGenerator({
  schemaConverters: [new ZodToJsonSchemaConverter()],
});

export const apiHandler = new OpenAPIHandler(appRouter, {
  plugins: [
    new OpenAPIReferencePlugin({
      schemaConverters: [new ZodToJsonSchemaConverter()],
    }),
  ],
  interceptors: [
    onError((error) => {
      console.error(error);
    }),
  ],
});

export const rpcHandler = new RPCHandler(appRouter, {
  interceptors: [
    onError((error) => {
      console.error(error);
    }),
  ],
});

app.use("/*", async (c, next) => {
  const context = await createContext({ context: c as HonoContext });

  const rpcResult = await rpcHandler.handle(c.req.raw, {
    prefix: "/rpc",
    context: context,
  });

  if (rpcResult.matched) {
    return c.newResponse(rpcResult.response.body, rpcResult.response);
  }

  const apiResult = await apiHandler.handle(c.req.raw, {
    prefix: "/api-reference",
    context: context,
  });

  if (apiResult.matched) {
    return c.newResponse(apiResult.response.body, apiResult.response);
  }

  await next();
});

const API_DOCS_RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const API_DOCS_RATE_LIMIT_MAX_REQUESTS = 60; // max requests per window per client
interface RateLimitState {
  count: number;
  resetTime: number;
}
const apiDocsRateLimitStore = new Map<string, RateLimitState>();

const getClientIdentifier = (c: HonoContext): string => {
  // Prefer common proxy headers, fall back to a stable identifier
  return (
    c.req.header("x-forwarded-for") ||
    c.req.header("x-real-ip") ||
    c.req.raw.headers.get("cf-connecting-ip") ||
    c.req.raw.headers.get("x-client-ip") ||
    c.req.raw.headers.get("forwarded") ||
    "unknown"
  );
};

const apiDocsRateLimiter = async (
  c: HonoContext,
  next: () => Promise<void>,
) => {
  const key = getClientIdentifier(c);
  const now = Date.now();
  const existing = apiDocsRateLimitStore.get(key);
  if (!existing || existing.resetTime <= now) {
    apiDocsRateLimitStore.set(key, {
      count: 1,
      resetTime: now + API_DOCS_RATE_LIMIT_WINDOW_MS,
    });
    await next();
    return;
  }
  if (existing.count >= API_DOCS_RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSeconds = Math.ceil((existing.resetTime - now) / 1000);
    return c.text("Too Many Requests", 429, {
      "Retry-After": String(retryAfterSeconds),
    });
  }
  existing.count += 1;
  apiDocsRateLimitStore.set(key, existing);
  await next();
};

app.get("/api-docs/spec.json", apiDocsRateLimiter, async (c) => {
  const spec = await openAPIGenerator.generate(appRouter, {
    info: {
      title: "GhorBazar API",
      version: "1.0.0",
      description: "API documentation for GhorBazar e-commerce platform",
    },
    servers: [{ url: "/api" }],
  });

  return c.json(spec);
});

app.get("/api-docs", apiDocsRateLimiter, (c) => {
  const html = `
    <!doctype html>
    <html>
      <head>
        <title>GhorBazar API Documentation</title>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>
        <div id="api-reference"></div>
        <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
        <script>
          Scalar.createApiReference('#api-reference', {
            url: '/api-docs/spec.json',
            theme: 'purple',
          })
        </script>
      </body>
    </html>
  `;

  return c.html(html);
});

app.get("/", (c) => {
  return c.text("OK");
});

export default app;
