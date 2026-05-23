import * as cookie from "cookie";
import { Session } from "@contracts/constants";
import { getSessionCookieOptions } from "./lib/cookies";
import { createRouter, authedQuery } from "./middleware";

export const authRouter = createRouter({
  me: authedQuery.query((opts) => opts.ctx.user),
  logout: authedQuery.mutation(async ({ ctx }) => {
    // Clear OAuth cookie
    const opts_cookie = getSessionCookieOptions(ctx.req.headers);
    ctx.resHeaders.append(
      "set-cookie",
      cookie.serialize(Session.cookieName, "", {
        httpOnly: opts_cookie.httpOnly,
        path: opts_cookie.path,
        sameSite: opts_cookie.sameSite?.toLowerCase() as "lax" | "none",
        secure: opts_cookie.secure,
        maxAge: 0,
      }),
    );
    return { success: true };
  }),
});
