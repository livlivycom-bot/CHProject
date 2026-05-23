import { useRef, useEffect } from "react";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Heart, MessageCircle, Share2, MoreHorizontal } from "lucide-react";

export default function PlayerBar() {
  const { currentTrack, isPlaying, progress, duration, volume, togglePlay, setProgress, setDuration, setVolume, stop } = useAudioPlayer();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (currentTrack?.audioUrl && audioRef.current) {
      audioRef.current.src = currentTrack.audioUrl;
      if (isPlaying) audioRef.current.play().catch(() => {});
    }
  }, [currentTrack?.audioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.play().catch(() => {});
      else audioRef.current.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const handleTimeUpdate = () => {
    if (audioRef.current) setProgress(audioRef.current.currentTime);
  };
  const handleLoadedMetadata = () => {
    if (audioRef.current) setDuration(audioRef.current.duration || 180);
  };
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = parseFloat(e.target.value);
    if (audioRef.current) { audioRef.current.currentTime = t; setProgress(t); }
  };
  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => setVolume(parseFloat(e.target.value));
  const fmt = (t: number) => {
    if (!t || isNaN(t)) return "0:00";
    const m = Math.floor(t / 60), s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };
  const pct = duration ? (progress / duration) * 100 : 0;

  if (!currentTrack) return null;

  return (
    <div className="player-bar fixed bottom-0 left-[200px] right-0 h-16 flex items-center px-5 gap-4 z-50">
      <audio ref={audioRef} onTimeUpdate={handleTimeUpdate} onLoadedMetadata={handleLoadedMetadata} onEnded={() => stop()} loop />

      {/* Left: Track info */}
      <div className="flex items-center gap-3 w-48 flex-shrink-0">
        <div className="w-10 h-10 rounded-lg flex-shrink-0 overflow-hidden" style={{ backgroundColor: currentTrack.coverColor }}>
          {currentTrack.coverImage ? (
            <img src={currentTrack.coverImage} alt="" className="w-full h-full object-cover" />
          ) : null}
        </div>
        <div className="min-w-0">
          <p className="text-white text-sm font-medium truncate">{currentTrack.title}</p>
          <p className="text-[#7a7a7a] text-xs truncate">{currentTrack.artist}</p>
        </div>
      </div>

      {/* Center: Controls */}
      <div className="flex-1 flex flex-col items-center gap-1 max-w-md mx-auto">
        <div className="flex items-center gap-4">
          <button className="text-[#7a7a7a] hover:text-white transition-colors"><SkipBack size={18} /></button>
          <button
            onClick={togglePlay}
            className="w-9 h-9 rounded-full bg-white flex items-center justify-center hover:scale-105 transition-transform"
          >
            {isPlaying ? <Pause size={16} className="text-black" /> : <Play size={16} className="text-black ml-0.5" />}
          </button>
          <button className="text-[#7a7a7a] hover:text-white transition-colors"><SkipForward size={18} /></button>
        </div>
        <div className="flex items-center gap-2 w-full">
          <span className="text-[#7a7a7a] text-[10px] w-8 text-right tabular-nums">{fmt(progress)}</span>
          <div className="flex-1 relative h-1 bg-[#2a2a2a] rounded-full group">
            <div className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${pct}%` }} />
            <input type="range" min={0} max={duration || 180} step={0.1} value={progress} onChange={handleSeek}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
            <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white opacity-0 group-hover:opacity-100 transition-opacity shadow"
              style={{ left: `calc(${pct}% - 6px)` }} />
          </div>
          <span className="text-[#7a7a7a] text-[10px] w-8 tabular-nums">{fmt(duration)}</span>
        </div>
      </div>

      {/* Right: Volume + actions */}
      <div className="flex items-center gap-3 w-56 flex-shrink-0 justify-end">
        <button className="text-[#7a7a7a] hover:text-white transition-colors"><Heart size={16} /></button>
        <button className="text-[#7a7a7a] hover:text-white transition-colors"><MessageCircle size={16} /></button>
        <button className="text-[#7a7a7a] hover:text-white transition-colors"><Share2 size={16} /></button>
        <button onClick={() => setVolume(volume === 0 ? 0.7 : 0)} className="text-[#7a7a7a] hover:text-white transition-colors">
          {volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <div className="relative w-20 h-1 bg-[#2a2a2a] rounded-full group">
          <div className="absolute inset-y-0 left-0 rounded-full bg-[#7a7a7a] group-hover:bg-white transition-colors" style={{ width: `${volume * 100}%` }} />
          <input type="range" min={0} max={1} step={0.01} value={volume} onChange={handleVolume}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
        </div>
        <button className="text-[#7a7a7a] hover:text-white transition-colors"><MoreHorizontal size={16} /></button>
      </div>
    </div>
  );
}
