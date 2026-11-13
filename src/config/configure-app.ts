import { StandardSchemaSerializerInterceptor, VersioningType } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import type { NestNodeApplication } from "@nestjs/platform-node";
import helmet from "helmet";
import { AllExceptionsFilter } from "@/common/filters/all-exceptions.filter.js";
import { TransformResponseInterceptor } from "@/common/interceptors/transform-response.interceptor.js";
import { buildCorsOptions } from "@/config/cors.config.js";
import type { Env } from "@/config/env.schema.js";

/**
 * Every global concern lives here rather than in `main.ts` so the e2e suite
 * boots the same app the server does. Tests that configured themselves were the
 * reason a route could pass under `/` and 404 under `/api/v1` in production.
 */
export function configureApp(app: NestNodeApplication): NestNodeApplication {
    const configService = app.get<ConfigService<Env, true>>(ConfigService);

    // Baseline response headers: HSTS, nosniff, frame denial, and dropping the
    // X-Powered-By giveaway. Registered before CORS so it covers every response.
    app.use(helmet());

    app.enableCors(buildCorsOptions(configService));

    app.useGlobalFilters(new AllExceptionsFilter());
    // Order matters: the first interceptor is the outermost, so on the way out the
    // serializer sees the handler's raw value (and its `@SerializeOptions` schema
    // strips anything not allowlisted) before the envelope wraps it in `{ data }`.
    app.useGlobalInterceptors(
        new TransformResponseInterceptor(),
        new StandardSchemaSerializerInterceptor(app.get(Reflector)),
    );
    // Without this, SIGTERM skips onModuleDestroy: Prisma and Redis connections
    // are left hanging and in-flight requests are cut mid-response on every deploy.
    app.enableShutdownHooks();

    app.setGlobalPrefix("api");
    app.enableVersioning({
        type: VersioningType.URI,
        defaultVersion: "1",
    });

    return app;
}
