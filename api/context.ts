import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import { authenticateRequest } from "./kimi/auth";
import { verifyLocalToken } from "./local-auth-router";
import { findLocalUserById } from "./queries/local-users";

export type UnifiedUser = {
  id: number;
  name: string | null;
  email: string | null;
  avatar: string | null;
  role: "user" | "admin";
  unionId?: string;
  type: "oauth" | "local";
  credits: number;
};

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  user?: UnifiedUser;
};

export async function createContext(
  opts: FetchCreateContextFnOptions,
): Promise<TrpcContext> {
  const ctx: TrpcContext = { req: opts.req, resHeaders: opts.resHeaders };

  // Try OAuth first
  try {
    const oauthUser = await authenticateRequest(opts.req.headers);
    if (oauthUser) {
      ctx.user = {
        id: oauthUser.id,
        name: oauthUser.name,
        email: oauthUser.email,
        avatar: oauthUser.avatar,
        role: oauthUser.role as "user" | "admin",
        unionId: oauthUser.unionId,
        type: "oauth",
        credits: oauthUser.credits,
      };
      return ctx;
    }
  } catch {
    // OAuth not available, try local auth
  }

  // Try local auth
  try {
    const localToken = opts.req.headers.get("x-local-auth-token");
    if (localToken) {
      const claim = await verifyLocalToken(localToken);
      if (claim) {
        const localUser = await findLocalUserById(claim.userId);
        if (localUser) {
          ctx.user = {
            id: localUser.id,
            name: localUser.displayName || localUser.username,
            email: localUser.email,
            avatar: localUser.avatar,
            role: localUser.role as "user" | "admin",
            type: "local",
            credits: localUser.credits,
          };
        }
      }
    }
  } catch {
    // Local auth not available
  }

  return ctx;
}
