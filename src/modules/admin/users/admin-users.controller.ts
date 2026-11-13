import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
    Query,
    SerializeOptions,
} from "@nestjs/common";
import { PERMISSIONS } from "@/common/authorization/permissions.constant.js";
import { CurrentUser } from "@/common/decorators/current-user.decorator.js";
import { RequirePermissions } from "@/common/decorators/require-permissions.decorator.js";
import type { AuthenticatedUser } from "@/common/types/authenticated-request.type.js";
import { AdminUsersService } from "@/modules/admin/users/admin-users.service.js";
import { AdminUpdateUserDto } from "@/modules/admin/users/dto/admin-update-user.schema.js";
import { AssignRolesDto } from "@/modules/admin/users/dto/assign-roles.schema.js";
import { InviteUserDto } from "@/modules/admin/users/dto/invite-user.schema.js";
import { ListUsersDto } from "@/modules/admin/users/dto/list-users.schema.js";
import { UpdateStatusDto } from "@/modules/admin/users/dto/update-status.schema.js";
import { adminSessionResponseSchema } from "@/modules/auth/dto/auth.response.js";
import { paginatedPublicUsersResponseSchema, publicUserResponseSchema } from "@/modules/users/dto/user.response.js";

@Controller("admin/users")
export class AdminUsersController {
    constructor(private readonly adminUsersService: AdminUsersService) {}

    @RequirePermissions(PERMISSIONS.USER_READ_ANY)
    @Get()
    @SerializeOptions({ schema: paginatedPublicUsersResponseSchema })
    list(@CurrentUser() actor: AuthenticatedUser, @Query() query: ListUsersDto) {
        return this.adminUsersService.list(actor, query);
    }

    @RequirePermissions(PERMISSIONS.USER_READ_ANY)
    @Get(":id")
    @SerializeOptions({ schema: publicUserResponseSchema })
    getById(@CurrentUser() actor: AuthenticatedUser, @Param("id") id: string) {
        return this.adminUsersService.getById(actor, id);
    }

    @RequirePermissions(PERMISSIONS.USER_UPDATE_ANY)
    @Patch(":id")
    @SerializeOptions({ schema: publicUserResponseSchema })
    update(@CurrentUser() actor: AuthenticatedUser, @Param("id") id: string, @Body() dto: AdminUpdateUserDto) {
        return this.adminUsersService.update(actor, id, dto);
    }

    @RequirePermissions(PERMISSIONS.ROLE_ASSIGN)
    @Patch(":id/roles")
    @SerializeOptions({ schema: publicUserResponseSchema })
    assignRoles(@CurrentUser() actor: AuthenticatedUser, @Param("id") id: string, @Body() dto: AssignRolesDto) {
        return this.adminUsersService.assignRoles(actor, id, dto);
    }

    @RequirePermissions(PERMISSIONS.USER_STATUS_ANY)
    @Patch(":id/status")
    @SerializeOptions({ schema: publicUserResponseSchema })
    updateStatus(@CurrentUser() actor: AuthenticatedUser, @Param("id") id: string, @Body() dto: UpdateStatusDto) {
        return this.adminUsersService.updateStatus(actor, id, dto.status);
    }

    /**
     * Deletion is self-service only, so this is a support tool: it undoes a
     * deletion the owner asked for, never one an admin performed.
     */
    @RequirePermissions(PERMISSIONS.USER_RESTORE_ANY)
    @Post(":id/restore")
    @SerializeOptions({ schema: publicUserResponseSchema })
    restore(@CurrentUser() actor: AuthenticatedUser, @Param("id") id: string) {
        return this.adminUsersService.restore(actor, id);
    }

    @RequirePermissions(PERMISSIONS.USER_PASSWORD_RESET_ANY)
    @HttpCode(HttpStatus.NO_CONTENT)
    @Post(":id/reset-password")
    triggerPasswordReset(@CurrentUser() actor: AuthenticatedUser, @Param("id") id: string) {
        return this.adminUsersService.triggerPasswordReset(actor, id);
    }

    @RequirePermissions(PERMISSIONS.SESSION_READ_ANY)
    @Get(":id/sessions")
    @SerializeOptions({ schema: adminSessionResponseSchema })
    listSessions(@CurrentUser() actor: AuthenticatedUser, @Param("id") id: string) {
        return this.adminUsersService.listSessions(actor, id);
    }

    @RequirePermissions(PERMISSIONS.SESSION_REVOKE_ANY)
    @HttpCode(HttpStatus.NO_CONTENT)
    @Delete(":id/sessions/:sessionId")
    revokeSession(
        @CurrentUser() actor: AuthenticatedUser,
        @Param("id") id: string,
        @Param("sessionId") sessionId: string,
    ) {
        return this.adminUsersService.revokeSession(actor, id, sessionId);
    }

    @RequirePermissions(PERMISSIONS.SESSION_REVOKE_ANY)
    @HttpCode(HttpStatus.NO_CONTENT)
    @Delete(":id/sessions")
    revokeAllSessions(@CurrentUser() actor: AuthenticatedUser, @Param("id") id: string) {
        return this.adminUsersService.revokeAllSessions(actor, id);
    }

    @RequirePermissions(PERMISSIONS.USER_INVITE)
    @HttpCode(HttpStatus.CREATED)
    @Post("invite")
    @SerializeOptions({ schema: publicUserResponseSchema })
    invite(@CurrentUser() actor: AuthenticatedUser, @Body() dto: InviteUserDto) {
        return this.adminUsersService.invite(actor, dto);
    }
}
