import { eq, desc, sql } from "drizzle-orm";
import { tracks, comments } from "@db/schema";
import { getDb } from "./connection";

export type InsertTrack = typeof tracks.$inferInsert;
export type InsertComment = typeof comments.$inferInsert;

export async function createTrack(data: InsertTrack) {
  const result = await getDb().insert(tracks).values(data);
  return Number(result[0].insertId);
}

export async function findAllTracks(limit = 20, offset = 0) {
  return getDb()
    .select()
    .from(tracks)
    .orderBy(desc(tracks.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function findTrackById(id: number) {
  const rows = await getDb()
    .select()
    .from(tracks)
    .where(eq(tracks.id, id))
    .limit(1);
  return rows.at(0);
}

export async function incrementPlayCount(id: number) {
  await getDb()
    .update(tracks)
    .set({ playCount: sql`${tracks.playCount} + 1` })
    .where(eq(tracks.id, id));
}

export async function incrementLikeCount(id: number) {
  await getDb()
    .update(tracks)
    .set({ likeCount: sql`${tracks.likeCount} + 1` })
    .where(eq(tracks.id, id));
}

export async function createComment(data: InsertComment) {
  const result = await getDb().insert(comments).values(data);
  await getDb()
    .update(tracks)
    .set({ commentCount: sql`${tracks.commentCount} + 1` })
    .where(eq(tracks.id, data.trackId));
  return Number(result[0].insertId);
}

export async function findCommentsByTrack(trackId: number) {
  return getDb()
    .select()
    .from(comments)
    .where(eq(comments.trackId, trackId))
    .orderBy(desc(comments.createdAt));
}

export async function seedTracks() {
  const existing = await getDb().select().from(tracks).limit(1);
  if (existing.length > 0) return;

  const seedData: InsertTrack[] = [
    { title: "Neon Dreams at Midnight", artist: "SynthWave Collective", coverColor: "#ff0055", coverImage: "/covers/neon-dreams.jpg", playCount: 309000, likeCount: 5700, commentCount: 975, modelVersion: "v5.5", lyrics: "[Verse]\nNeon lights are flickering\nOn the streets of digital dreams\nWe're running through the circuitry\nFollowing the electric streams\n\n[Chorus]\nNeon dreams at midnight\nGlow beneath the silicon sky\nEvery heartbeat's a byte\nIn this world we amplify" },
    { title: "Cosmic Deja Vu", artist: "Dream Relic", coverColor: "#00f3ff", coverImage: "/covers/cosmic-deja-vu.jpg", playCount: 337000, likeCount: 7200, commentCount: 821, modelVersion: "v5.5", lyrics: "[Verse]\nI've seen this star before\nIn another life, another shore\nThe cosmic wind it calls my name\nDancing in the astral flame\n\n[Chorus]\nCosmic deja vu\nEverything old is new\nCosmic deja vu\nI'm coming home to you" },
    { title: "Digital Heartbreak", artist: "CyberPunk Princess", coverColor: "#aaff00", coverImage: "/covers/digital-heartbreak.jpg", playCount: 170000, likeCount: 4600, commentCount: 376, modelVersion: "v5.5", lyrics: "[Verse]\nYou deleted all our memories\nWith a single command line\nMy heart was running on your server\nNow I'm offline all the time\n\n[Chorus]\nDigital heartbreak, system crash\nOur love was just a program\nDigital heartbreak, data trash\nI'm just a ghost in the RAM" },
    { title: "The Questions", artist: "Alejopastran", coverColor: "#ffaa00", coverImage: "/covers/the-questions.jpg", playCount: 112000, likeCount: 2200, commentCount: 180, modelVersion: "v4.5-all", lyrics: "[Verse]\nWhy do the stars keep falling down?\nWhy does the world keep spinning round?\nWhere do the lost ones go to hide?\nWhere do the broken dreams reside?\n\n[Chorus]\nThe questions keep me up at night\nSearching for answers in the moonlight\nThe questions burning in my mind\nAre we running out of time?" },
    { title: "R U Still There", artist: "Haelo", coverColor: "#ff0055", coverImage: "/covers/r-u-still-there.jpg", playCount: 104000, likeCount: 2800, commentCount: 209, modelVersion: "v4.5-all", lyrics: "[Verse]\nI sent a message through the wire\nBut all I got was static noise\nThe signal's getting weaker now\nLost among the digital void\n\n[Chorus]\nAre you still there?\nCan you hear me calling?\nAre you still there?\nOr am I just falling?" },
    { title: "Hometown Memories", artist: "Phelipe", coverColor: "#00f3ff", coverImage: "/covers/hometown-memories.jpg", playCount: 75000, likeCount: 1900, commentCount: 141, modelVersion: "v5", lyrics: "[Verse]\nWalking down the old dirt road\nWhere we used to run and play\nThe oak tree still stands tall\nWhere we carved our names that day\n\n[Chorus]\nHometown memories never fade\nLike photographs in amber made\nHometown echoes in my heart\nNo matter how far we drift apart" },
    { title: "Triple Arch Over Me", artist: "Lofn AI", coverColor: "#aaff00", coverImage: "/covers/triple-arch-over-me.jpg", playCount: 218000, likeCount: 3000, commentCount: 272, modelVersion: "v5.5", lyrics: "[Verse]\nThree bridges cross the river wide\nEach one a path to the other side\nThe stone arches reach for the sky\nWhile the water flows endlessly by\n\n[Chorus]\nTriple arch over me\nAncient gateway to the sea\nTriple arch standing tall\nWatching centuries rise and fall" },
    { title: "Cinnamon Sugar Butter Baby", artist: "Angelxxbabi", coverColor: "#ffaa00", coverImage: "/covers/cinnamon-sugar-butter-baby.jpg", playCount: 119000, likeCount: 2200, commentCount: 185, modelVersion: "v5", lyrics: "[Verse]\nSweet like Sunday morning pancakes\nWarm like sunshine on my face\nYou're the honey in my coffee\nThe sweetness I can't replace\n\n[Chorus]\nCinnamon sugar butter baby\nYou make my whole world go hazy\nCinnamon sugar butter love\nYou're all I'm dreaming of" },
    { title: "Slow Down Tonight", artist: "Shin0517", coverColor: "#ff0055", coverImage: "/covers/slow-down-tonight.jpg", playCount: 88000, likeCount: 2000, commentCount: 159, modelVersion: "v5.5", lyrics: "[Verse]\nThe city's moving way too fast\nThese neon moments never last\nLet me catch my breath with you\nUnderneath the midnight blue\n\n[Chorus]\nSlow down tonight\nLet the world spin out of sight\nSlow down tonight\nEverything will be alright" },
    { title: "Deep Blue Ocean", artist: "Guavana", coverColor: "#00f3ff", coverImage: "/covers/deep-blue-ocean.jpg", playCount: 181000, likeCount: 4300, commentCount: 392, modelVersion: "v5.5", lyrics: "[Verse]\nBeneath the waves where silence lives\nThe ancient coral cathedral gives\nA sanctuary for the soul\nWhere broken hearts can become whole\n\n[Chorus]\nDeep blue ocean take me in\nWash away my every sin\nDeep blue ocean hold me close\nYou're the only thing I know" },
    { title: "Electric Soul", artist: "Voltage Dreamer", coverColor: "#aaff00", coverImage: "/covers/electric-soul.jpg", playCount: 245000, likeCount: 5100, commentCount: 445, modelVersion: "v5.5", lyrics: "[Verse]\nPlug me in and turn me on\nMy electric soul is never gone\nDancing through the circuit boards\nMaking music with the chords\n\n[Chorus]\nElectric soul, burning bright\nLight up the dark tonight\nElectric soul, set me free\nThis is my identity" },
    { title: "Summer Rain Cover", artist: "GTZY", coverColor: "#ffaa00", coverImage: "/covers/summer-rain-cover.jpg", playCount: 254000, likeCount: 2200, commentCount: 198, modelVersion: "v5", lyrics: "[Verse]\nSummer rain falling down\nWashing away the dust of town\nPetals floating on the street\nHearts still skipping to the beat\n\n[Chorus]\nSummer rain, summer rain\nWash away the pain\nSummer rain, summer rain\nLove will come again" },
    { title: "District K Dreams", artist: "JSP", coverColor: "#ff0055", coverImage: "/covers/district-k-dreams.jpg", playCount: 267000, likeCount: 2200, commentCount: 203, modelVersion: "v4.5-all", lyrics: "[Verse]\nIn District K where the dreamers stay\nEvery night turns into day\nThe skyline burns with neon hope\nTightrope walkers on the slope\n\n[Chorus]\nDistrict K dreams never die\nReach up and touch the sky\nDistrict K dreams come alive\nIn the district we survive" },
    { title: "Baby Boy Was Bad", artist: "Sonoa", coverColor: "#00f3ff", coverImage: "/covers/baby-boy-was-bad.jpg", playCount: 349000, likeCount: 2800, commentCount: 256, modelVersion: "v5", lyrics: "[Verse]\nHe walked in like he owned the place\nWith that mischief written on his face\nTrouble follows where he goes\nEverybody already knows\n\n[Chorus]\nBaby boy was bad\nThe best time I ever had\nBaby boy was wild\nDangerous as a child" },
    { title: "Feeling of Love", artist: "Lucid Dreamer Records", coverColor: "#aaff00", coverImage: "/covers/feeling-of-love.jpg", playCount: 384000, likeCount: 3100, commentCount: 278, modelVersion: "v5.5", lyrics: "[Verse]\nIt's the way your hand fits mine\nLike the stars were all aligned\nIt's the whisper in the dark\nThat ignites the smallest spark\n\n[Chorus]\nThis feeling of love\nLifts me up above\nThis feeling of love\nIs all I'm dreaming of" },
    { title: "No Go Judge Me", artist: "Oyojee", coverColor: "#ffaa00", coverImage: "/covers/no-go-judge-me.jpg", playCount: 712000, likeCount: 57000, commentCount: 1200, modelVersion: "v5.5", lyrics: "[Verse]\nI walk my path, I sing my song\nDon't need your verdict to belong\nMy story's written in the stars\nNot in your petty little bars\n\n[Chorus]\nNo go judge me\nYou don't know my journey\nNo go judge me\nI'm living wild and free" },
    { title: "Welcome to Earth 1", artist: "XAVI", coverColor: "#ff0055", coverImage: "/covers/welcome-to-earth-1.jpg", playCount: 645000, likeCount: 51000, commentCount: 980, modelVersion: "v5.5", lyrics: "[Verse]\nWelcome stranger to this world\nWhere the flags are all unfurled\nTake a seat and look around\nWonder at the sights and sounds\n\n[Chorus]\nWelcome to Earth number one\nWhere the journey's just begun\nWelcome to Earth, make your stand\nThis is our native land" },
    { title: "Easy Come Hard Go", artist: "Hotdog Daddy", coverColor: "#00f3ff", coverImage: "/covers/easy-come-hard-go.jpg", playCount: 576000, likeCount: 45000, commentCount: 876, modelVersion: "v5.5", lyrics: "[Verse]\nThe fortune came like morning light\nShining brilliant, pure and bright\nBut shadows lengthen with the day\nAnd gold has a way to stray\n\n[Chorus]\nEasy come and hard go\nThat's the only way I know\nEasy come and hard go\nWatch the rising falling show" },
    { title: "Sofia Kroun", artist: "XAVI", coverColor: "#aaff00", coverImage: "/covers/sofia-kroun.jpg", playCount: 254000, likeCount: 2200, commentCount: 198, modelVersion: "v5", lyrics: "[Verse]\nSofia walks the empty streets\nWhere the silence and the heartache meets\nShe's searching for a place to call her own\nBut every door is overgrown\n\n[Chorus]\nWelcome to nowhere, population one\nWhere the days are dark and the nights are long\nWelcome to nowhere, the end of the road\nCarrying the heaviest load" },
    { title: "How Could A Movie Die", artist: "Sonoa", coverColor: "#ffaa00", coverImage: "/covers/how-could-a-movie-die.jpg", playCount: 371000, likeCount: 3000, commentCount: 267, modelVersion: "v5", lyrics: "[Verse]\nThe credits rolled, the lights came on\nBut our story wasn't gone\nScenes were cut, the plot was lost\nWhat a terrible, tragic cost\n\n[Chorus]\nHow could a movie die\nWhen the audience still cries?\nHow could a movie end\nWhen we never hit send?" },
    { title: "Ethereal Night", artist: "Moonlight Ensemble", coverColor: "#6366f1", coverImage: "/covers/ethereal-night.jpg", playCount: 456000, likeCount: 3200, commentCount: 412, modelVersion: "v5.5", lyrics: "[Verse]\nMoonlight paints the city silver\nStars align and we both quiver\nIn this moment time stands still\nHearts collide against our will\n\n[Chorus]\nEthereal night, take us higher\nSet our spirits all on fire\nEthereal night, never end\nStay with me my dearest friend" },
  ];

  for (const track of seedData) {
    await getDb().insert(tracks).values(track);
  }
}
