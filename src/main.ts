import "dotenv/config";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestNodeApplication } from "@nestjs/platform-node";
import { AppModule } from "@/app.module.js";
import { configureApp } from "@/config/configure-app.js";
import { createAppOptions, createHttpAdapter } from "@/config/create-app.js";
import { validateEnv } from "@/config/env.schema.js";

async function bootstrap() {
    // Parsed here as well as in ConfigModule: the adapter and logger are built
    // before the DI container exists, so they cannot ask ConfigService.
    const env = validateEnv(process.env);

    const app = await NestFactory.create<NestNodeApplication>(AppModule, createHttpAdapter(env), createAppOptions(env));

    configureApp(app);

    await app.listen(env.PORT);
}

// A rejected bootstrap must not become an unhandled rejection: without this the
// process dies with no usable message and a non-zero-but-unexplained exit.
bootstrap().catch((error: unknown) => {
    Logger.error(error instanceof Error ? error.stack : String(error), "Bootstrap");
    process.exit(1);
});
