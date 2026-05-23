/// <reference lib="dom" />
import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import {
  createGeneration,
  findGenerationById,
  updateGenerationStatus,
  findGenerationsByUser,
  deleteGeneration,
} from "./queries/generations";
import {
  submitGeneration,
  fetchGeneration,
} from "./lib/apiframe";
import { TRPCError } from "@trpc/server";
import { getUserCredits, deductUserCredits } from "./queries/users";
import { getLocalUserCredits, deductLocalUserCredits } from "./queries/local-users";
import { createTrack } from "./queries/tracks";
import { getDb } from "./queries/connection";
import { generations } from "@db/schema";

// Simulated audio generation (fallback when no ApiFrame key)
function generatePlaceholderAudio(): string {
  const sampleRate = 44100;
  const duration = 3;
  const numSamples = sampleRate * duration;
  const data = new Int16Array(numSamples);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const freq = 220 + 440 * t;
    data[i] = Math.sin(2 * Math.PI * freq * t) * 0.3 * 32767;
  }

  const wavData = new Uint8Array(44 + numSamples * 2);
  const view = new DataView(wavData.buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    view.setInt16(44 + i * 2, data[i], true);
  }

  const base64 = btoa(String.fromCharCode(...wavData));
  return `data:audio/wav;base64,${base64}`;
}

function generatePlaceholderImage(id: number): string {
  const images = [
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80",
    "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&q=80",
    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80",
    "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=500&q=80",
    "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=500&q=80",
    "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&q=80",
  ];
  return images[id % images.length];
}


export const generationRouter = createRouter({
  submit: authedQuery
    .input(
      z.object({
        prompt: z.string().max(5000).optional().default(""),
        mode: z.enum(["simple", "advanced", "cover"]).default("simple"),
        title: z.string().max(100).optional(),
        style: z.string().max(1000).optional(),
        lyrics: z.string().max(5000).optional(),
        instrumental: z.boolean().default(false),
        negativeTags: z.string().max(500).optional(),
        vocalGender: z.enum(["m", "f"]).optional(),
        modelVersion: z.string().default("V5_5"),
        uploadedAudioUrl: z.string().optional(),
        weirdness: z.number().optional(),
        styleInfluence: z.number().optional(),
        audioInfluence: z.number().optional(),
        customMode: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;
      const userType = ctx.user.type;

      // Check current credits
      let currentCredits = 0;
      if (userType === "oauth") {
        currentCredits = await getUserCredits(userId);
      } else {
        currentCredits = await getLocalUserCredits(userId);
      }

      if (currentCredits < 10) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: `Insufficient credits. You need 10 credits to generate music, but you only have ${currentCredits}.`,
        });
      }

      // Deduct credits
      if (userType === "oauth") {
        await deductUserCredits(userId, 10);
      } else {
        await deductLocalUserCredits(userId, 10);
      }

      // Derive prompt text to guarantee non-empty description for DB/API
      const promptText = input.prompt.trim() || (input.mode === "cover" ? "Cover generation" : "Advanced generation");
      const baseTitle = input.title || promptText.slice(0, 45);

      const genId1 = await createGeneration({
        userId,
        userType,
        mode: input.mode,
        status: "PENDING",
        prompt: promptText,
        title: `${baseTitle} (v1)`,
        style: input.style,
        lyrics: input.lyrics,
        uploadedAudioUrl: input.uploadedAudioUrl,
        trackIndex: 0,
      });

      const genId2 = await createGeneration({
        userId,
        userType,
        mode: input.mode,
        status: "PENDING",
        prompt: promptText,
        title: `${baseTitle} (v2)`,
        style: input.style,
        lyrics: input.lyrics,
        uploadedAudioUrl: input.uploadedAudioUrl,
        trackIndex: 1,
      });

      try {
        // Submit to ApiFrame
        const result = await submitGeneration({
          prompt: promptText,
          mode: input.mode,
          title: input.title,
          style: input.style,
          lyrics: input.lyrics,
          instrumental: input.instrumental,
          negativeTags: input.negativeTags,
          vocalGender: input.vocalGender,
          modelVersion: input.modelVersion,
          uploadedAudioUrl: input.uploadedAudioUrl,
          weirdness: input.weirdness,
          styleInfluence: input.styleInfluence,
          audioInfluence: input.audioInfluence,
          customMode: input.customMode,
        });

        // Update both with job ID
        await updateGenerationStatus(genId1, "FIRST_STAGE", {
          apiFrameResponse: result.taskId,
        });
        await updateGenerationStatus(genId2, "FIRST_STAGE", {
          apiFrameResponse: result.taskId,
        });

        return { generationIds: [genId1, genId2], taskId: result.taskId };
      } catch (err) {
        console.error("ApiFrame submission error:", err);

        // Fallback to simulated generation for both records
        const setupSimulation = (genId: number) => {
          setTimeout(async () => {
            await updateGenerationStatus(genId, "FIRST_STAGE");
          }, 2000);

          setTimeout(async () => {
            await updateGenerationStatus(genId, "SECOND_STAGE");
          }, 6000);

          setTimeout(async () => {
            const audioUrl = generatePlaceholderAudio();
            const imageUrl = generatePlaceholderImage(genId);
            await updateGenerationStatus(genId, "COMPLETE", { audioUrl, imageUrl });
          }, 9000);
        };

        setupSimulation(genId1);
        setupSimulation(genId2);

        return { generationIds: [genId1, genId2], taskId: null };
      }
    }),

  poll: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const gen = await findGenerationById(input.id);
      if (!gen) {
        return { status: "FAILED" as const, audioUrl: null };
      }

      // If we have an ApiFrame job ID, try to fetch real status
      if (gen.apiFrameResponse && (gen.status === "PENDING" || gen.status === "FIRST_STAGE" || gen.status === "SECOND_STAGE")) {
        try {
          const result = await fetchGeneration(gen.apiFrameResponse);

          if (result.status === "COMPLETE" && result.tracks && result.tracks.length > 0) {
            const trackIdx = Math.min(gen.trackIndex ?? 0, result.tracks.length - 1);
            const track = result.tracks[trackIdx];
            await updateGenerationStatus(gen.id, "COMPLETE", {
              audioUrl: track.audio_url || undefined,
              streamUrl: track.stream_url || undefined,
              imageUrl: track.image_url || undefined,
              musicStyle: track.music_style || result.musicStyle || undefined,
              analyzedLyrics: track.analyzed_lyrics || result.analyzedLyrics || undefined,
            });

            return {
              status: "COMPLETE",
              audioUrl: track.audio_url,
              streamUrl: track.stream_url,
              imageUrl: track.image_url,
              musicStyle: track.music_style || result.musicStyle,
              analyzedLyrics: track.analyzed_lyrics || result.analyzedLyrics,
              title: gen.title,
              prompt: gen.prompt,
              lyrics: track.lyrics,
              style: track.style,
            };
          } else if (result.status === "FAILED") {
            await updateGenerationStatus(gen.id, "FAILED");
            return { status: "FAILED" as const, audioUrl: null };
          }

          // Still processing - update intermediate status
          const intermediateStatus = result.status === "ON_QUEUE" ? "PENDING" :
            result.status === "TEXT_GENERATED" ? "FIRST_STAGE" :
            result.status === "FIRST_AUDIO_READY" ? "SECOND_STAGE" :
            gen.status;
          
          if (intermediateStatus !== gen.status) {
            await updateGenerationStatus(gen.id, intermediateStatus);
          }
        } catch (err) {
          console.error("ApiFrame poll error:", err);
        }
      }

      return {
        status: gen.status,
        audioUrl: gen.audioUrl,
        streamUrl: gen.streamUrl,
        imageUrl: gen.imageUrl,
        musicStyle: gen.musicStyle,
        analyzedLyrics: gen.analyzedLyrics,
        title: gen.title,
        prompt: gen.prompt,
        lyrics: gen.lyrics,
        style: gen.style,
        uploadedAudioUrl: gen.uploadedAudioUrl,
        mode: gen.mode,
      };
    }),

  list: authedQuery.query(async ({ ctx }) => {
    return findGenerationsByUser(ctx.user.id);
  }),

  upload: authedQuery
    .input(z.object({
      filename: z.string(),
      mimeType: z.string(),
      base64Data: z.string(),
    }))
    .mutation(async ({ input }) => {
      // Decode base64 and upload to ApiFrame
      const buffer = Buffer.from(input.base64Data, "base64");
      
      try {
        // Use a simple upload approach - send to ApiFrame
        const formData = new FormData();
        const blob = new Blob([buffer], { type: input.mimeType });
        formData.append("file", blob, input.filename);

        const resp = await fetch("https://api.apiframe.ai/v2/music/upload", {
          method: "POST",
          headers: {
            "X-API-Key": "afk_f2bd9298f975510e40d2d126c80afe1b087a08e9",
          },
          body: formData as unknown as BodyInit,
        });

        if (!resp.ok) {
          // Fallback: store locally and return a data URL
          const dataUrl = `data:${input.mimeType};base64,${input.base64Data}`;
          return { url: dataUrl };
        }

        const data = (await resp.json()) as { url?: string; fileUrl?: string };
        return { url: (data.url || data.fileUrl || "") as string };
      } catch {
        // Fallback: return data URL for local use
        const dataUrl = `data:${input.mimeType};base64,${input.base64Data}`;
        return { url: dataUrl };
      }
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await deleteGeneration(input.id, ctx.user.id);
      return { success: true };
    }),

  publish: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const gen = await findGenerationById(input.id);
      if (!gen) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Generation not found",
        });
      }
      if (gen.userId !== ctx.user.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You do not own this generation",
        });
      }
      if (gen.status !== "COMPLETE" || !gen.audioUrl) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Only completed generations can be published",
        });
      }

      if (gen.isPublished) {
        return { success: true };
      }

      const trackId = await createTrack({
        title: gen.title || gen.prompt.slice(0, 45) || "Untitled",
        artist: ctx.user.name || "User #" + ctx.user.id,
        coverColor: "#6366f1",
        coverImage: gen.imageUrl || "/covers/default.jpg",
        audioUrl: gen.audioUrl,
        lyrics: gen.lyrics || gen.analyzedLyrics || undefined,
        musicStyle: gen.style || gen.musicStyle || undefined,
        modelVersion: "v5.5",
        playCount: 0,
        likeCount: 0,
        commentCount: 0,
      });

      await getDb()
        .update(generations)
        .set({ isPublished: true })
        .where(eq(generations.id, gen.id));

      return { success: true, trackId };
    }),
});
