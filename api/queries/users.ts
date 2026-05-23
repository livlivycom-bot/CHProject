import { eq, sql } from "drizzle-orm";
import * as schema from "@db/schema";
import { getDb } from "./connection";
import { env } from "../lib/env";

type InsertUser = typeof schema.users.$inferInsert;

export async function findUserByUnionId(unionId: string) {
  const rows = await getDb()
    .select()
    .from(schema.users)
    .where(eq(schema.users.unionId, unionId))
    .limit(1);
  return rows.at(0);
}

export async function upsertUser(data: InsertUser) {
  const values = { ...data };
  const updateSet: Partial<InsertUser> = {
    lastSignInAt: new Date(),
    ...data,
  };

  if (
    values.role === undefined &&
    values.unionId &&
    values.unionId === env.ownerUnionId
  ) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  await getDb()
    .insert(schema.users)
    .values(values)
    .onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserCredits(id: number): Promise<number> {
  const rows = await getDb()
    .select({ credits: schema.users.credits })
    .from(schema.users)
    .where(eq(schema.users.id, id))
    .limit(1);
  return rows.at(0)?.credits ?? 0;
}

export async function deductUserCredits(id: number, amount: number): Promise<void> {
  await getDb()
    .update(schema.users)
    .set({ credits: sql`${schema.users.credits} - ${amount}` })
    .where(eq(schema.users.id, id));
}
