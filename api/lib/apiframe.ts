/// <reference lib="dom" />
// ApiFrame API Client for Suno v5.5 integration
const APIFRAME_BASE = "https://api.apiframe.ai";
const API_KEY = "afk_f2bd9298f975510e40d2d126c80afe1b087a08e9";

export interface GenerateRequest {
  prompt: string;
  mode: "simple" | "advanced" | "cover";
  title?: string;
  style?: string;
  instrumental?: boolean;
  negativeTags?: string;
  vocalGender?: "m" | "f";
  lyrics?: string;
  uploadedAudioUrl?: string;
  modelVersion?: string;
  weirdness?: number;
  styleInfluence?: number;
  audioInfluence?: number;
  customMode?: boolean;
}

export interface GenerateResponse {
  taskId: string;
}

export interface FetchResponse {
  status: string;
  tracks?: Array<{
    id: string;
    title: string;
    style?: string;
    lyrics?: string;
    audio_url?: string;
    stream_url?: string;
    music_style?: string;
    analyzed_lyrics?: string;
    image_url?: string;
    image_large_url?: string;
  }>;
  error?: string;
  musicStyle?: string;
  analyzedLyrics?: string;
}

/**
 * Submit a music generation job to ApiFrame (Suno)
 */
export async function submitGeneration(
  req: GenerateRequest
): Promise<GenerateResponse> {
  const body: Record<string, unknown> = {
    prompt: req.prompt,
    model: "suno",
    sunoParams: {
      model_version: req.modelVersion || "V5_5",
    },
  };

  const sp = body.sunoParams as Record<string, unknown>;

  if (req.mode === "simple") {
    sp.custom_mode = false;
    sp.instrumental = req.instrumental ?? false;
  } else if (req.mode === "advanced") {
    sp.custom_mode = true;
    sp.instrumental = req.instrumental ?? false;
    if (req.title) sp.title = req.title;
    if (req.style) sp.style = req.style;
    if (req.negativeTags) sp.negative_tags = req.negativeTags;
    if (req.vocalGender) sp.vocal_gender = req.vocalGender;
    if (req.lyrics) body.prompt = req.lyrics;
  } else if (req.mode === "cover") {
    sp.custom_mode = req.customMode ?? true;
    sp.instrumental = req.instrumental ?? false;
    if (req.uploadedAudioUrl) sp.audio_reference = req.uploadedAudioUrl;
    if (req.title) sp.title = req.title;
    if (req.style) sp.style = req.style;
    if (req.negativeTags) sp.negative_tags = req.negativeTags;
    if (req.vocalGender) sp.vocal_gender = req.vocalGender;
    if (req.lyrics) body.prompt = req.lyrics;
    if (req.weirdness !== undefined) sp.weirdness = req.weirdness;
    if (req.styleInfluence !== undefined) sp.style_influence = req.styleInfluence;
    if (req.audioInfluence !== undefined) sp.audio_influence = req.audioInfluence;
  }

  const resp = await fetch(`${APIFRAME_BASE}/v2/music/generate`, {
    method: "POST",
    headers: {
      "X-API-Key": API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`ApiFrame generate failed (${resp.status}): ${text}`);
  }

  const data = (await resp.json()) as { jobId?: string; task_id?: string; error?: string };
  if (data.error) {
    throw new Error(`ApiFrame error: ${data.error}`);
  }
  return { taskId: (data.jobId || data.task_id) as string };
}

/**
 * Fetch the status and result of a generation job
 */
export async function fetchGeneration(jobId: string): Promise<FetchResponse> {
  const resp = await fetch(`${APIFRAME_BASE}/v2/jobs/${jobId}`, {
    method: "GET",
    headers: {
      "X-API-Key": API_KEY,
      "Content-Type": "application/json",
    },
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`ApiFrame fetch failed (${resp.status}): ${text}`);
  }

  const data = (await resp.json()) as Record<string, unknown>;

  const status = data.status as string;
  const result = (data.result as Record<string, unknown>) || {};
  const tracks = (result.tracks as Array<Record<string, unknown>>) || [];

  if (status === "SUCCESS" || status === "COMPLETED") {
    return {
      status: "COMPLETE",
      tracks: tracks.map((t) => ({
        id: (t.id || t.track_id) as string,
        title: (t.title || "Untitled") as string,
        style: t.style as string | undefined,
        lyrics: t.lyrics as string | undefined,
        audio_url: (t.audio_url || t.audioUrl) as string | undefined,
        stream_url: (t.stream_url || t.streamUrl) as string | undefined,
        music_style: (t.music_style || t.musicStyle) as string | undefined,
        analyzed_lyrics: (t.analyzed_lyrics || t.analyzedLyrics) as string | undefined,
        image_url: (t.image_url || t.imageUrl || t.image_large_url) as string | undefined,
        image_large_url: t.image_large_url as string | undefined,
      })),
      musicStyle: (result.music_style as string) || (result.musicStyle as string),
      analyzedLyrics: (result.analyzed_lyrics as string) || (result.analyzedLyrics as string),
    };
  }

  if (status === "FAILED" || status === "ERROR") {
    return {
      status: "FAILED",
      error: (data.error || "Generation failed") as string,
    };
  }

  return {
    status: status || "PENDING",
    tracks: [],
  };
}

/**
 * Upload audio file for cover mode
 */
export async function uploadAudioFile(
  audioBuffer: Buffer,
  filename: string
): Promise<string> {
  const formData = new FormData();
  const blob = new Blob([new Uint8Array(audioBuffer)], { type: "audio/mpeg" });
  formData.append("file", blob, filename);

  const resp = await fetch(`${APIFRAME_BASE}/v2/music/upload`, {
    method: "POST",
    headers: { "X-API-Key": API_KEY },
    body: formData as unknown as BodyInit,
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`ApiFrame upload failed (${resp.status}): ${text}`);
  }

  const data = (await resp.json()) as { url?: string; fileUrl?: string; error?: string };
  if (data.error) {
    throw new Error(`Upload error: ${data.error}`);
  }
  return (data.url || data.fileUrl || "") as string;
}
