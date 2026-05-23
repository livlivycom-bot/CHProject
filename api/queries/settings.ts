import { eq, and } from "drizzle-orm";
import { userSettings } from "@db/schema";
import { getDb } from "./connection";

export type InsertUserSetting = typeof userSettings.$inferInsert;

export async function findUserSettings(userId: number, userType: string) {
  const rows = await getDb()
    .select()
    .from(userSettings)
    .where(
      and(
        eq(userSettings.userId, userId),
        eq(userSettings.userType, userType as "oauth" | "local")
      )
    )
    .limit(1);
  return rows.at(0);
}

export async function upsertUserSettings(
  userId: number,
  userType: string,
  data: Partial<InsertUserSetting>
) {
  const existing = await findUserSettings(userId, userType);
  if (existing) {
    await getDb()
      .update(userSettings)
      .set(data)
      .where(eq(userSettings.id, existing.id));
    return existing.id;
  } else {
    const result = await getDb()
      .insert(userSettings)
      .values({ userId, userType: userType as "oauth" | "local", ...data });
    return Number(result[0].insertId);
  }
}
