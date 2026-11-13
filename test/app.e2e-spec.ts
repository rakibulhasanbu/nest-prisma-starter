import "dotenv/config";
import type { NestNodeApplication } from "@nestjs/platform-node";
import { Test, type TestingModule } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "@/app.module.js";
import { configureApp } from "@/config/configure-app.js";
import { createAppOptions, createHttpAdapter } from "@/config/create-app.js";
import { validateEnv } from "@/config/env.schema.js";

/**
 * Boots the real application graph, so it needs the same PostgreSQL and Redis a
 * local `pnpm start:dev` needs. Run `pnpm db:migrate` first.
 */
describe("Application (e2e)", () => {
    let app: NestNodeApplication;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        const env = validateEnv(process.env);
        app = configureApp(
            moduleFixture.createNestApplication<NestNodeApplication>(createHttpAdapter(env), createAppOptions(env)),
        );
        await app.init();
    });

    afterAll(async () => {
        await app?.close();
    });

    it("serves the liveness probe under the versioned prefix", async () => {
        const response = await request(app.getHttpServer()).get("/api/v1/health/live").expect(200);

        // The global interceptor wraps every non-`data` payload, so the probe
        // body arrives nested rather than at the top level.
        expect(response.body).toMatchObject({ data: { status: "ok" } });
    });

    it("sends helmet's security headers from the node:http adapter", async () => {
        const response = await request(app.getHttpServer()).get("/api/v1/health/live").expect(200);

        expect(response.headers["x-content-type-options"]).toBe("nosniff");
        expect(response.headers["x-frame-options"]).toBe("SAMEORIGIN");
        expect(response.headers).not.toHaveProperty("x-powered-by");
    });

    it("404s the unprefixed root — every route lives under /api/v1", async () => {
        await request(app.getHttpServer()).get("/").expect(404);
    });

    it("rejects an unauthenticated call to a guarded route", async () => {
        const response = await request(app.getHttpServer()).get("/api/v1/users/me").expect(401);

        expect(response.body).toMatchObject({ statusCode: 401 });
    });

    it("returns the structured validation error shape on a bad payload", async () => {
        const response = await request(app.getHttpServer())
            .post("/api/v1/auth/signin")
            .send({ email: "not-an-email" })
            .expect(400);

        expect(response.body).toMatchObject({ statusCode: 400, code: "VALIDATION_ERROR" });
        expect(Array.isArray(response.body.details)).toBe(true);
    });
});
