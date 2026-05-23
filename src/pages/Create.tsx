import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import GenerationCard from "@/components/GenerationCard";
import {
  Sparkles,
  Settings,
  Wand2,
  AlertCircle,
  Upload,
  Music,
  Mic,
  X,
  Loader2,
  ChevronDown,
  ChevronUp,
  Scissors,
  Info,
  RotateCw,
  Library,
  Maximize2,
} from "lucide-react";

type Mode = "simple" | "advanced" | "cover";

interface ActiveGen {
  id: number;
  prompt: string;
  title?: string | null;
  status: string;
  audioUrl?: string | null;
  streamUrl?: string | null;
  imageUrl?: string | null;
  musicStyle?: string | null;
  analyzedLyrics?: string | null;
  lyrics?: string | null;
  style?: string | null;
  mode?: string | null;
  uploadedAudioUrl?: string | null;
}

const modeConfig: Record<Mode, { label: string; icon: typeof Sparkles; desc: string }> = {
  simple: { label: "Simple", icon: Sparkles, desc: "Describe your song, AI does the rest" },
  advanced: { label: "Advanced", icon: Settings, desc: "Full control over style, lyrics, vocals" },
  cover: { label: "Cover", icon: Mic, desc: "Upload audio, AI analyzes and recreates" },
};

const suggestedPrompts = [
  "Make an upbeat pop song about summer love",
  "Create a dark electronic track with haunting vocals",
  "Write a lo-fi hip hop beat for studying",
  "Generate a heavy metal anthem about dragons",
  "Make a jazz fusion piece with saxophone solos",
];

const PRESET_STYLES = [
  "deathstep", "emotiva", "heavy groove", "militant", "intense beats",
  "cyberpunk", "synthwave", "future bass", "phonk", "ambient",
  "cinematic", "post-rock", "melodic metal", "dark hip-hop", "lo-fi",
  "deep house", "techno", "indie folk", "dreampop", "glitch hop"
];

export default function Create() {
  const { user, isAuthenticated } = useAuth();
  const hasEnoughCredits = !isAuthenticated || (user && user.credits >= 10);
  const [mode, setMode] = useState<Mode>("simple");
  const [prompt, setPrompt] = useState("");
  const [title, setTitle] = useState("");
  const [style, setStyle] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [instrumental, setInstrumental] = useState(false);
  const [negativeTags, setNegativeTags] = useState("");
  const [vocalGender, setVocalGender] = useState<"m" | "f" | undefined>(undefined);
  const [modelVersion, setModelVersion] = useState("V5_5");
  const [uploadedFile, setUploadedFile] = useState<{ name: string; url: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeGens, setActiveGens] = useState<ActiveGen[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Advanced sliders
  const [weirdness, setWeirdness] = useState(50);
  const [styleInfluence, setStyleInfluence] = useState(50);
  const [audioInfluence, setAudioInfluence] = useState(25);
  const [lyricsMode, setLyricsMode] = useState<"manual" | "auto">("manual");

  // Collapsible panels
  const [expandStyles, setExpandStyles] = useState(true);
  const [expandLyrics, setExpandLyrics] = useState(true);
  const [expandMoreOptions, setExpandMoreOptions] = useState(false);

  // New state & handlers for cover options
  const [isLyricsModalOpen, setIsLyricsModalOpen] = useState(false);
  const [isSelectSongModalOpen, setIsSelectSongModalOpen] = useState(false);
  const [visibleStyles, setVisibleStyles] = useState(PRESET_STYLES.slice(0, 9));

  const handleShuffleStyles = useCallback(() => {
    const shuffled = [...PRESET_STYLES].sort(() => 0.5 - Math.random());
    setVisibleStyles(shuffled.slice(0, 9));
  }, []);

  const handleClearStyle = useCallback(() => {
    setStyle("");
  }, []);

  const renderCustomSlider = useCallback((
    label: string,
    value: number,
    onChange: (val: number) => void,
    tooltipText: string
  ) => {
    return (
      <div className="space-y-2 py-3 border-b border-white/5 last:border-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-white/90">
            <span>{label}</span>
            <div className="group relative flex items-center">
              <Info size={14} className="text-[#7a7a7a] cursor-pointer hover:text-white transition-colors" />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-[#1e1e1e] text-white text-[11px] rounded-lg shadow-xl border border-white/10 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 z-50 text-center leading-normal">
                {tooltipText}
              </div>
            </div>
          </div>
          <span className="text-sm font-extrabold text-white">{value}%</span>
        </div>
        
        <div className="relative flex items-center h-8">
          {/* Ticks background */}
          <div className="absolute inset-0 flex justify-between items-center pointer-events-none px-1">
            {[...Array(11)].map((_, i) => (
              <div
                key={i}
                className="w-[1.5px] h-3 bg-[#2a2a2a] rounded-full"
              />
            ))}
          </div>
          
          {/* Custom Webkit / Mozilla Range Input */}
          <input
            type="range"
            min="0"
            max="100"
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full appearance-none bg-transparent cursor-pointer relative z-10 h-8 focus:outline-none
              [&::-webkit-slider-runnable-track]:bg-transparent
              [&::-webkit-slider-thumb]:appearance-none
              [&::-webkit-slider-thumb]:w-[12px]
              [&::-webkit-slider-thumb]:h-[22px]
              [&::-webkit-slider-thumb]:rounded-full
              [&::-webkit-slider-thumb]:bg-[#ff007f]
              [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(255,0,127,0.6)]
              [&::-webkit-slider-thumb]:transition-all
              [&::-webkit-slider-thumb]:hover:scale-110
              [&::-webkit-slider-thumb]:hover:bg-[#ff2d75]
              
              [&::-moz-range-track]:bg-transparent
              [&::-moz-range-thumb]:appearance-none
              [&::-moz-range-thumb]:w-[12px]
              [&::-moz-range-thumb]:h-[22px]
              [&::-moz-range-thumb]:rounded-full
              [&::-moz-range-thumb]:bg-[#ff007f]
              [&::-moz-range-thumb]:border-none
              [&::-moz-range-thumb]:shadow-[0_0_8px_rgba(255,0,127,0.6)]
              [&::-moz-range-thumb]:transition-all
              [&::-moz-range-thumb]:hover:scale-110
              [&::-moz-range-thumb]:hover:bg-[#ff2d75]"
          />
        </div>
      </div>
    );
  }, []);


  const submitMutation = trpc.generation.submit.useMutation();
  const uploadMutation = trpc.generation.upload.useMutation();
  const utils = trpc.useUtils();

  const polls = activeGens.filter((g) => g.status !== "COMPLETE" && g.status !== "FAILED");
  const currentPollId = polls.length > 0 ? polls[0].id : null;

  const { data: pollData } = trpc.generation.poll.useQuery(
    { id: currentPollId! },
    { enabled: !!currentPollId, refetchInterval: 3000, refetchIntervalInBackground: true }
  );

  useEffect(() => {
    if (pollData && currentPollId) {
      setActiveGens((prev) => prev.map((g) =>
        g.id === currentPollId
          ? { ...g, status: pollData.status, audioUrl: pollData.audioUrl || g.audioUrl,
              streamUrl: (pollData as Record<string, unknown>).streamUrl as string || g.streamUrl,
              imageUrl: (pollData as Record<string, unknown>).imageUrl as string || g.imageUrl,
              musicStyle: (pollData as Record<string, unknown>).musicStyle as string || g.musicStyle,
              analyzedLyrics: (pollData as Record<string, unknown>).analyzedLyrics as string || g.analyzedLyrics,
              lyrics: (pollData as Record<string, unknown>).lyrics as string || g.lyrics,
              style: (pollData as Record<string, unknown>).style as string || g.style,
            } : g
      ));
    }
  }, [pollData, currentPollId]);

  const { data: history } = trpc.generation.list.useQuery(undefined, { enabled: isAuthenticated });

  const allGens = [...activeGens];
  if (history) {
    for (const h of history) {
      if (!allGens.find((g) => g.id === h.id)) {
        allGens.push({ id: h.id, prompt: h.prompt, title: h.title, status: h.status, audioUrl: h.audioUrl,
          streamUrl: h.streamUrl, imageUrl: h.imageUrl, musicStyle: h.musicStyle, analyzedLyrics: h.analyzedLyrics,
          lyrics: h.lyrics, style: h.style, mode: h.mode, uploadedAudioUrl: h.uploadedAudioUrl, isPublished: h.isPublished });
      }
    }
  }

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("audio/")) { alert("Please upload an audio file"); return; }
    if (file.size > 20 * 1024 * 1024) { alert("File size must be less than 20MB"); return; }

    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(",")[1];
        const result = await uploadMutation.mutateAsync({ filename: file.name, mimeType: file.type, base64Data: base64 });
        setUploadedFile({ name: file.name, url: result.url });
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch { setIsUploading(false); }
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!isAuthenticated) return;
    if (mode === "simple" && !prompt.trim()) return;
    if (mode === "advanced" && !prompt.trim() && !lyrics.trim() && !style.trim()) return;
    if (mode === "cover" && !uploadedFile) return;

    setIsSubmitting(true);
    try {
      const submissionPrompt = prompt.trim() || (mode === "cover" ? "Cover generation" : "Advanced generation");
      const result = await submitMutation.mutateAsync({
        prompt: submissionPrompt,
        mode,
        title: title.trim() || undefined,
        style: style.trim() || undefined,
        lyrics: lyricsMode === "manual" ? (lyrics.trim() || undefined) : undefined,
        instrumental,
        negativeTags: negativeTags.trim() || undefined,
        vocalGender,
        modelVersion,
        uploadedAudioUrl: uploadedFile?.url,
        weirdness: mode === "cover" ? weirdness : undefined,
        styleInfluence: mode === "cover" ? styleInfluence : undefined,
        audioInfluence: mode === "cover" ? audioInfluence : undefined,
        customMode: mode === "cover" ? true : undefined,
      });
      const baseTitle = title.trim() || submissionPrompt.slice(0, 45);
      const newActiveGens = result.generationIds.map((id, index) => ({
        id,
        prompt: submissionPrompt,
        title: `${baseTitle} (v${index + 1})`,
        status: "PENDING",
        uploadedAudioUrl: uploadedFile?.url || null,
        isPublished: false,
      }));
      setActiveGens((prev) => [...newActiveGens, ...prev]);
      setPrompt(""); setTitle(""); setStyle(""); setLyrics(""); setUploadedFile(null);
      utils.invalidate();
    } catch (err) { console.error(err); } finally { setIsSubmitting(false); }
  }, [prompt, mode, title, style, lyrics, instrumental, negativeTags, vocalGender, modelVersion, uploadedFile, isAuthenticated, weirdness, styleInfluence, audioInfluence, lyricsMode]);

  const handleCardAction = useCallback((actionType: "cover" | "reuse_prompt", gen: any) => {
    if (actionType === "cover") {
      setMode("cover");
      setUploadedFile({
        name: gen.title || gen.prompt.slice(0, 30),
        url: gen.audioUrl || "",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (actionType === "reuse_prompt") {
      setMode("advanced");
      setStyle(gen.style || gen.musicStyle || "");
      setLyrics(gen.lyrics || gen.analyzedLyrics || "");
      setPrompt(gen.prompt || "");
      setTitle(gen.title ? gen.title.replace(/ \(v\d\)$/, "") : "");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#121212]">
      <div className="relative z-10 px-6 py-10 max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-white mb-2">Create Music</h1>
        </div>

        {/* Mode selector */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {(Object.keys(modeConfig) as Mode[]).map((m) => {
            const cfg = modeConfig[m];
            const Icon = cfg.icon;
            return (
              <button key={m} onClick={() => setMode(m)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                  mode === m ? "bg-white text-black" : "bg-[#1e1e1e] text-[#7a7a7a] hover:text-white hover:bg-[#252525]"
                }`}>
                <Icon size={16} /> {cfg.label}
              </button>
            );
          })}
        </div>

        <p className="text-center text-[#5a5a5a] text-xs mb-8">{modeConfig[mode].desc}</p>

        {/* Input area */}
        <div className="bg-[#1e1e1e] rounded-xl p-5 mb-6">
          {mode === "simple" && (
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the song you want to create... e.g. 'An upbeat pop song about summer love with catchy chorus'"
              className="suno-textarea h-36" />
          )}

          {mode === "advanced" && (
            <div className="space-y-3">
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Song title..." className="suno-input" />
              <input type="text" value={style} onChange={(e) => setStyle(e.target.value)} placeholder="Music style: e.g. 'pop, electronic, cinematic'" className="suno-input" />
              <textarea value={lyrics} onChange={(e) => setLyrics(e.target.value)}
                placeholder="Enter your lyrics here... (or leave empty for auto-generated lyrics)&#10;[Verse 1]&#10;Walking through the city lights&#10;&#10;[Chorus]&#10;We are the dreamers..."
                className="suno-textarea h-32" />
              <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Prompt / description of what you want..." className="suno-textarea h-20" />
            </div>
          )}

          {mode === "cover" && (
            <div className="space-y-4">
              <div className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${uploadedFile ? "border-emerald-500/30 bg-emerald-500/5" : "border-[#2a2a2a] hover:border-[#3a3a3a]"}`}>
                <input ref={fileInputRef} type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
                {uploadedFile ? (
                  <div className="flex items-center justify-center gap-3">
                    <Music size={24} className="text-emerald-400" />
                    <div className="text-left"><p className="text-white text-sm font-medium">{uploadedFile.name}</p><p className="text-[#5a5a5a] text-xs">Ready for analysis</p></div>
                    <button onClick={() => { setUploadedFile(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}
                      className="ml-3 p-1.5 rounded-lg hover:bg-[#2a2a2a] transition-colors"><X size={16} className="text-[#7a7a7a]" /></button>
                  </div>
                ) : isUploading ? (
                  <div className="flex flex-col items-center gap-2"><Loader2 size={24} className="text-[#7a7a7a] animate-spin" /><p className="text-[#5a5a5a] text-sm">Uploading audio...</p></div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-2 w-full">
                      <Upload size={28} className="text-[#3a3a3a] hover:text-white transition-colors" />
                      <p className="text-white text-sm font-medium">Upload an audio file</p>
                      <p className="text-[#5a5a5a] text-xs">MP3, WAV, or M4A up to 20MB</p>
                    </button>
                    <div className="text-[#3a3a3a] text-xs font-semibold select-none">— OR —</div>
                    <button
                      type="button"
                      onClick={() => setIsSelectSongModalOpen(true)}
                      className="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white/95 text-xs font-bold border border-white/5 transition-all shadow-md active:scale-95"
                    >
                      Choose from your library
                    </button>
                  </div>
                )}
              </div>
              
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Song title..." className="suno-input" />
              
              {/* Styles collapsible card */}
              <div className="bg-[#181818]/60 border border-white/5 rounded-2xl p-4.5 transition-all duration-300">
                <button
                  type="button"
                  onClick={() => setExpandStyles(!expandStyles)}
                  className="flex items-center justify-between w-full text-left font-bold text-white text-sm"
                >
                  <span className="flex items-center gap-2 text-[15px] font-bold text-white tracking-wide">
                    {expandStyles ? <ChevronUp className="text-[#7a7a7a]" size={18} /> : <ChevronDown className="text-[#7a7a7a]" size={18} />}
                    Styles
                  </span>
                </button>
                
                {expandStyles && (
                  <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
                    <textarea
                      value={style}
                      onChange={(e) => setStyle(e.target.value)}
                      placeholder="deathstep, emotiva, heavy groove, militant, intense beats"
                      className="suno-textarea h-20"
                    />
                    
                    {/* Dynamic Horizontal Style Presets Row */}
                    <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pt-1.5 scroll-smooth">
                      <button
                        type="button"
                        onClick={handleClearStyle}
                        className="flex-shrink-0 p-2 rounded-lg bg-[#252525]/60 hover:bg-[#303030] text-[#7a7a7a] hover:text-white border border-white/5 transition-colors h-8 w-8 flex items-center justify-center"
                        title="Clear styles"
                      >
                        <Library size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={handleShuffleStyles}
                        className="flex-shrink-0 p-2 rounded-lg bg-[#252525]/60 hover:bg-[#303030] text-[#7a7a7a] hover:text-white border border-white/5 transition-colors mr-1 h-8 w-8 flex items-center justify-center"
                        title="Shuffle styles"
                      >
                        <RotateCw size={14} />
                      </button>
                      {visibleStyles.map((tag) => {
                        const isSelected = style.trim().split(", ").includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => {
                              const current = style.trim();
                              const tags = current ? current.split(", ").filter(Boolean) : [];
                              if (tags.includes(tag)) {
                                setStyle(tags.filter((t) => t !== tag).join(", "));
                              } else {
                                setStyle(current ? `${current}, ${tag}` : tag);
                              }
                            }}
                            className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all h-8 ${
                              isSelected
                                ? "bg-white text-black border-white"
                                : "bg-[#252525]/40 text-[#7a7a7a] border-white/5 hover:text-white hover:bg-[#303030]"
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Lyrics collapsible card */}
              <div className="bg-[#181818]/60 border border-white/5 rounded-2xl p-4.5 transition-all duration-300">
                <button
                  type="button"
                  onClick={() => setExpandLyrics(!expandLyrics)}
                  className="flex items-center justify-between w-full text-left font-bold text-white text-sm"
                >
                  <span className="flex items-center gap-2 text-[15px] font-bold text-white tracking-wide">
                    {expandLyrics ? <ChevronUp className="text-[#7a7a7a]" size={18} /> : <ChevronDown className="text-[#7a7a7a]" size={18} />}
                    Lyrics
                  </span>
                </button>

                {expandLyrics && (
                  <div className="mt-4 animate-in fade-in slide-in-from-top-1 duration-200">
                    <div className="relative">
                      <textarea
                        value={lyrics}
                        onChange={(e) => setLyrics(e.target.value)}
                        disabled={lyricsMode === "auto"}
                        placeholder={lyricsMode === "auto" ? "Lyrics will be automatically generated by the model..." : "Write some lyrics or leave blank for instrumental"}
                        className="suno-textarea h-32 pr-12 disabled:opacity-40 disabled:cursor-not-allowed"
                      />
                      {lyricsMode !== "auto" && (
                        <button
                          type="button"
                          onClick={() => setIsLyricsModalOpen(true)}
                          className="absolute bottom-3.5 right-3.5 p-2 rounded-full bg-[#252525] hover:bg-[#303030] text-[#7a7a7a] hover:text-white border border-white/5 transition-colors shadow-lg"
                          title="Expand lyrics editor"
                        >
                          <Maximize2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* More Options collapsible card */}
              <div className="bg-[#181818]/60 border border-white/5 rounded-2xl p-4.5 transition-all duration-300">
                <button
                  type="button"
                  onClick={() => setExpandMoreOptions(!expandMoreOptions)}
                  className="flex items-center justify-between w-full text-left font-bold text-white text-sm"
                >
                  <span className="flex items-center gap-2 text-[15px] font-bold text-white tracking-wide">
                    {expandMoreOptions ? <ChevronUp className="text-[#7a7a7a]" size={18} /> : <ChevronDown className="text-[#7a7a7a]" size={18} />}
                    More Options
                  </span>
                </button>

                {expandMoreOptions && (
                  <div className="mt-5 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
                    {/* Exclude Styles */}
                    <div className="space-y-1.5">
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7a7a7a]">
                          <Scissors size={15} />
                        </span>
                        <input
                          type="text"
                          value={negativeTags}
                          onChange={(e) => setNegativeTags(e.target.value)}
                          placeholder="Exclude styles"
                          className="suno-input pl-11 h-12 text-sm"
                        />
                      </div>
                    </div>

                    {/* Vocal Gender */}
                    <div className="flex items-center justify-between py-3 border-b border-white/5">
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-white/95">
                        <span>Vocal Gender</span>
                        <div className="group relative flex items-center">
                          <Info size={14} className="text-[#7a7a7a] cursor-pointer hover:text-white transition-colors" />
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-[#1e1e1e] text-white text-[11px] rounded-lg shadow-xl border border-white/10 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 z-50 text-center leading-normal">
                            Select preferred vocal gender or choose Auto to let the model decide.
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1 bg-[#121212] p-1 rounded-full border border-white/5">
                        {[
                          { val: undefined, label: "Auto" },
                          { val: "m", label: "Male" },
                          { val: "f", label: "Female" },
                        ].map((opt) => (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => setVocalGender(opt.val as "m" | "f" | undefined)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                              vocalGender === opt.val
                                ? "bg-[#252525] text-white shadow-sm font-extrabold"
                                : "text-[#7a7a7a] hover:text-white"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Lyrics Mode */}
                    <div className="flex items-center justify-between py-3 border-b border-white/5">
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-white/95">
                        <span>Lyrics Mode</span>
                        <div className="group relative flex items-center">
                          <Info size={14} className="text-[#7a7a7a] cursor-pointer hover:text-white transition-colors" />
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-[#1e1e1e] text-white text-[11px] rounded-lg shadow-xl border border-white/10 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 z-50 text-center leading-normal">
                            Manual allows you to enter custom lyrics. Auto generates lyrics automatically based on your prompt.
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1 bg-[#121212] p-1 rounded-full border border-white/5">
                        {[
                          { val: "manual", label: "Manual" },
                          { val: "auto", label: "Auto" },
                        ].map((opt) => (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => setLyricsMode(opt.val as "manual" | "auto")}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                              lyricsMode === opt.val
                                ? "bg-[#252525] text-white shadow-sm font-extrabold"
                                : "text-[#7a7a7a] hover:text-white"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Weirdness Slider */}
                    {renderCustomSlider("Weirdness", weirdness, setWeirdness, "Controls how experimental or unconventional the generation is (0-100%).")}

                    {/* Style Influence Slider */}
                    {renderCustomSlider("Style Influence", styleInfluence, setStyleInfluence, "How strongly the generated track adheres to the specified style tags (0-100%).")}

                    {/* Audio Influence Slider */}
                    {renderCustomSlider("Audio Influence", audioInfluence, setAudioInfluence, "How closely the generated track follows the reference audio structure and melody (0-100%).")}
                  </div>
                )}
              </div>

              <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)}
                placeholder="Optional: Add instructions for the cover (e.g., 'Make it slower, add piano')" className="suno-textarea h-20" />
            </div>
          )}

          {/* Controls */}
          <div className="flex items-center justify-between mt-5 pt-5 border-t border-[#2a2a2a]">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#1a1a1a] border border-[#2a2a2a] cursor-pointer hover:bg-[#252525] transition-colors">
                <input type="checkbox" checked={instrumental} onChange={(e) => setInstrumental(e.target.checked)} className="w-4 h-4 rounded accent-white" />
                <span className="text-[#7a7a7a] text-xs font-medium">Instrumental</span>
              </label>
              <select value={modelVersion} onChange={(e) => setModelVersion(e.target.value)} className="suno-input text-xs py-2 pr-8">
                <option value="V5_5">Suno v5.5</option>
                <option value="V5">Suno v5</option>
                <option value="V4_5PLUS">v4.5+</option>
                <option value="V4_5ALL">v4.5-all</option>
              </select>
              {mode === "advanced" && (
                <select value={vocalGender || ""} onChange={(e) => setVocalGender(e.target.value as "m" | "f" || undefined)} className="suno-input text-xs py-2 pr-8">
                  <option value="">Auto Voice</option>
                  <option value="m">Male</option>
                  <option value="f">Female</option>
                </select>
              )}
            </div>
            <div className="flex items-center gap-3">
              {isAuthenticated && (
                <span className="text-xs text-[#7a7a7a] font-medium">
                  Costs 10 credits
                </span>
              )}
              <button onClick={handleSubmit}
                disabled={
                  isSubmitting ||
                  !isAuthenticated ||
                  !hasEnoughCredits ||
                  (mode === "simple" && !prompt.trim()) ||
                  (mode === "advanced" && !prompt.trim() && !lyrics.trim() && !style.trim()) ||
                  (mode === "cover" && !uploadedFile)
                }
                className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 hover:from-purple-500 hover:via-pink-400 hover:to-orange-400 text-white font-semibold text-sm py-2.5 px-6 rounded-lg flex items-center justify-center gap-2 transition-all duration-300 shadow-lg shadow-purple-500/10 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:transform-none">
                {isSubmitting ? <Wand2 size={16} className="animate-spin" /> : <Music size={16} />}
                {isSubmitting ? "Generating..." : "Generate"}
              </button>
            </div>
          </div>
          {mode === "advanced" && (
            <div className="mt-4 pt-4 border-t border-[#2a2a2a]">
              <input type="text" value={negativeTags} onChange={(e) => setNegativeTags(e.target.value)}
                placeholder="Negative tags: styles to avoid (e.g. 'heavy metal, country')" className="suno-input text-sm" />
            </div>
          )}
        </div>

        {!isAuthenticated && (
          <div className="bg-[#1e1e1e] rounded-xl p-4 mb-8 flex items-center gap-3 text-amber-400/80 border border-amber-400/10">
            <AlertCircle size={18} />
            <p className="text-sm">Please <a href="/login" className="underline hover:text-white transition-colors">log in</a> to create music</p>
          </div>
        )}

        {isAuthenticated && !hasEnoughCredits && (
          <div className="bg-[#1e1e1e] rounded-xl p-4 mb-8 flex items-center gap-3 text-red-400/80 border border-red-500/10">
            <AlertCircle size={18} />
            <p className="text-sm">You have insufficient credits. You need at least 10 credits to generate music (Current: {user?.credits ?? 0}).</p>
          </div>
        )}

        {mode !== "cover" && (
          <div className="mb-10">
            <p className="text-[#5a5a5a] text-xs font-medium uppercase tracking-wider mb-3">Try these prompts</p>
            <div className="flex flex-wrap gap-2">
              {suggestedPrompts.map((p) => (
                <button key={p} onClick={() => setPrompt(p)}
                  className="px-3.5 py-2 rounded-lg bg-[#1e1e1e] border border-[#2a2a2a] text-[#7a7a7a] hover:text-white hover:border-[#3a3a3a] hover:bg-[#252525] transition-all text-[13px]">
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {allGens.length > 0 && (
          <div>
            <h2 className="section-title mb-5 flex items-center gap-2"><Wand2 size={18} className="text-[#7a7a7a]" /> Your Generations</h2>
            <div className="flex flex-col gap-3">
              {allGens.map((gen) => (
                <GenerationCard
                  key={gen.id}
                  id={gen.id}
                  prompt={gen.prompt}
                  title={gen.title}
                  status={gen.status}
                  audioUrl={gen.audioUrl}
                  streamUrl={gen.streamUrl}
                  imageUrl={gen.imageUrl}
                  musicStyle={gen.musicStyle}
                  analyzedLyrics={gen.analyzedLyrics}
                  lyrics={gen.lyrics}
                  style={gen.style}
                  onAction={(actionType) => handleCardAction(actionType, gen)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Fullscreen Lyrics Editor Modal */}
        {isLyricsModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#1e1e1e] border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-[#181818]">
                <h3 className="text-base font-bold text-white">Edit Lyrics</h3>
                <button
                  type="button"
                  onClick={() => setIsLyricsModalOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/5 text-[#7a7a7a] hover:text-white transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="p-6 flex-1 flex flex-col bg-[#121212]">
                <textarea
                  value={lyrics}
                  onChange={(e) => setLyrics(e.target.value)}
                  disabled={lyricsMode === "auto"}
                  placeholder={lyricsMode === "auto" ? "Lyrics will be automatically generated by the model..." : "Write some lyrics or leave blank for instrumental"}
                  className="flex-1 w-full bg-[#1e1e1e] border border-white/5 rounded-xl p-4 text-white text-base outline-none resize-none focus:border-[#4a4a4a] transition-all min-h-[40vh] font-mono leading-relaxed"
                />
              </div>
              <div className="flex justify-end gap-3 px-6 py-4 border-t border-white/5 bg-[#181818]">
                <button
                  type="button"
                  onClick={() => setIsLyricsModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-sm font-semibold bg-white text-black hover:bg-white/90 transition-all"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
