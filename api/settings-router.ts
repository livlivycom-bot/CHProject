import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import {
  findUserSettings,
  upsertUserSettings,
} from "./queries/settings";

export const settingsRouter = createRouter({
  get: authedQuery.query(async ({ ctx }) => {
    const settings = await findUserSettings(ctx.user.id, ctx.user.type);
    return {
      apiFrameKey: settings?.apiFrameKey || null,
    };
  }),

  setApiKey: authedQuery
    .input(
      z.object({
        apiKey: z.string().min(1).max(500),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await upsertUserSettings(ctx.user.id, ctx.user.type, {
        apiFrameKey: input.apiKey,
      });
      return { success: true };
    }),

  deleteApiKey: authedQuery.mutation(async ({ ctx }) => {
    await upsertUserSettings(ctx.user.id, ctx.user.type, {
      apiFrameKey: null,
    });
    return { success: true };
  }),
});
