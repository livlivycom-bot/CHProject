import { z } from "zod";
import { createRouter, publicQuery, authedQuery } from "./middleware";
import {
  findAllTracks,
  findTrackById,
  incrementPlayCount,
  incrementLikeCount,
  createComment,
  findCommentsByTrack,
  seedTracks,
} from "./queries/tracks";

export const trackRouter = createRouter({
  list: publicQuery
    .input(
      z.object({
        limit: z.number().min(1).max(50).optional().default(20),
        offset: z.number().min(0).optional().default(0),
      })
    )
    .query(async ({ input }) => {
      return findAllTracks(input.limit, input.offset);
    }),

  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return findTrackById(input.id);
    }),

  play: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await incrementPlayCount(input.id);
      return { success: true };
    }),

  like: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await incrementLikeCount(input.id);
      return { success: true };
    }),

  getComments: publicQuery
    .input(z.object({ trackId: z.number() }))
    .query(async ({ input }) => {
      return findCommentsByTrack(input.trackId);
    }),

  createComment: authedQuery
    .input(
      z.object({
        trackId: z.number(),
        content: z.string().min(1).max(2000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const commentId = await createComment({
        trackId: input.trackId,
        userId: ctx.user.id,
        userName: ctx.user.name || "Anonymous",
        userAvatar: ctx.user.avatar || undefined,
        content: input.content,
      });
      return { commentId };
    }),

  seed: publicQuery.mutation(async () => {
    await seedTracks();
    return { success: true };
  }),
});
