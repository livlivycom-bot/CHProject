import { useNavigate } from "react-router";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { Play, Pause, Eye, Heart } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useCallback, useState } from "react";

interface TrackCardProps {
  id: number;
  title: string;
  artist: string;
  coverColor: string;
  coverImage?: string | null;
  playCount: number | null;
  likeCount: number | null;
  commentCount: number | null;
  modelVersion: string | null;
  audioUrl?: string | null;
  size?: "sm" | "md" | "lg";
}

export default function TrackCard({
  id,
  title,
  artist,
  coverColor,
  coverImage,
  playCount,
  likeCount,
  commentCount: _commentCount,
  modelVersion,
  audioUrl,
  size = "md",
}: TrackCardProps) {
  const navigate = useNavigate();
  const { playTrack, currentTrack, isPlaying, togglePlay } = useAudioPlayer();
  const [localLikes, setLocalLikes] = useState(likeCount ?? 0);
  const likeMutation = trpc.track.like.useMutation();
  const playMutation = trpc.track.play.useMutation();

  const isCurrentTrack = currentTrack?.id === id;
  const isCurrentlyPlaying = isCurrentTrack && isPlaying;

  const formatCount = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  const handlePlay = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isCurrentTrack) {
        togglePlay();
      } else if (audioUrl) {
        playMutation.mutate({ id });
        playTrack({ id, title, artist, coverColor, audioUrl });
      }
    },
    [isCurrentTrack, audioUrl, id, title, artist, coverColor]
  );

  const handleLike = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setLocalLikes((p) => p + 1);
      likeMutation.mutate({ id });
    },
    [id]
  );

  const versionClass = modelVersion === "v5.5" ? "version-v55" : modelVersion === "v5" ? "version-v5" : "version-v45";

  const sizeClasses = {
    sm: "w-[160px]",
    md: "w-[200px]",
    lg: "w-[240px]",
  };

  return (
    <div
      onClick={() => navigate(`/song/${id}`)}
      className={`${sizeClasses[size]} flex-shrink-0 cursor-pointer group`}
    >
      {/* Cover */}
      <div className="track-cover-hover aspect-square mb-2.5">
        {coverImage ? (
          <img
            src={coverImage}
            alt={title}
            className="w-full h-full object-cover rounded-lg"
          />
        ) : (
          <div
            className="w-full h-full rounded-lg flex items-center justify-center"
            style={{ backgroundColor: coverColor }}
          >
            <MusicIcon size={32} className="text-white/30" />
          </div>
        )}

        {/* Stats overlay on hover */}
        <div className="absolute bottom-0 left-0 right-0 p-2.5 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <span className="flex items-center gap-1 text-white text-[11px] font-medium">
            <Eye size={12} /> {formatCount(playCount ?? 0)}
          </span>
          <button
            onClick={handleLike}
            className="flex items-center gap-1 text-white text-[11px] font-medium hover:text-red-400"
          >
            <Heart size={12} /> {formatCount(localLikes)}
          </button>
        </div>

        {/* Play button overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <button
            onClick={handlePlay}
            className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center hover:scale-105 transition-transform shadow-lg"
          >
            {isCurrentlyPlaying ? (
              <Pause size={20} className="text-black" />
            ) : (
              <Play size={20} className="text-black ml-0.5" />
            )}
          </button>
        </div>
      </div>

      {/* Info */}
      <h3 className="text-white text-[13px] font-semibold truncate leading-tight mb-0.5 group-hover:underline">
        {title}
      </h3>
      <div className="flex items-center gap-1.5">
        <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: coverColor }} />
        <p className="text-[#7a7a7a] text-[12px] truncate">{artist}</p>
        <span className={`version-badge ${versionClass} flex-shrink-0`}>{modelVersion}</span>
      </div>
    </div>
  );
}

function MusicIcon({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className}>
      <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
    </svg>
  );
}
