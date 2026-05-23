import { useState, useEffect } from "react";
import { trpc } from "@/providers/trpc";
import TrackCard from "@/components/TrackCard";
import { Search, ChevronRight, Sparkles, TrendingUp, Award } from "lucide-react";

export default function Explore() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: tracks, isLoading } = trpc.track.list.useQuery({ limit: 50 });
  const seedMutation = trpc.track.seed.useMutation();

  useEffect(() => {
    if (tracks && tracks.length === 0) seedMutation.mutate();
  }, [tracks]);

  const filtered = tracks?.filter(
    (t) =>
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const staffPicks = filtered?.slice(0, 8) || [];
  const trending = filtered?.slice(8, 16) || [];
  const bestOf = filtered?.slice(16, 24) || [];

  const SectionHeader = ({
    title,
    icon: Icon,
  }: {
    title: string;
    icon: typeof Sparkles;
  }) => (
    <div className="flex items-center justify-between mb-5">
      <h2 className="section-title flex items-center gap-2">
        <Icon size={18} className="text-[#7a7a7a]" />
        {title}
      </h2>
      <button className="flex items-center gap-0.5 text-[#7a7a7a] hover:text-white text-xs font-medium transition-colors">
        See all <ChevronRight size={14} />
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#121212] px-6 py-8">
      {/* Search */}
      <div className="flex items-center gap-4 mb-10">
        <div className="flex-1 bg-[#1e1e1e] border border-[#2a2a2a] rounded-xl flex items-center gap-3 px-4 py-3 hover:border-[#3a3a3a] transition-colors">
          <Search size={18} className="text-[#5a5a5a]" />
          <input
            type="text"
            placeholder="Search for songs, playlists, creators, or genres"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-white placeholder-[#5a5a5a] outline-none text-sm"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-[#5a5a5a] animate-pulse text-sm">Loading tracks...</div>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Staff Picks */}
          {staffPicks.length > 0 && (
            <section>
              <SectionHeader title="Staff Picks" icon={Sparkles} />
              <div className="flex gap-5 overflow-x-auto hide-scrollbar pb-2">
                {staffPicks.map((t) => (
                  <TrackCard key={t.id} {...t} coverColor={t.coverColor || "#333"} coverImage={t.coverImage} audioUrl={t.audioUrl} />
                ))}
              </div>
            </section>
          )}

          {/* Trending */}
          {trending.length > 0 && (
            <section>
              <SectionHeader title="Trending: Text to Song" icon={TrendingUp} />
              <div className="flex gap-5 overflow-x-auto hide-scrollbar pb-2">
                {trending.map((t) => (
                  <TrackCard key={t.id} {...t} coverColor={t.coverColor || "#333"} coverImage={t.coverImage} audioUrl={t.audioUrl} />
                ))}
              </div>
            </section>
          )}

          {/* Best Of */}
          {bestOf.length > 0 && (
            <section>
              <SectionHeader title="Best Of" icon={Award} />
              <div className="flex gap-5 overflow-x-auto hide-scrollbar pb-2">
                {bestOf.map((t) => (
                  <TrackCard key={t.id} {...t} coverColor={t.coverColor || "#333"} coverImage={t.coverImage} audioUrl={t.audioUrl} />
                ))}
              </div>
            </section>
          )}

          {/* All */}
          {filtered && filtered.length > 0 && (
            <section>
              <h2 className="section-title mb-5">All Tracks</h2>
              <div className="flex gap-5 overflow-x-auto hide-scrollbar pb-2">
                {filtered.map((t) => (
                  <TrackCard key={t.id} {...t} coverColor={t.coverColor || "#333"} coverImage={t.coverImage} audioUrl={t.audioUrl} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
