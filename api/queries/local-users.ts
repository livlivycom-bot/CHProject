import { eq, sql } from "drizzle-orm";
import { localUsers } from "@db/schema";
import { getDb } from "./connection";

export type InsertLocalUser = typeof localUsers.$inferInsert;

export async function createLocalUser(data: InsertLocalUser) {
  const result = await getDb().insert(localUsers).values(data);
  return Number(result[0].insertId);
}

export async function findLocalUserByEmail(email: string) {
  const rows = await getDb()
    .select()
    .from(localUsers)
    .where(eq(localUsers.email, email))
    .limit(1);
  return rows.at(0);
}

export async function findLocalUserByUsername(username: string) {
  const rows = await getDb()
    .select()
    .from(localUsers)
    .where(eq(localUsers.username, username))
    .limit(1);
  return rows.at(0);
}

export async function findLocalUserById(id: number) {
  const rows = await getDb()
    .select()
    .from(localUsers)
    .where(eq(localUsers.id, id))
    .limit(1);
  return rows.at(0);
}

export async function getLocalUserCredits(id: number): Promise<number> {
  const rows = await getDb()
    .select({ credits: localUsers.credits })
    .from(localUsers)
    .where(eq(localUsers.id, id))
    .limit(1);
  return rows.at(0)?.credits ?? 0;
}

export async function deductLocalUserCredits(id: number, amount: number): Promise<void> {
  await getDb()
    .update(localUsers)
    .set({ credits: sql`${localUsers.credits} - ${amount}` })
    .where(eq(localUsers.id, id));
}
