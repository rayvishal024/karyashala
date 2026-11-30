import { env } from "../config/index.js";

type Schema = Record<string, unknown>;

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const responseRef = (name: string) => ({
     $ref: `#/components/responses/${name}`,
});
const idParam = (name: string, description: string) => ({
     name,
     in: "path",
     required: true,
     description,
     schema: { type: "string", minLength: 1 },
});
const jsonBody = (schema: Schema) => ({
     required: true,
     content: { "application/json": { schema } },
});
const successResponse = (message: string, data: Schema) => ({
     description: "Successful response.",
     content: {
          "application/json": {
               schema: {
                    type: "object",
                    required: ["success", "message", "data", "meta"],
                    properties: {
                         success: { type: "boolean", enum: [true] },
                         message: { type: "string", example: message },
                         data,
                         meta: { type: "object", nullable: true, example: null },
                    },
               },
          },
     },
});

type OperationOptions = {
     tag: string;
     summary: string;
     description?: string;
     message: string;
     data: Schema;
     status?: number;
     parameters?: object[];
     body?: Schema;
     security?: boolean | "refresh";
     errors?: number[];
};

function operation(options: OperationOptions): Schema {
     const responses: Record<string, unknown> = {
          [String(options.status ?? 200)]: successResponse(
               options.message,
               options.data,
          ),
          "429": responseRef("RateLimited"),
          default: responseRef("UnexpectedError"),
     };

     for (const status of options.errors ?? []) {
          responses[String(status)] = responseRef(
               status === 400
                    ? "BadRequest"
                    : status === 401
                      ? "Unauthorized"
                      : status === 403
                        ? "Forbidden"
                        : status === 404
                          ? "NotFound"
                          : status === 409
                            ? "Conflict"
                            : "Gone",
          );
     }

     return {
          tags: [options.tag],
          summary: options.summary,
          ...(options.description ? { description: options.description } : {}),
          ...(options.parameters?.length
               ? { parameters: options.parameters }
               : {}),
          ...(options.body ? { requestBody: jsonBody(options.body) } : {}),
          ...(options.security
               ? {
                      security: [
                           {
                                [options.security === "refresh"
                                     ? "refreshTokenCookie"
                                     : "accessTokenCookie"]: [],
                           },
                      ],
                 }
               : {}),
          responses,
     };
}

const errorResponse = (description: string) => ({
     description,
     content: { "application/json": { schema: ref("ApiErrorResponse") } },
});

const role = {
     type: "string",
     enum: ["OWNER", "EDITOR", "VIEWER"],
};
const editableRole = { type: "string", enum: ["EDITOR", "VIEWER"] };
const successData = (key: string, schema: Schema) => ({
     type: "object",
     required: [key],
     properties: { [key]: schema },
});
const nullData = { nullable: true, example: null };
const stringId = { type: "string", minLength: 1 };
const timestamp = { type: "string", format: "date-time" };

const schemas: Record<string, Schema> = {
     ApiErrorResponse: {
          type: "object",
          required: ["success", "error", "requestId"],
          properties: {
               success: { type: "boolean", enum: [false] },
               error: {
                    type: "object",
                    required: ["code", "message"],
                    properties: {
                         code: { type: "string" },
                         message: { type: "string" },
                         details: {},
                    },
               },
               requestId: { type: "string" },
          },
     },
     RateLimitErrorResponse: {
          type: "object",
          required: ["success", "error"],
          properties: {
               success: { type: "boolean", enum: [false] },
               error: {
                    type: "object",
                    required: ["code", "message"],
                    properties: {
                         code: {
                              type: "string",
                              enum: [
                                   "RATE_LIMIT_EXCEEDED",
                                   "AUTH_RATE_LIMIT_EXCEEDED",
                              ],
                         },
                         message: { type: "string" },
                    },
               },
          },
     },
     SafeUser: {
          type: "object",
          required: [
               "id",
               "email",
               "name",
               "avatar",
               "role",
               "provider",
               "isVerified",
               "createdAt",
          ],
          properties: {
               id: stringId,
               email: { type: "string", format: "email" },
               name: { type: "string" },
               avatar: { type: "string", nullable: true },
               role: { type: "string", enum: ["USER", "ADMIN"] },
               provider: { type: "string", enum: ["LOCAL", "GOOGLE"] },
               isVerified: { type: "boolean" },
               createdAt: timestamp,
          },
     },
     Workspace: {
          type: "object",
          required: [
               "id",
               "name",
               "slug",
               "ownerId",
               "inviteCode",
               "inviteCodeExpiresAt",
               "inviteLinkEnabled",
               "defaultJoinRole",
               "createdAt",
               "updatedAt",
               "currentUserRole",
          ],
          properties: {
               id: stringId,
               name: { type: "string" },
               slug: { type: "string" },
               ownerId: stringId,
               inviteCode: { type: "string", nullable: true },
               inviteCodeExpiresAt: { ...timestamp, nullable: true },
               inviteLinkEnabled: { type: "boolean" },
               defaultJoinRole: role,
               createdAt: timestamp,
               updatedAt: timestamp,
               currentUserRole: role,
          },
     },
     WorkspaceSummary: {
          type: "object",
          required: [
               "id",
               "name",
               "slug",
               "ownerId",
               "role",
               "inviteLinkEnabled",
               "defaultJoinRole",
               "createdAt",
               "updatedAt",
          ],
          properties: {
               id: stringId,
               name: { type: "string" },
               slug: { type: "string" },
               ownerId: stringId,
               role,
               inviteLinkEnabled: { type: "boolean" },
               defaultJoinRole: role,
               createdAt: timestamp,
               updatedAt: timestamp,
          },
     },
     WorkspaceMember: {
          type: "object",
          required: ["id", "workspaceId", "userId", "role", "joinedAt", "user"],
          properties: {
               id: stringId,
               workspaceId: stringId,
               userId: stringId,
               role,
               joinedAt: timestamp,
               user: {
                    type: "object",
                    required: ["id", "name", "email", "avatar"],
                    properties: {
                         id: stringId,
                         name: { type: "string" },
                         email: { type: "string", format: "email" },
                         avatar: { type: "string", nullable: true },
                    },
               },
          },
     },
     Invitation: {
          type: "object",
          required: ["id", "email", "role", "status", "expiresAt"],
          properties: {
               id: stringId,
               email: { type: "string", format: "email" },
               role: editableRole,
               status: {
                    type: "string",
                    enum: ["PENDING", "ACCEPTED", "REVOKED", "EXPIRED", "DECLINED"],
               },
               expiresAt: timestamp,
               acceptedAt: { ...timestamp, nullable: true },
               createdAt: timestamp,
               updatedAt: timestamp,
          },
     },
     PublicInvitation: {
          type: "object",
          required: [
               "workspaceName",
               "workspaceSlug",
               "inviterName",
               "invitedEmail",
               "role",
               "status",
               "expiresAt",
          ],
          properties: {
               workspaceName: { type: "string" },
               workspaceSlug: { type: "string" },
               inviterName: { type: "string" },
               invitedEmail: { type: "string", format: "email" },
               role,
               status: {
                    type: "string",
                    enum: ["PENDING", "ACCEPTED", "REVOKED", "EXPIRED", "DECLINED"],
               },
               expiresAt: timestamp,
          },
     },
     InviteLinkConfig: {
          type: "object",
          required: [
               "inviteCode",
               "inviteLink",
               "expiresAt",
               "inviteLinkEnabled",
               "defaultJoinRole",
          ],
          properties: {
               inviteCode: { type: "string", nullable: true },
               inviteLink: { type: "string", format: "uri", nullable: true },
               expiresAt: { ...timestamp, nullable: true },
               inviteLinkEnabled: { type: "boolean" },
               defaultJoinRole: role,
          },
     },
     PublicJoinDetails: {
          type: "object",
          required: ["workspaceName", "ownerName", "defaultJoinRole", "expiresAt"],
          properties: {
               workspaceName: { type: "string" },
               ownerName: { type: "string" },
               defaultJoinRole: role,
               expiresAt: { ...timestamp, nullable: true },
          },
     },
     JoinWorkspaceResult: {
          type: "object",
          required: ["workspaceSlug", "workspaceId", "role", "alreadyMember"],
          properties: {
               workspaceSlug: { type: "string" },
               workspaceId: stringId,
               role,
               alreadyMember: { type: "boolean" },
          },
     },
     DocumentPerson: {
          type: "object",
          required: ["id", "name", "avatar"],
          properties: {
               id: stringId,
               name: { type: "string" },
               avatar: { type: "string", nullable: true },
          },
     },
     DocumentListItem: {
          type: "object",
          required: ["id", "title", "excerpt", "createdAt", "updatedAt", "createdBy", "updatedBy"],
          properties: {
               id: stringId,
               title: { type: "string" },
               excerpt: { type: "string", maxLength: 160 },
               createdAt: timestamp,
               updatedAt: timestamp,
               createdBy: ref("DocumentPerson"),
               updatedBy: ref("DocumentPerson"),
          },
     },
     WorkspaceDocument: {
          type: "object",
          required: [
               "id",
               "workspaceId",
               "title",
               "contentJson",
               "contentText",
               "createdAt",
               "updatedAt",
               "createdBy",
               "updatedBy",
          ],
          properties: {
               id: stringId,
               workspaceId: stringId,
               title: { type: "string" },
               contentJson: {
                    type: "object",
                    additionalProperties: true,
                    nullable: true,
               },
               contentText: { type: "string" },
               createdAt: timestamp,
               updatedAt: timestamp,
               createdBy: ref("DocumentPerson"),
               updatedBy: ref("DocumentPerson"),
          },
     },
     DocumentComment: {
          type: "object",
          required: [
               "id",
               "documentId",
               "workspaceId",
               "parentId",
               "body",
               "createdAt",
               "updatedAt",
               "author",
          ],
          properties: {
               id: stringId,
               documentId: stringId,
               workspaceId: stringId,
               parentId: { type: "string", nullable: true },
               body: { type: "string" },
               createdAt: timestamp,
               updatedAt: timestamp,
               author: {
                    type: "object",
                    required: ["id", "name", "email", "avatar"],
                    properties: {
                         id: stringId,
                         name: { type: "string" },
                         email: { type: "string", format: "email" },
                         avatar: { type: "string", nullable: true },
                    },
               },
          },
     },
     ThreadedDocumentComment: {
          allOf: [
               ref("DocumentComment"),
               {
                    type: "object",
                    required: ["replies"],
                    properties: {
                         replies: {
                              type: "array",
                              items: ref("DocumentComment"),
                         },
                    },
               },
          ],
     },
     Task: {
          type: "object",
          required: [
               "id",
               "workspaceId",
               "title",
               "description",
               "status",
               "priority",
               "position",
               "assigneeId",
               "dueDate",
               "linkedDocId",
               "linkedBlockId",
               "createdById",
               "updatedById",
               "createdAt",
               "updatedAt",
               "assignee",
               "createdBy",
               "linkedDoc",
               "linkedDocTitle",
          ],
          properties: {
               id: stringId,
               workspaceId: stringId,
               title: { type: "string" },
               description: { type: "string" },
               status: {
                    type: "string",
                    enum: ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"],
               },
               priority: {
                    type: "string",
                    enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
               },
               position: { type: "integer", minimum: 0 },
               assigneeId: { type: "string", nullable: true },
               dueDate: { ...timestamp, nullable: true },
               linkedDocId: { type: "string", nullable: true },
               linkedBlockId: { type: "string", nullable: true },
               createdById: stringId,
               updatedById: stringId,
               createdAt: timestamp,
               updatedAt: timestamp,
               assignee: { ...ref("TaskPerson"), nullable: true },
               createdBy: ref("TaskPerson"),
               linkedDoc: { ...ref("LinkedDocument"), nullable: true },
               linkedDocTitle: { type: "string", nullable: true },
          },
     },
     TaskPerson: {
          type: "object",
          required: ["id", "name", "email"],
          properties: {
               id: stringId,
               name: { type: "string" },
               email: { type: "string", format: "email" },
          },
     },
     LinkedDocument: {
          type: "object",
          required: ["id", "title"],
          properties: { id: stringId, title: { type: "string" } },
     },
     HealthResponse: {
          type: "object",
          required: ["success", "message", "data", "meta"],
          properties: {
               success: { type: "boolean", enum: [true] },
               message: { type: "string", example: "Service is healthy" },
               data: {
                    type: "object",
                    required: ["status", "timestamp", "uptime"],
                    properties: {
                         status: { type: "string", enum: ["ok"] },
                         timestamp,
                         uptime: { type: "number", description: "Process uptime in seconds." },
                    },
               },
               meta: { type: "object", nullable: true, example: null },
          },
     },
};

const pathParams = {
     workspaceId: idParam("workspaceId", "Workspace identifier."),
     memberId: idParam("memberId", "Workspace member identifier."),
     inviteId: idParam("inviteId", "Invitation identifier."),
     token: idParam("token", "Raw invitation token."),
     code: idParam("code", "Workspace invite code."),
     docId: idParam("docId", "Document identifier."),
     commentId: idParam("commentId", "Comment identifier."),
     taskId: idParam("taskId", "Task identifier."),
};

const paths: Record<string, object> = {
     "/health": {
          get: {
               tags: ["Health"],
               summary: "Check API health",
               description: "Returns the current API process status.",
               responses: {
                    "200": {
                         description: "API is healthy.",
                         content: {
                              "application/json": { schema: ref("HealthResponse") },
                         },
                    },
                    "429": responseRef("RateLimited"),
               },
          },
     },
     "/auth/register": {
          post: operation({
               tag: "Auth",
               summary: "Register a local account",
               message: "Account created successfully",
               description:
                    "Creates the account, starts a session, and sets HttpOnly access and refresh cookies.",
               status: 201,
               data: successData("user", ref("SafeUser")),
               body: {
                    type: "object",
                    required: ["name", "email", "password"],
                    properties: {
                         name: { type: "string", minLength: 2, maxLength: 100 },
                         email: { type: "string", format: "email" },
                         password: {
                              type: "string",
                              format: "password",
                              minLength: 8,
                              maxLength: 72,
                              description:
                                   "Must contain an uppercase letter, a lowercase letter, and a number.",
                         },
                    },
               },
               errors: [400, 409],
          }),
     },
     "/auth/login": {
          post: operation({
               tag: "Auth",
               summary: "Login with email and password",
               description:
                    "Authenticates the user, starts a session, and sets HttpOnly access and refresh cookies.",
               message: "Logged in successfully",
               data: successData("user", ref("SafeUser")),
               body: {
                    type: "object",
                    required: ["email", "password"],
                    properties: {
                         email: { type: "string", format: "email" },
                         password: { type: "string", format: "password", minLength: 1 },
                    },
               },
               errors: [400, 401],
          }),
     },
     "/auth/refresh": {
          post: operation({
               tag: "Auth",
               summary: "Refresh the current session",
               description:
                    "Reads the refresh_token cookie, rotates the session tokens, and sets replacement HttpOnly cookies.",
               message: "Session refreshed",
               data: successData("user", ref("SafeUser")),
               security: "refresh",
               errors: [401],
          }),
     },
     "/auth/logout": {
          post: operation({
               tag: "Auth",
               summary: "Logout the current session",
               description:
                    "Invalidates the refresh-token session when present and clears authentication cookies.",
               message: "Logged out successfully",
               data: nullData,
               errors: [],
          }),
     },
     "/auth/logout-all": {
          post: operation({
               tag: "Auth",
               summary: "Logout from all sessions",
               message: "Logged out from all devices",
               data: nullData,
               security: true,
               errors: [401],
          }),
     },
     "/auth/me": {
          get: operation({
               tag: "Auth",
               summary: "Get the current user",
               message: "User profile fetched",
               data: successData("user", ref("SafeUser")),
               security: true,
               errors: [401, 404],
          }),
     },
     "/auth/google": {
          get: {
               tags: ["Auth"],
               summary: "Start Google OAuth",
               description:
                    "Sets OAuth state and PKCE cookies, then redirects to Google's consent screen. Redirect must be a safe internal path.",
               parameters: [
                    {
                         name: "redirect",
                         in: "query",
                         required: false,
                         schema: { type: "string", pattern: "^/(?!/)" },
                         description: "Optional safe internal path after login.",
                    },
               ],
               responses: {
                    "302": {
                         description: "Redirects to Google OAuth consent.",
                         headers: { Location: { schema: { type: "string", format: "uri" } } },
                    },
                    "429": responseRef("RateLimited"),
                    default: responseRef("UnexpectedError"),
               },
          },
     },
     "/auth/google/callback": {
          get: {
               tags: ["Auth"],
               summary: "Complete Google OAuth",
               description:
                    "Validates the OAuth state and PKCE cookies, sets auth cookies on success, and redirects to the frontend. Invalid state or failed authentication redirects to the login page with an error query.",
               parameters: [
                    { name: "code", in: "query", required: false, schema: { type: "string" } },
                    { name: "state", in: "query", required: false, schema: { type: "string" } },
               ],
               responses: {
                    "302": {
                         description:
                              "Redirects to the dashboard or requested path, or to login with an OAuth error.",
                         headers: { Location: { schema: { type: "string" } } },
                    },
                    "429": responseRef("RateLimited"),
               },
          },
     },
     "/workspaces": {
          post: operation({
               tag: "Workspaces",
               summary: "Create a workspace",
               message: "Workspace created successfully",
               status: 201,
               data: successData("workspace", ref("Workspace")),
               body: {
                    type: "object",
                    required: ["name"],
                    properties: {
                         name: { type: "string", minLength: 2, maxLength: 80 },
                    },
               },
               security: true,
               errors: [400, 401],
          }),
          get: operation({
               tag: "Workspaces",
               summary: "List the current user's workspaces",
               message: "Workspaces fetched successfully",
               data: successData("workspaces", {
                    type: "array",
                    items: ref("WorkspaceSummary"),
               }),
               security: true,
               errors: [401],
          }),
     },
     "/workspaces/{workspaceId}": {
          parameters: [pathParams.workspaceId],
          get: operation({
               tag: "Workspaces",
               summary: "Get a workspace",
               message: "Workspace fetched successfully",
               data: successData("workspace", ref("Workspace")),
               security: true,
               errors: [400, 401, 403, 404],
          }),
          patch: operation({
               tag: "Workspaces",
               summary: "Update a workspace",
               message: "Workspace updated successfully",
               data: successData("workspace", ref("Workspace")),
               body: {
                    type: "object",
                    required: ["name", "slug"],
                    properties: {
                         name: { type: "string", minLength: 2, maxLength: 80 },
                         slug: {
                              type: "string",
                              minLength: 2,
                              maxLength: 60,
                              pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
                         },
                    },
               },
               security: true,
               errors: [400, 401, 403, 404, 409],
          }),
          delete: operation({
               tag: "Workspaces",
               summary: "Delete a workspace",
               message: "Workspace deleted successfully",
               data: nullData,
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/invites": {
          parameters: [pathParams.workspaceId],
          post: operation({
               tag: "Invitations",
               summary: "Invite a user to a workspace",
               message: "Invitation sent successfully",
               status: 201,
               data: successData("invitation", ref("Invitation")),
               body: {
                    type: "object",
                    required: ["email"],
                    properties: {
                         email: { type: "string", format: "email" },
                         role: { ...editableRole, default: "EDITOR" },
                    },
               },
               security: true,
               errors: [400, 401, 403, 404],
          }),
          get: operation({
               tag: "Invitations",
               summary: "List workspace invitations",
               message: "Invitations fetched",
               data: successData("invitations", {
                    type: "array",
                    items: ref("Invitation"),
               }),
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/invites/{inviteId}/resend": {
          parameters: [pathParams.workspaceId, pathParams.inviteId],
          post: operation({
               tag: "Invitations",
               summary: "Resend a workspace invitation",
               message: "Invitation resent successfully",
               data: successData("invitation", ref("Invitation")),
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/invites/{inviteId}/revoke": {
          parameters: [pathParams.workspaceId, pathParams.inviteId],
          post: operation({
               tag: "Invitations",
               summary: "Revoke a workspace invitation",
               message: "Invitation revoked successfully",
               data: successData("invitation", ref("Invitation")),
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/invites/{token}": {
          parameters: [pathParams.token],
          get: operation({
               tag: "Invitations",
               summary: "Get invitation details",
               message: "Invitation details fetched",
               data: successData("invite", ref("PublicInvitation")),
               errors: [400, 404],
          }),
     },
     "/invites/{token}/accept": {
          parameters: [pathParams.token],
          post: operation({
               tag: "Invitations",
               summary: "Accept a workspace invitation",
               message: "Invitation accepted successfully",
               data: {
                    type: "object",
                    required: ["workspaceSlug", "workspaceId", "role"],
                    properties: {
                         workspaceSlug: { type: "string" },
                         workspaceId: stringId,
                         role,
                    },
               },
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/invites/{token}/decline": {
          parameters: [pathParams.token],
          post: operation({
               tag: "Invitations",
               summary: "Decline a workspace invitation",
               message: "Invitation declined",
               data: {
                    type: "object",
                    required: ["status"],
                    properties: { status: { type: "string", enum: ["DECLINED"] } },
               },
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/invite-link": {
          parameters: [pathParams.workspaceId],
          get: operation({
               tag: "Invite links",
               summary: "Get workspace invite-link settings",
               message: "Invite link settings fetched",
               data: ref("InviteLinkConfig"),
               security: true,
               errors: [400, 401, 403, 404],
          }),
          patch: operation({
               tag: "Invite links",
               summary: "Update workspace invite-link settings",
               message: "Invite link settings updated",
               data: ref("InviteLinkConfig"),
               body: {
                    type: "object",
                    required: ["enabled", "defaultJoinRole"],
                    properties: {
                         enabled: { type: "boolean" },
                         defaultJoinRole: editableRole,
                         expiresInDays: {
                              type: "integer",
                              minimum: 1,
                              maximum: 365,
                              nullable: true,
                         },
                    },
               },
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/regenerate-invite-code": {
          parameters: [pathParams.workspaceId],
          post: operation({
               tag: "Invite links",
               summary: "Regenerate a workspace invite code",
               message: "Invite code regenerated successfully",
               data: ref("InviteLinkConfig"),
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/join/{code}": {
          parameters: [pathParams.code],
          get: operation({
               tag: "Invite links",
               summary: "Get public workspace join details",
               message: "Join details fetched",
               data: ref("PublicJoinDetails"),
               errors: [400, 403, 404, 410],
          }),
          post: operation({
               tag: "Invite links",
               summary: "Join a workspace with an invite code",
               message: "Joined workspace successfully",
               data: ref("JoinWorkspaceResult"),
               security: true,
               errors: [400, 401, 403, 404, 410],
          }),
     },
     "/workspaces/{workspaceId}/members": {
          parameters: [pathParams.workspaceId],
          get: operation({
               tag: "Members",
               summary: "List workspace members",
               message: "Members fetched successfully",
               data: successData("members", {
                    type: "array",
                    items: ref("WorkspaceMember"),
               }),
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/members/{memberId}/role": {
          parameters: [pathParams.workspaceId, pathParams.memberId],
          patch: operation({
               tag: "Members",
               summary: "Update a workspace member's role",
               message: "Member role updated successfully",
               data: successData("member", ref("WorkspaceMember")),
               body: {
                    type: "object",
                    required: ["role"],
                    properties: { role: editableRole },
               },
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/members/{memberId}": {
          parameters: [pathParams.workspaceId, pathParams.memberId],
          delete: operation({
               tag: "Members",
               summary: "Remove a workspace member",
               message: "Member removed successfully",
               data: nullData,
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/leave": {
          parameters: [pathParams.workspaceId],
          post: operation({
               tag: "Members",
               summary: "Leave a workspace",
               message: "Left workspace successfully",
               data: nullData,
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/transfer-ownership": {
          parameters: [pathParams.workspaceId],
          post: operation({
               tag: "Members",
               summary: "Transfer workspace ownership",
               message: "Workspace ownership transferred successfully",
               data: {
                    type: "object",
                    required: ["workspaceId", "previousOwnerId", "newOwnerId"],
                    properties: {
                         workspaceId: stringId,
                         previousOwnerId: stringId,
                         newOwnerId: stringId,
                    },
               },
               body: {
                    type: "object",
                    required: ["newOwnerId"],
                    properties: { newOwnerId: stringId },
               },
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/docs": {
          parameters: [pathParams.workspaceId],
          get: operation({
               tag: "Documents",
               summary: "List workspace documents",
               message: "Documents fetched successfully",
               data: successData("documents", {
                    type: "array",
                    items: ref("DocumentListItem"),
               }),
               security: true,
               errors: [400, 401, 403, 404],
          }),
          post: operation({
               tag: "Documents",
               summary: "Create a workspace document",
               message: "Document created successfully",
               status: 201,
               data: successData("document", ref("WorkspaceDocument")),
               body: {
                    type: "object",
                    properties: {
                         title: { type: "string", minLength: 1, maxLength: 200 },
                         contentJson: {
                              type: "object",
                              additionalProperties: true,
                         },
                         contentText: { type: "string" },
                    },
               },
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/docs/{docId}": {
          parameters: [pathParams.workspaceId, pathParams.docId],
          get: operation({
               tag: "Documents",
               summary: "Get a workspace document",
               message: "Document fetched successfully",
               data: successData("document", ref("WorkspaceDocument")),
               security: true,
               errors: [400, 401, 403, 404],
          }),
          patch: operation({
               tag: "Documents",
               summary: "Update a workspace document",
               message: "Document updated successfully",
               data: successData("document", ref("WorkspaceDocument")),
               body: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                         title: { type: "string", minLength: 1, maxLength: 200 },
                         contentJson: {
                              type: "object",
                              additionalProperties: true,
                         },
                         contentText: { type: "string" },
                    },
               },
               security: true,
               errors: [400, 401, 403, 404],
          }),
          delete: operation({
               tag: "Documents",
               summary: "Delete a workspace document",
               message: "Document deleted successfully",
               data: successData("id", stringId),
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/docs/{docId}/comments": {
          parameters: [pathParams.workspaceId, pathParams.docId],
          get: operation({
               tag: "Comments",
               summary: "List document comment threads",
               message: "Document comments fetched successfully",
               data: successData("comments", {
                    type: "array",
                    items: ref("ThreadedDocumentComment"),
               }),
               security: true,
               errors: [400, 401, 403, 404],
          }),
          post: operation({
               tag: "Comments",
               summary: "Add a document comment or reply",
               message: "Document comment created successfully",
               status: 201,
               data: successData("comment", ref("DocumentComment")),
               body: {
                    type: "object",
                    required: ["body"],
                    properties: {
                         body: { type: "string", minLength: 1, maxLength: 2000 },
                         parentId: stringId,
                    },
               },
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/docs/{docId}/comments/{commentId}": {
          parameters: [
               pathParams.workspaceId,
               pathParams.docId,
               pathParams.commentId,
          ],
          delete: operation({
               tag: "Comments",
               summary: "Delete a document comment",
               description:
                    "The comment author or a workspace owner may delete a comment.",
               message: "Document comment deleted successfully",
               data: { type: "object", required: ["id"], properties: { id: stringId } },
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/tasks": {
          parameters: [pathParams.workspaceId],
          get: operation({
               tag: "Tasks",
               summary: "List workspace tasks",
               message: "Workspace tasks fetched successfully",
               data: successData("tasks", { type: "array", items: ref("Task") }),
               parameters: [
                    {
                         name: "status",
                         in: "query",
                         schema: {
                              type: "string",
                              enum: ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"],
                         },
                    },
                    {
                         name: "priority",
                         in: "query",
                         schema: {
                              type: "string",
                              enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
                         },
                    },
                    {
                         name: "assigneeId",
                         in: "query",
                         schema: stringId,
                    },
                    {
                         name: "linkedDocId",
                         in: "query",
                         schema: stringId,
                    },
                    {
                         name: "search",
                         in: "query",
                         schema: { type: "string", maxLength: 200 },
                    },
               ],
               security: true,
               errors: [400, 401, 403, 404],
          }),
          post: operation({
               tag: "Tasks",
               summary: "Create a workspace task",
               message: "Task created successfully",
               status: 201,
               data: successData("task", ref("Task")),
               body: {
                    type: "object",
                    required: ["title"],
                    properties: {
                         title: { type: "string", minLength: 1, maxLength: 200 },
                         description: { type: "string", maxLength: 10000 },
                         status: {
                              type: "string",
                              enum: ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"],
                         },
                         priority: {
                              type: "string",
                              enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
                         },
                         assigneeId: { type: "string", nullable: true },
                         dueDate: { ...timestamp, nullable: true },
                         linkedDocId: { type: "string", nullable: true },
                         linkedBlockId: {
                              type: "string",
                              minLength: 1,
                              maxLength: 200,
                              nullable: true,
                         },
                    },
               },
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
     "/workspaces/{workspaceId}/tasks/{taskId}": {
          parameters: [pathParams.workspaceId, pathParams.taskId],
          get: operation({
               tag: "Tasks",
               summary: "Get a workspace task",
               message: "Task fetched successfully",
               data: successData("task", ref("Task")),
               security: true,
               errors: [400, 401, 403, 404],
          }),
          patch: operation({
               tag: "Tasks",
               summary: "Update a workspace task",
               message: "Task updated successfully",
               data: successData("task", ref("Task")),
               body: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                         title: { type: "string", minLength: 1, maxLength: 200 },
                         description: { type: "string", maxLength: 10000 },
                         status: {
                              type: "string",
                              enum: ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"],
                         },
                         priority: {
                              type: "string",
                              enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
                         },
                         position: {
                              type: "integer",
                              minimum: 0,
                              maximum: 2147483647,
                         },
                         assigneeId: { type: "string", nullable: true },
                         dueDate: { ...timestamp, nullable: true },
                    },
               },
               security: true,
               errors: [400, 401, 403, 404],
          }),
          delete: operation({
               tag: "Tasks",
               summary: "Delete a workspace task",
               message: "Task deleted successfully",
               data: successData("id", stringId),
               security: true,
               errors: [400, 401, 403, 404],
          }),
     },
};

export const openApiDefinition = {
     openapi: "3.0.3",
     info: {
          title: "Karyashala API",
          version: "1.0.0",
          description:
               "REST API documentation for Karyashala collaborative workspace platform.",
     },
     servers: [{ url: env.API_PREFIX, description: "API base path" }],
     tags: [
          { name: "Health" },
          { name: "Auth" },
          { name: "Workspaces" },
          { name: "Invitations" },
          { name: "Invite links" },
          { name: "Members" },
          { name: "Documents" },
          { name: "Comments" },
          { name: "Tasks" },
     ],
     paths,
     components: {
          schemas: {
               ...schemas,
               HealthRateLimitError: ref("RateLimitErrorResponse"),
          },
          responses: {
               BadRequest: errorResponse("Invalid request data."),
               Unauthorized: errorResponse("Authentication is missing or invalid."),
               Forbidden: errorResponse("The caller is not allowed to perform this action."),
               NotFound: errorResponse("The requested resource was not found."),
               Conflict: errorResponse("The request conflicts with an existing resource."),
               Gone: errorResponse("The invitation or invite code has expired."),
               RateLimited: {
                    description:
                         "The global API rate limit or an authentication-attempt limit has been exceeded.",
                    content: {
                         "application/json": {
                              schema: ref("RateLimitErrorResponse"),
                         },
                    },
               },
               UnexpectedError: errorResponse("Unexpected server error."),
          },
          securitySchemes: {
               accessTokenCookie: {
                    type: "apiKey",
                    in: "cookie",
                    name: "access_token",
                    description: "HttpOnly access-token cookie set by login.",
               },
               refreshTokenCookie: {
                    type: "apiKey",
                    in: "cookie",
                    name: "refresh_token",
                    description: "HttpOnly refresh-token cookie set by login.",
               },
          },
     },
};
