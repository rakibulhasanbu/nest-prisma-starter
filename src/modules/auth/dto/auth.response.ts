import { z } from "zod";
import { publicUserResponseSchema } from "@/modules/users/dto/user.response.js";

/** See `user.response.ts` for why response schemas use stripping `z.object`. */

export const sessionTokensResponseSchema = z.object({
    accessToken: z.string(),
    refreshToken: z.string(),
});

/** Sign-in answers with either a session or a 2FA challenge. */
export const signinResponseSchema = z.union([
    sessionTokensResponseSchema,
    z.object({ twoFactorRequired: z.literal(true), twoFactorToken: z.string() }),
]);

export const signupResponseSchema = z.object({ user: publicUserResponseSchema });

/**
 * One row per active refresh-token family. `tokenHash` is deliberately absent:
 * it is the stored credential, so it must never leave the server even hashed.
 */
export const sessionResponseSchema = z.object({
    id: z.string(),
    userId: z.string(),
    familyId: z.string(),
    deviceType: z.string().nullable(),
    deviceName: z.string().nullable(),
    userAgent: z.string().nullable(),
    ipAddress: z.string().nullable(),
    createdAt: z.date(),
    lastUsedAt: z.date(),
    expiresAt: z.date(),
    revokedAt: z.date().nullable(),
    isCurrent: z.boolean(),
});

/** The admin view of someone else's sessions: no `isCurrent`, which only means something to the owner. */
export const adminSessionResponseSchema = sessionResponseSchema.omit({ isCurrent: true });
