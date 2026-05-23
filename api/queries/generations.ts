import { eq, desc, and } from "drizzle-orm";
import { generations } from "@db/schema";
import { getDb } from "./connection";

export type InsertGeneration = typeof generations.$inferInsert;

export async function createGeneration(data: InsertGeneration) {
  const result = await getDb().insert(generations).values(data);
  return Number(result[0].insertId);
}

export async function findGenerationById(id: number) {
  const rows = await getDb()
    .select()
    .from(generations)
    .where(eq(generations.id, id))
    .limit(1);
  return rows.at(0);
}

export async function updateGenerationStatus(
  id: number,
  status: string,
  updates?: {
    audioUrl?: string;
    streamUrl?: string;
    imageUrl?: string;
    musicStyle?: string;
    analyzedLyrics?: string;
    apiFrameResponse?: string;
  }
) {
  const updateData: Record<string, unknown> = { status };
  if (updates?.audioUrl !== undefined) updateData.audioUrl = updates.audioUrl;
  if (updates?.streamUrl !== undefined) updateData.streamUrl = updates.streamUrl;
  if (updates?.imageUrl !== undefined) updateData.imageUrl = updates.imageUrl;
  if (updates?.musicStyle !== undefined) updateData.musicStyle = updates.musicStyle;
  if (updates?.analyzedLyrics !== undefined) updateData.analyzedLyrics = updates.analyzedLyrics;
  if (updates?.apiFrameResponse !== undefined) updateData.apiFrameResponse = updates.apiFrameResponse;
  
  await getDb()
    .update(generations)
    .set(updateData)
    .where(eq(generations.id, id));
}

export async function findGenerationsByUser(userId: number) {
  return getDb()
    .select()
    .from(generations)
    .where(eq(generations.userId, userId))
    .orderBy(desc(generations.createdAt));
}

export async function deleteGeneration(id: number, userId: number) {
  await getDb()
    .delete(generations)
    .where(and(eq(generations.id, id), eq(generations.userId, userId)));
}
