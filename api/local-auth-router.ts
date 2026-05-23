import { z } from "zod";
import bcrypt from "bcryptjs";
import * as jose from "jose";
import { createRouter, publicQuery } from "./middleware";
import {
  createLocalUser,
  findLocalUserByEmail,
  findLocalUserByUsername,
  findLocalUserById,
} from "./queries/local-users";
import { env } from "./lib/env";

const JWT_ALG = "HS256";

async function signLocalToken(payload: {
  userId: number;
  type: "local";
}): Promise<string> {
  const secret = new TextEncoder().encode(env.appSecret);
  return new jose.SignJWT(payload as unknown as jose.JWTPayload)
    .setProtectedHeader({ alg: JWT_ALG })
    .setIssuedAt()
    .setExpirationTime("1 year")
    .sign(secret);
}

export async function verifyLocalToken(
  token: string
): Promise<{ userId: number; type: "local" } | null> {
  if (!token) return null;
  try {
    const secret = new TextEncoder().encode(env.appSecret);
    const { payload } = await jose.jwtVerify(token, secret, {
      algorithms: [JWT_ALG],
      clockTolerance: 60,
    });
    if (payload.type !== "local" || !payload.userId) return null;
    return { userId: payload.userId as number, type: "local" };
  } catch {
    return null;
  }
}

export const localAuthRouter = createRouter({
  register: publicQuery
    .input(
      z.object({
        username: z
          .string()
          .min(3)
          .max(30)
          .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers and underscores"),
        email: z.string().email(),
        password: z.string().min(6).max(100),
        displayName: z.string().min(1).max(100).optional(),
      })
    )
    .mutation(async ({ input }) => {
      // Check if email already exists
      const existingEmail = await findLocalUserByEmail(input.email);
      if (existingEmail) {
        throw new Error("Email already registered");
      }

      // Check if username already exists
      const existingUsername = await findLocalUserByUsername(input.username);
      if (existingUsername) {
        throw new Error("Username already taken");
      }

      // Hash password
      const passwordHash = await bcrypt.hash(input.password, 12);

      // Create user
      const userId = await createLocalUser({
        username: input.username,
        email: input.email,
        passwordHash,
        displayName: input.displayName || input.username,
      });

      // Generate token
      const token = await signLocalToken({ userId, type: "local" });

      return {
        token,
        user: {
          id: userId,
          username: input.username,
          email: input.email,
          name: input.displayName || input.username,
          credits: 50,
        },
      };
    }),

  login: publicQuery
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const user = await findLocalUserByEmail(input.email);
      if (!user) {
        throw new Error("Invalid email or password");
      }

      const valid = await bcrypt.compare(input.password, user.passwordHash);
      if (!valid) {
        throw new Error("Invalid email or password");
      }

      const token = await signLocalToken({ userId: user.id, type: "local" });

      return {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.displayName || user.username,
          credits: user.credits,
        },
      };
    }),

  me: publicQuery.query(async ({ ctx }) => {
    // Check for local auth token in headers
    const authHeader = ctx.req.headers.get("x-local-auth-token");
    if (!authHeader) return null;

    const claim = await verifyLocalToken(authHeader);
    if (!claim) return null;

    const user = await findLocalUserById(claim.userId);
    if (!user) return null;

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.displayName || user.username,
      avatar: user.avatar,
      role: user.role,
      type: "local" as const,
      credits: user.credits,
    };
  }),
});
