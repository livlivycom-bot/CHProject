import { useState } from "react";
import { useParams } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import {
  Heart,
  MessageCircle,
  Eye,
  Share2,
  MoreHorizontal,
  Send,
  Clock,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const reactions = ["🔥", "😍", "😱", "🙌", "👍", "😎", "🥵"];

export default function SongDetail() {
  const { id } = useParams<{ id: string }>();
  const trackId = parseInt(id || "0");
  const { isAuthenticated } = useAuth();
  const [commentText, setCommentText] = useState("");
  const [showStyles, setShowStyles] = useState(false);

  const { data: track, isLoading } = trpc.track.getById.useQuery({ id: trackId });
  const { data: comments } = trpc.track.getComments.useQuery({ trackId });
  const likeMutation = trpc.track.like.useMutation();
  const commentMutation = trpc.track.createComment.useMutation();
  const utils = trpc.useUtils();

  const handleLike = () => likeMutation.mutate({ id: trackId });

  const handleSubmitComment = async () => {
    if (!commentText.trim() || !isAuthenticated) return;
    await commentMutation.mutateAsync({ trackId, content: commentText.trim() });
    setCommentText("");
    utils.track.getComments.invalidate({ trackId });
  };

  const formatCount = (n: number) =>
    n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : n.toString();

  const formatDate = (d: Date | null) =>
    d ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "";

  const versionClass =
    track?.modelVersion === "v5.5" ? "version-v55" :
    track?.modelVersion === "v5" ? "version-v5" : "version-v45";

  if (isLoading) return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center">
      <div className="text-[#5a5a5a] animate-pulse text-sm">Loading...</div>
    </div>
  );

  if (!track) return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center">
      <div className="text-red-400">Track not found</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#121212] px-6 py-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left column */}
        <div>
          {/* Cover */}
          <div className="w-full max-w-sm aspect-square rounded-2xl overflow-hidden mb-6">
            {track.coverImage ? (
              <img src={track.coverImage} alt={track.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full" style={{ backgroundColor: track.coverColor || "#333" }} />
            )}
          </div>

          {/* Title + Artist */}
          <h1 className="text-3xl font-bold text-white mb-2">{track.title}</h1>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 rounded-full" style={{ backgroundColor: track.coverColor || "#333" }} />
            <span className="text-[#b3b3b3] text-sm">{track.artist}</span>
            <button className="ml-2 px-3 py-1 rounded-full bg-[#1e1e1e] text-[#b3b3b3] text-xs font-medium hover:bg-[#2a2a2a] transition-colors">
              Follow
            </button>
          </div>

          {/* Style tags */}
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="px-3 py-1 rounded-full bg-[#1e1e1e] text-[#b3b3b3] text-xs hover:bg-[#2a2a2a] cursor-pointer transition-colors">
              Pop
            </span>
            <span className="px-3 py-1 rounded-full bg-[#1e1e1e] text-[#b3b3b3] text-xs hover:bg-[#2a2a2a] cursor-pointer transition-colors">
              Electronic
            </span>
            <button
              onClick={() => setShowStyles(!showStyles)}
              className="flex items-center gap-0.5 text-[#7a7a7a] text-xs hover:text-white transition-colors"
            >
              {showStyles ? "Hide styles" : "+ Show full styles"}
              {showStyles ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          </div>
          {showStyles && track.musicStyle && (
            <p className="text-[#7a7a7a] text-xs mb-3 pl-1">{track.musicStyle}</p>
          )}

          {/* Meta */}
          <div className="flex items-center gap-3 text-[#7a7a7a] text-xs mb-5">
            <span>{formatDate(track.createdAt)}</span>
            <span className={`version-badge ${versionClass}`}>{track.modelVersion}</span>
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-1 mb-5">
            <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1e1e1e] text-[#b3b3b3] hover:bg-[#2a2a2a] text-sm font-medium transition-colors">
              <Eye size={15} /> {formatCount(track.playCount || 0)}
            </button>
            <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1e1e1e] text-[#b3b3b3] hover:bg-[#2a2a2a] text-sm font-medium transition-colors">
              <MessageCircle size={15} /> {formatCount(track.commentCount || 0)}
            </button>
            <button
              onClick={handleLike}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1e1e1e] text-[#b3b3b3] hover:bg-[#2a2a2a] text-sm font-medium transition-colors"
            >
              <Heart size={15} /> {formatCount(track.likeCount || 0)}
            </button>
            <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1e1e1e] text-[#b3b3b3] hover:bg-[#2a2a2a] text-sm font-medium transition-colors">
              <Share2 size={15} />
            </button>
            <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1e1e1e] text-[#b3b3b3] hover:bg-[#2a2a2a] text-sm font-medium transition-colors">
              <MoreHorizontal size={15} />
            </button>
          </div>

          {/* Reactions */}
          <div className="flex items-center gap-2 mb-6">
            {reactions.map((emoji) => (
              <button
                key={emoji}
                className="px-3 py-1.5 rounded-full bg-[#1e1e1e] text-sm hover:bg-[#2a2a2a] transition-colors"
              >
                {emoji}
              </button>
            ))}
          </div>

          {/* Lyrics */}
          {track.lyrics && (
            <div className="bg-[#1e1e1e] rounded-xl p-5">
              <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
                <Clock size={16} className="text-[#7a7a7a]" />
                Lyrics
              </h3>
              <div className="text-[#b3b3b3] text-sm whitespace-pre-line leading-relaxed">
                {track.lyrics}
              </div>
            </div>
          )}

          {/* AI Analyzed Lyrics */}
          {track.analyzedLyrics && (
            <div className="bg-[#1e1e1e] rounded-xl p-5 mt-4">
              <h3 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
                <MessageCircle size={16} className="text-[#7a7a7a]" />
                AI Analyzed Lyrics
              </h3>
              <p className="text-[#b3b3b3] text-sm whitespace-pre-line">{track.analyzedLyrics}</p>
            </div>
          )}
        </div>

        {/* Right: Comments */}
        <div>
          <div className="bg-[#1e1e1e] rounded-xl p-5">
            <h3 className="text-white font-semibold mb-4 text-sm">
              {track.commentCount || 0} Comments
            </h3>

            {/* Sort dropdown */}
            <div className="mb-4">
              <select className="bg-[#1e1e1e] text-[#b3b3b3] text-xs border border-[#2a2a2a] rounded-lg px-2 py-1 outline-none">
                <option>Newest</option>
                <option>Top</option>
              </select>
            </div>

            {isAuthenticated ? (
              <div className="flex gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs text-white font-bold">U</span>
                </div>
                <div className="flex-1 flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmitComment()}
                    placeholder="Write a comment..."
                    className="suno-input text-sm flex-1"
                  />
                  <button
                    onClick={handleSubmitComment}
                    disabled={!commentText.trim()}
                    className="px-3 py-2 rounded-lg bg-white text-black hover:bg-[#e0e0e0] transition-colors disabled:opacity-30"
                  >
                    <Send size={14} />
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-[#7a7a7a] text-sm mb-6">
                <a href="/login" className="text-[#b3b3b3] underline hover:text-white">Log in</a>{" "}
                to leave a comment
              </p>
            )}

            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
              {comments && comments.length > 0 ? (
                comments.map((c) => (
                  <div key={c.id} className="flex gap-3 pb-4 border-b border-[#2a2a2a]">
                    <div className="w-8 h-8 rounded-full bg-[#2a2a2a] flex items-center justify-center flex-shrink-0">
                      <span className="text-xs text-[#b3b3b3] font-bold">{(c.userName || "U").charAt(0)}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white text-sm font-medium">{c.userName}</span>
                        <span className="text-[#5a5a5a] text-[11px]">{formatDate(c.createdAt)}</span>
                      </div>
                      <p className="text-[#b3b3b3] text-[13px] leading-relaxed">{c.content}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-[#5a5a5a] text-center py-10 text-sm">No comments yet. Be the first!</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
