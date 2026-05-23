import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  int,
  boolean,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
  credits: int("credits").default(50).notNull(),
});

export type User = typeof users.$inferSelect;

export const localUsers = mysqlTable("local_users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 100 }).notNull().unique(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  displayName: varchar("displayName", { length: 255 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  credits: int("credits").default(50).notNull(),
});

export type LocalUser = typeof localUsers.$inferSelect;

export const generations = mysqlTable("generations", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
  userType: mysqlEnum("userType", ["oauth", "local"]).default("oauth").notNull(),
  mode: mysqlEnum("mode", ["simple", "advanced", "cover"]).default("simple").notNull(),
  status: mysqlEnum("status", [
    "PENDING",
    "FIRST_STAGE",
    "SECOND_STAGE",
    "COMPLETE",
    "FAILED",
  ])
    .default("PENDING")
    .notNull(),
  prompt: text("prompt").notNull(),
  title: varchar("title", { length: 255 }),
  style: text("style"),
  lyrics: text("lyrics"),
  musicStyle: text("musicStyle"),
  analyzedLyrics: text("analyzedLyrics"),
  audioUrl: varchar("audioUrl", { length: 500 }),
  streamUrl: varchar("streamUrl", { length: 500 }),
  imageUrl: varchar("imageUrl", { length: 500 }),
  uploadedAudioUrl: varchar("uploadedAudioUrl", { length: 500 }),
  apiFrameJobId: varchar("apiFrameJobId", { length: 255 }),
  apiFrameResponse: text("apiFrameResponse"),
  trackIndex: int("trackIndex").default(0).notNull(),
  isPublished: boolean("isPublished").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export type Generation = typeof generations.$inferSelect;

export const tracks = mysqlTable("tracks", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  artist: varchar("artist", { length: 255 }).notNull(),
  coverColor: varchar("coverColor", { length: 7 }).default("#ff0055"),
  coverImage: varchar("coverImage", { length: 255 }),
  playCount: int("playCount").default(0),
  likeCount: int("likeCount").default(0),
  commentCount: int("commentCount").default(0),
  modelVersion: varchar("modelVersion", { length: 10 }).default("v5.5"),
  lyrics: text("lyrics"),
  musicStyle: text("musicStyle"),
  analyzedLyrics: text("analyzedLyrics"),
  audioUrl: varchar("audioUrl", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Track = typeof tracks.$inferSelect;

export const comments = mysqlTable("comments", {
  id: serial("id").primaryKey(),
  trackId: bigint("trackId", { mode: "number", unsigned: true }).notNull(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
  userName: varchar("userName", { length: 255 }).notNull(),
  userAvatar: varchar("userAvatar", { length: 500 }),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Comment = typeof comments.$inferSelect;

export const userSettings = mysqlTable("user_settings", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
  userType: mysqlEnum("userType", ["oauth", "local"]).default("oauth").notNull(),
  apiFrameKey: varchar("apiFrameKey", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export type UserSetting = typeof userSettings.$inferSelect;
