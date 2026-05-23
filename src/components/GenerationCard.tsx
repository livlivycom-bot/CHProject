import { useRef, useEffect, useState } from "react";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import {
  Play,
  Pause,
  Loader2,
  Music,
  Mic,
  X,
  FileText,
  Download,
  Trash2,
  Wand2,
  ThumbsUp,
  ThumbsDown,
  Share2,
  MoreHorizontal,
} from "lucide-react";
import { trpc } from "@/providers/trpc";

interface GenerationCardProps {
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
  onAction?: (actionType: "cover" | "reuse_prompt") => void;
}

export default function GenerationCard({
  id,
  prompt,
  title,
  status,
  audioUrl,
  imageUrl,
  musicStyle,
  analyzedLyrics,
  lyrics,
  style,
  onAction,
}: GenerationCardProps) {
  const { playTrack, currentTrack, isPlaying, togglePlay } = useAudioPlayer();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const utils = trpc.useUtils();

  const [showMenu, setShowMenu] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [duration, setDuration] = useState("2:30");

  useEffect(() => {
    if (audioUrl && status === "COMPLETE") {
      const audio = new Audio(audioUrl);
      const onLoadedMetadata = () => {
        const minutes = Math.floor(audio.duration / 60);
        const seconds = Math.floor(audio.duration % 60);
        setDuration(`${minutes}:${seconds < 10 ? "0" : ""}${seconds}`);
      };
      audio.addEventListener("loadedmetadata", onLoadedMetadata);
      return () => {
        audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      };
    }
  }, [audioUrl, status]);

  const isCurrentTrack = currentTrack?.id === id;
  const isCurrentlyPlaying = isCurrentTrack && isPlaying;

  // Helix animation for active generations
  useEffect(() => {
    if (status === "COMPLETE" || status === "FAILED") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    let time = 0;
    const colors = ["#6366f1", "#a855f7", "#ec4899", "#8b5cf6"];

    const animate = () => {
      ctx.clearRect(0, 0, w, h);
      time += 0.02;
      const totalLines = 24;
      const helixH = h * 0.8;
      const radius = 30;

      for (let i = 0; i < totalLines; i++) {
        const y = (i / (totalLines - 1)) * helixH + (h - helixH) / 2;
        const angle = i * 0.8 + time;
        const x1 = w / 2 + Math.cos(angle) * radius;
        const x2 = w / 2 + Math.cos(angle + Math.PI) * radius;
        const y2 = ((totalLines - 1 - i) / (totalLines - 1)) * helixH + (h - helixH) / 2;

        const color = colors[i % colors.length];
        const alpha = 0.4 + Math.sin(time + i * 0.3) * 0.3;

        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x1, y, 2, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x2, y2, 2, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      animRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [status]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const deleteMutation = trpc.generation.delete.useMutation({
    onSuccess: async () => {
      await utils.invalidate();
    },
    onError: (err) => {
      alert("Failed to delete song: " + err.message);
    },
  });

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this song?")) {
      deleteMutation.mutate({ id });
      setShowMenu(false);
    }
  };

  const handleDownload = async (format: "mp3" | "wav") => {
    if (!audioUrl) return;
    const name = title || prompt.slice(0, 30);
    const filename = `${name.replace(/[^a-zA-Z0-9]/g, "_")}.${format}`;
    try {
      const response = await fetch(audioUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(audioUrl, "_blank");
    }
  };

  const handlePlay = () => {
    if (!audioUrl) return;
    if (isCurrentTrack) {
      togglePlay();
    } else {
      playTrack({
        id,
        title: title || prompt.slice(0, 30),
        artist: "AI Generated",
        coverColor: "#6366f1",
        audioUrl,
      });
    }
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    if (!isLiked) setIsDisliked(false);
  };

  const handleDislike = () => {
    setIsDisliked(!isDisliked);
    if (!isDisliked) setIsLiked(false);
  };

  const handlePublish = () => {
    setIsPublished(!isPublished);
  };

  const handleShare = () => {
    if (audioUrl) {
      navigator.clipboard.writeText(audioUrl);
      alert("Song audio link copied to clipboard!");
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case "PENDING": return "Queued";
      case "FIRST_STAGE": return "Composing";
      case "SECOND_STAGE": return "Rendering";
      case "COMPLETE": return "Ready";
      case "FAILED": return "Failed";
      default: return status;
    }
  };

  const getStatusClass = () => {
    switch (status) {
      case "PENDING": return "status-pending";
      case "FIRST_STAGE": return "status-first-stage";
      case "SECOND_STAGE": return "status-second-stage";
      case "COMPLETE": return "status-complete";
      case "FAILED": return "status-failed";
      default: return "";
    }
  };

  return (
    <div className="bg-[#181818]/60 hover:bg-[#202020]/80 border border-white/5 rounded-xl p-3.5 flex gap-4 relative group transition-all duration-200">
      {/* Cover Image/Visualizer Container */}
      <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-neutral-900 border border-white/5 select-none">
        {status !== "COMPLETE" && status !== "FAILED" ? (
          <div className="w-full h-full flex items-center justify-center relative bg-indigo-950/20">
            <canvas ref={canvasRef} width={100} height={100} className="w-full h-full opacity-60" />
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <Loader2 size={18} className="animate-spin text-indigo-400" />
            </div>
          </div>
        ) : status === "FAILED" ? (
          <div className="w-full h-full flex items-center justify-center bg-red-950/20 text-red-500">
            <Music size={24} className="opacity-40" />
          </div>
        ) : (
          <div className="w-full h-full relative group/cover cursor-pointer" onClick={handlePlay}>
            {imageUrl ? (
              <img
                src={imageUrl}
                alt=""
                className="w-full h-full object-cover transition-transform duration-300 group-hover/cover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-indigo-600/30 to-purple-600/30 flex items-center justify-center">
                <Music size={24} className="text-white/40" />
              </div>
            )}
            
            {/* Play/Pause Overlay */}
            <div className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-0 group-hover/cover:opacity-100 transition-opacity duration-200">
              {isCurrentlyPlaying ? (
                <Pause size={20} className="text-white" />
              ) : (
                <Play size={20} className="text-white ml-0.5" />
              )}
            </div>

            {/* Duration Badge */}
            <span className="absolute bottom-1 right-1 bg-black/75 text-white/90 text-[10px] px-1 rounded font-medium select-none tracking-wider scale-90">
              {duration}
            </span>
          </div>
        )}
      </div>

      {/* Main Info */}
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        {/* Title and Version */}
        <div>
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <h3 className="text-white font-semibold text-sm truncate max-w-[280px] leading-tight select-none">
              {title || prompt.slice(0, 30)}
            </h3>
            <span className="text-[10px] font-bold text-white/40 bg-white/5 border border-white/5 px-1.5 py-0.25 rounded">
              v5
            </span>
            {status !== "COMPLETE" && (
              <span className={`status-badge text-[10px] px-2 py-0.5 rounded-md ${getStatusClass()}`}>
                {getStatusLabel()}
              </span>
            )}
          </div>

          {/* Style / Description */}
          <p className="text-white/40 text-xs line-clamp-2 leading-relaxed select-none">
            {style || prompt}
          </p>
        </div>

        {/* Action Buttons (Like, Dislike, Share, Publish) */}
        {status === "COMPLETE" && (
          <div className="flex items-center gap-1 mt-2">
            {/* Like */}
            <button
              onClick={handleLike}
              className={`p-1.5 rounded-lg transition-colors ${
                isLiked ? "bg-indigo-500/20 text-indigo-400" : "hover:bg-white/5 text-white/40 hover:text-white"
              }`}
            >
              <ThumbsUp size={14} className={isLiked ? "fill-indigo-400/20" : ""} />
            </button>

            {/* Dislike */}
            <button
              onClick={handleDislike}
              className={`p-1.5 rounded-lg transition-colors ${
                isDisliked ? "bg-red-500/20 text-red-400" : "hover:bg-white/5 text-white/40 hover:text-white"
              }`}
            >
              <ThumbsDown size={14} className={isDisliked ? "fill-red-400/20" : ""} />
            </button>

            {/* Share */}
            <button
              onClick={handleShare}
              className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors"
            >
              <Share2 size={14} />
            </button>

            {/* Publish */}
            <button
              onClick={handlePublish}
              className={`text-[11px] font-medium px-3 py-1 rounded-full transition-colors ml-1.5 ${
                isPublished 
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/20" 
                  : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/5"
              }`}
            >
              {isPublished ? "Published" : "Publish"}
            </button>
          </div>
        )}
      </div>

      {/* Far Right Three Dots Action Button */}
      {status === "COMPLETE" && (
        <div className="self-center pr-1 relative" ref={menuRef}>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors"
          >
            <MoreHorizontal size={18} />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-8 w-44 bg-[#161616] border border-[#262626] rounded-xl shadow-2xl py-1 z-30 overflow-hidden">
              <button
                onClick={() => {
                  onAction?.("cover");
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5 text-left transition-colors"
              >
                <Mic size={14} />
                <span>Cover</span>
              </button>
              <button
                onClick={() => {
                  onAction?.("reuse_prompt");
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5 text-left transition-colors"
              >
                <Wand2 size={14} />
                <span>Reuse Prompt</span>
              </button>
              <button
                onClick={() => {
                  setShowDetailsModal(true);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5 text-left transition-colors"
              >
                <FileText size={14} />
                <span>Details</span>
              </button>
              <div className="h-px bg-[#262626] my-1" />
              <button
                onClick={() => {
                  handleDownload("mp3");
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5 text-left transition-colors"
              >
                <Download size={14} />
                <span>Download MP3</span>
              </button>
              <button
                onClick={() => {
                  handleDownload("wav");
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5 text-left transition-colors"
              >
                <Download size={14} />
                <span>Download WAV</span>
              </button>
              <div className="h-px bg-[#262626] my-1" />
              <button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 text-left transition-colors disabled:opacity-50"
              >
                <Trash2 size={14} />
                <span>{deleteMutation.isPending ? "Deleting..." : "Delete"}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#161616] border border-[#262626] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#222]">
              <h3 className="text-sm font-semibold text-white truncate max-w-[85%]">
                {title || "Song Details"}
              </h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-1 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              <div>
                <p className="text-white/30 text-[10px] font-bold uppercase tracking-wider mb-1">Prompt</p>
                <p className="text-white/80 text-xs leading-relaxed">{prompt}</p>
              </div>

              {(style || musicStyle) && (
                <div>
                  <p className="text-white/30 text-[10px] font-bold uppercase tracking-wider mb-1">Style</p>
                  <p className="text-indigo-300 text-xs font-semibold">{style || musicStyle}</p>
                </div>
              )}

              {(lyrics || analyzedLyrics) && (
                <div>
                  <p className="text-white/30 text-[10px] font-bold uppercase tracking-wider mb-1.5">Lyrics</p>
                  <div className="bg-white/5 border border-white/5 rounded-xl p-4 text-white/90 text-xs font-mono whitespace-pre-line leading-relaxed overflow-y-auto max-h-64">
                    {lyrics || analyzedLyrics}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
