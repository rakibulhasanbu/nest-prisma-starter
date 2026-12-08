import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/database/generated/prisma/client.js";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(PrismaService.name);

    constructor() {
        super({
            adapter: new PrismaPg({
                connectionString: process.env.DATABASE_URL,
                // Bounded pool + timeouts: fail fast under load instead of queueing forever.
                max: 10,
                idleTimeoutMillis: 30_000,
                connectionTimeoutMillis: 5_000,
            }),
        });
    }

    async onModuleInit() {
        await this.$connect();
        this.logger.log("Database connection established");
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }
}
