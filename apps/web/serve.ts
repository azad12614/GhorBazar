/**
 * Production server for the web app. It serves the built files, renders pages,
 * and proxies the API so the browser only ever sees one origin.
 */
import { z } from "zod";

const { API_ORIGIN, PORT } = z
  .object({
    API_ORIGIN: z.url(),
    PORT: z.coerce.number().int().positive().default(3001),
  })
  .parse(process.env);

const PROXIED_PREFIXES = ["/api/auth/", "/rpc/"];
const CLIENT_DIR = new URL("./dist/client/", import.meta.url).pathname;

const { default: app } = z
  .object({
    default: z.object({
      fetch: z.custom<(request: Request) => Response | Promise<Response>>(
        (value) => typeof value === "function",
      ),
    }),
  })
  .parse(
    await import(new URL("./dist/server/server.js", import.meta.url).href),
  );

// Only files that exist at startup are servable, so a request path cannot escape.
const staticFiles = new Set<string>();
for await (const file of new Bun.Glob("**/*").scan(CLIENT_DIR)) {
  staticFiles.add(`/${file}`);
}

async function proxyToApi(request: Request, url: URL): Promise<Response> {
  const headers = new Headers(request.headers);
  headers.delete("host");

  try {
    return await fetch(new URL(url.pathname + url.search, API_ORIGIN), {
      method: request.method,
      headers,
      body: request.body,
      redirect: "manual",
      decompress: false,
    });
  } catch (error) {
    console.error("API proxy failed:", error);
    return new Response("The API is not reachable. Try again shortly.", {
      status: 502,
    });
  }
}

const server = Bun.serve({
  port: PORT,
  // A sleeping free API can take a long time to answer its first request.
  idleTimeout: 120,
  fetch(request) {
    const url = new URL(request.url);

    if (PROXIED_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) {
      return proxyToApi(request, url);
    }

    if (staticFiles.has(url.pathname)) {
      const isHashedAsset = url.pathname.startsWith("/assets/");
      return new Response(Bun.file(CLIENT_DIR + url.pathname.slice(1)), {
        headers: isHashedAsset
          ? { "cache-control": "public, max-age=31536000, immutable" }
          : {},
      });
    }

    return app.fetch(request);
  },
});

console.log(`Web server listening on port ${server.port}`);
