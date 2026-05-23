import { authRouter } from "./auth-router";
import { localAuthRouter } from "./local-auth-router";
import { generationRouter } from "./generation-router";
import { trackRouter } from "./track-router";
import { settingsRouter } from "./settings-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  localAuth: localAuthRouter,
  generation: generationRouter,
  track: trackRouter,
  settings: settingsRouter,
});

export type AppRouter = typeof appRouter;
