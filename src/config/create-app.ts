import { ConsoleLogger, type NestApplicationOptions } from "@nestjs/common";
import { NodeAdapter } from "@nestjs/platform-node";
import type { Env } from "@/config/env.schema.js";

/**
 * Factory-time pieces of the app: everything that has to be decided when the
 * application object is constructed, before `configureApp` can run. `main.ts`
 * and the e2e suite both build the app from here so they cannot drift apart.
 */

/**
 * Nest on plain `node:http` — no Express or Fastify underneath. `trustProxy`
 * belongs to the adapter (not a setting applied later) because `req.ip` is read
 * per request from it, and both the throttler and the session records key on it.
 */
export function createHttpAdapter(env: Env): NodeAdapter {
    return new NodeAdapter({ trustProxy: env.TRUST_PROXY ?? false });
}

export function createAppOptions(env: Env): NestApplicationOptions {
    return {
        // A route that can never be reached (e.g. a `/:id` declared before `/me`)
        // fails the boot instead of silently answering with the wrong handler.
        routeConflictPolicy: { duplicate: "error", shadow: "warn" },
        // Literal segments win over parameters regardless of declaration order.
        routeResolutionStrategy: "specificity",
        logger: createLogger(env),
    };
}

function createLogger(env: Env): ConsoleLogger {
    const json = (env.LOG_FORMAT ?? (env.NODE_ENV === "production" ? "json" : "pretty")) === "json";

    // JSON lines in production so the log pipeline can index `params` (userId,
    // route, status) instead of regex-parsing a sentence.
    return new ConsoleLogger({ json, colors: !json });
}
