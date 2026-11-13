import { z } from "zod";
import { PERMISSIONS } from "@/common/authorization/permissions.constant.js";
import { Gender, UserStatus } from "@/database/generated/prisma/enums.js";

/**
 * Response schemas are allowlists, applied by the global
 * `StandardSchemaSerializerInterceptor` through `@SerializeOptions({ schema })`.
 *
 * Plain `z.object` (not `strictObject`) on purpose: on the way out an unknown key
 * must be *dropped*, not rejected. A column added to `users` later — a secret, a
 * hash, an internal counter — then never reaches a client unless it is listed
 * here, even if a mapper forgets to strip it. A missing or mistyped field fails
 * the request loudly instead.
 */

const userProfileResponseSchema = z.object({
    dateOfBirth: z.string().nullable(),
    gender: z.enum(Gender).nullable(),
    bio: z.string().nullable(),
});

export const publicUserResponseSchema = z.object({
    id: z.string(),
    email: z.string(),
    username: z.string(),
    name: z.string().nullable(),
    phone: z.string().nullable(),
    avatarUrl: z.string().nullable(),
    status: z.enum(UserStatus),
    emailVerifiedAt: z.date().nullable(),
    failedLoginAttempts: z.number().int(),
    lockedUntil: z.date().nullable(),
    twoFactorEnabled: z.boolean(),
    deletedAt: z.date().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
    roleIds: z.array(z.string()),
    profile: userProfileResponseSchema.nullable(),
    hasPassword: z.boolean(),
});

export const currentUserResponseSchema = publicUserResponseSchema.extend({
    permissions: z.array(z.enum(PERMISSIONS)),
    maxRank: z.number().int(),
});

export const paginatedPublicUsersResponseSchema = z.object({
    data: z.array(publicUserResponseSchema),
    meta: z.object({ page: z.number().int(), limit: z.number().int(), total: z.number().int() }),
});
