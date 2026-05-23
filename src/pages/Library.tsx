import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { Music, Play, Pause, Loader2 } from "lucide-react";

export default function Library() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { playTrack, currentTrack, isPlaying, togglePlay } = useAudioPlayer();

  const { data: generations, isLoading } = trpc.generation.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const handlePlay = (gen: { id: number; prompt: string; title: string | null; audioUrl: string | null }) => {
    if (!gen.audioUrl) return;
    if (currentTrack?.id === gen.id) togglePlay();
    else playTrack({ id: gen.id, title: gen.title || gen.prompt.slice(0, 30), artist: "AI Generated", coverColor: "#6366f1", audioUrl: gen.audioUrl });
  };

  const getStatusClass = (s: string) => {
    switch (s) {
      case "COMPLETE": return "bg-emerald-500/10 text-emerald-400";
      case "FAILED": return "bg-red-500/10 text-red-400";
      case "PENDING": return "bg-amber-500/10 text-amber-400";
      default: return "bg-blue-500/10 text-blue-400";
    }
  };

  const fmtDate = (d: Date | null) => d ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "";

  if (authLoading) return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center"><Loader2 size={24} className="text-[#7a7a7a] animate-spin" /></div>
  );

  if (!isAuthenticated) return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center px-4">
      <div className="bg-[#1e1e1e] rounded-xl p-10 text-center max-w-sm">
        <Music size={48} className="text-[#3a3a3a] mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Your Library</h2>
        <p className="text-[#7a7a7a] text-sm mb-6">Log in to see your generated songs and creations.</p>
        <a href="/login" className="btn-primary text-sm py-2.5 px-6 inline-flex">Log In</a>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#121212] px-6 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-1">Library</h1>
        <p className="text-[#7a7a7a] text-sm mb-8">Your generated songs and creations</p>

        {isLoading ? (
          <div className="flex items-center justify-center h-64"><Loader2 size={24} className="text-[#7a7a7a] animate-spin" /></div>
        ) : generations && generations.length > 0 ? (
          <div className="space-y-2">
            {generations.map((gen) => (
              <div key={gen.id} className="flex items-center gap-4 bg-[#1e1e1e] rounded-xl p-3 hover:bg-[#252525] transition-colors group">
                <div className={`w-12 h-12 rounded-lg flex-shrink-0 flex items-center justify-center ${gen.status === "COMPLETE" ? "bg-gradient-to-br from-indigo-500 to-purple-500" : "bg-[#2a2a2a]"}`}>
                  {gen.status === "COMPLETE" ? (
                    <button onClick={() => handlePlay(gen)} className="w-8 h-8 rounded-full bg-[#121212] flex items-center justify-center">
                      {currentTrack?.id === gen.id && isPlaying ? <Pause size={14} className="text-white" /> : <Play size={14} className="text-white ml-0.5" />}
                    </button>
                  ) : <Loader2 size={16} className="text-[#5a5a5a] animate-spin" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white text-sm font-medium truncate">{gen.title || gen.prompt.slice(0, 40)}</h3>
                  <p className="text-[#5a5a5a] text-xs truncate">{gen.prompt}</p>
                </div>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${getStatusClass(gen.status)}`}>{gen.status}</span>
                <span className="text-[#5a5a5a] text-xs hidden sm:block">{fmtDate(gen.createdAt)}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#1e1e1e] rounded-xl p-12 text-center">
            <Music size={48} className="text-[#2a2a2a] mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No songs yet</h3>
            <p className="text-[#7a7a7a] text-sm mb-6">Start creating music and your library will appear here.</p>
            <a href="/create" className="btn-primary text-sm py-2.5 px-6 inline-flex">Create Music</a>
          </div>
        )}
      </div>
    </div>
  );
}
