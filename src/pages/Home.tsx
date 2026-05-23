import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import {
  Eye,
  Heart,
} from "lucide-react";

const features = [
  {
    title: "10 free songs, daily",
    desc: "Turn any moment into customized music instantly. Free forever, no subscription needed.",
    img: "/covers/neon-dreams.jpg",
  },
  {
    title: "Free AI music generator",
    desc: "Access the market-leading AI song generator to explore millions of songs.",
    img: "/covers/cosmic-deja-vu.jpg",
  },
  {
    title: "Granular creation controls",
    desc: "Steer your style with Voices, Inspo, exclusions, and vocal gender controls.",
    img: "/covers/digital-heartbreak.jpg",
  },
  {
    title: "Commercial rights to your songs",
    desc: "Songs you create as a paid subscriber are yours to keep and use commercially.",
    img: "/covers/the-questions.jpg",
  },
  {
    title: "Your complete creative workspace",
    desc: "A first-of-its-kind web-based generative audio workstation combining AI with DAW functionality.",
    img: "/covers/hometown-memories.jpg",
  },
  {
    title: "Extract stems. Drop into your DAW",
    desc: "Export up to 12 time-aligned WAV stems and use them seamlessly in Ableton, Logic, or any DAW.",
    img: "/covers/deep-blue-ocean.jpg",
  },
];

const pressLogos = ["billboard", "COMPLEX", "Forbes", "RollingStone", "Variety", "WIRED"];

export default function Home() {
  const navigate = useNavigate();
  const [typedText, setTypedText] = useState("");
  const fullText = "Make a house song about...";
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const { data: tracks } = trpc.track.list.useQuery({ limit: 50 });

  useEffect(() => {
    let idx = 0;
    const interval = setInterval(() => {
      if (idx <= fullText.length) {
        setTypedText(fullText.slice(0, idx));
        idx++;
      } else {
        clearInterval(interval);
      }
    }, 80);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#121212]">
      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center pt-24 pb-16 px-6 text-center">
        <h1 className="text-[80px] font-extrabold text-white tracking-tight leading-none mb-3 select-none">
          CHOCHORI
        </h1>

        <p className="text-lg text-[#a78bfa] mb-2 h-7 font-light tracking-wide">
          {typedText}
          <span className="animate-pulse">|</span>
        </p>

        <p className="text-[#7a7a7a] text-sm max-w-md mb-8">
          Start with a simple prompt or dive into our pro editing tools,
          your next track is just a step away.
        </p>

        {/* Input bar */}
        <div className="w-full max-w-xl bg-[#1e1e1e] border border-[#2a2a2a] rounded-xl p-2 flex items-center gap-3 mb-4 hover:border-[#3a3a3a] transition-colors">
          <button
            onClick={() => navigate("/create")}
            className="w-10 h-10 flex-shrink-0 flex items-center justify-center text-[#7a7a7a] hover:text-white transition-colors"
          >
            <span className="text-xl">+</span>
          </button>
          <input
            type="text"
            placeholder="Describe the music you want to create..."
            className="flex-1 bg-transparent text-white placeholder-[#5a5a5a] outline-none text-sm"
            onFocus={() => navigate("/create")}
          />
          <button
            onClick={() => navigate("/create")}
            className="btn-primary text-sm py-2.5 px-5"
          >
            Create
          </button>
        </div>

        {/* Press logos */}
        <div className="flex items-center gap-8 mt-8 mb-20">
          {pressLogos.map((name) => (
            <span key={name} className="text-[#4a4a4a] text-xs font-medium tracking-wide select-none">
              {name}
            </span>
          ))}
        </div>
      </section>

      {/* Featured carousel */}
      {tracks && tracks.length > 0 && (
        <section className="px-6 pb-16">
          <div className="flex gap-5 overflow-x-auto hide-scrollbar pb-4">
            {tracks.slice(0, 10).map((track) => (
              <div key={track.id} className="w-[240px] flex-shrink-0">
                <div className="track-cover-hover aspect-[4/3] mb-3 rounded-lg overflow-hidden">
                  {track.coverImage ? (
                    <img src={track.coverImage} alt={track.title} className="w-full h-full object-cover rounded-lg" />
                  ) : (
                    <div className="w-full h-full rounded-lg" style={{ backgroundColor: track.coverColor || "#333" }} />
                  )}
                  <div className="absolute bottom-0 left-0 right-0 p-3 flex items-center gap-3 z-10">
                    <span className="flex items-center gap-1 text-white text-[11px] font-medium drop-shadow-lg">
                      <Eye size={12} /> {(track.playCount || 0) >= 1000 ? `${((track.playCount || 0) / 1000).toFixed(0)}K` : track.playCount}
                    </span>
                    <span className="flex items-center gap-1 text-white text-[11px] font-medium drop-shadow-lg">
                      <Heart size={12} /> {(track.likeCount || 0) >= 1000 ? `${((track.likeCount || 0) / 1000).toFixed(0)}K` : track.likeCount}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mind blowing song quality */}
      <section className="px-6 py-20 max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-3">Mind blowing song quality</h2>
        <p className="text-[#7a7a7a] text-sm text-center max-w-lg mx-auto mb-14">
          Whether you have a melody in your head, lyrics you've written, or just
          a feeling you want to hear — Chochori makes high-quality music creation accessible to all.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {features.map((f) => (
            <div key={f.title} className="bg-[#1e1e1e] rounded-xl overflow-hidden group hover:bg-[#252525] transition-colors">
              <div className="aspect-[16/9] overflow-hidden">
                <img src={f.img} alt={f.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-5">
                <h3 className="text-white font-semibold text-[15px] mb-2">{f.title}</h3>
                <p className="text-[#7a7a7a] text-[13px] leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="px-6 py-20 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-2">Start making music for free</h2>
        <p className="text-[#7a7a7a] text-sm text-center mb-8">
          Select the plan that best fits your needs
        </p>

        {/* Monthly/Yearly toggle */}
        <div className="flex items-center justify-center gap-1 bg-[#1e1e1e] rounded-full p-1 w-fit mx-auto mb-10">
          <button
            onClick={() => setBilling("monthly")}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${billing === "monthly" ? "bg-[#2a2a2a] text-white" : "text-[#7a7a7a] hover:text-white"}`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling("yearly")}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${billing === "yearly" ? "bg-[#2a2a2a] text-white" : "text-[#7a7a7a] hover:text-white"}`}
          >
            Yearly
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Free Plan */}
          <div className="bg-[#1e1e1e] rounded-xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-white font-semibold text-lg mb-1">Free Plan</h3>
              <div className="flex items-baseline gap-1 mb-5">
                <span className="text-3xl font-bold text-white">$0</span>
                <span className="text-[#7a7a7a] text-sm">/month</span>
              </div>
              <ul className="space-y-2.5 mb-6">
                {["50 credits a month", "No commercial use", "Standard features only"].map((f) => (
                  <li key={f} className="text-[#b3b3b3] text-[13px] flex items-start gap-2">
                    <span className="text-indigo-400 mt-0.5 flex-shrink-0 text-xs">&#10003;</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="text-center text-[#5a5a5a] text-xs pt-4 select-none">
              Default Plan Active
            </div>
          </div>

          {/* Pro Plan */}
          <div className="bg-[#1e1e1e] rounded-xl p-6 border border-indigo-500/30 relative flex flex-col justify-between">
            <span className="absolute -top-3 left-6 bg-indigo-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Most Popular
            </span>
            <div>
              <h3 className="text-white font-semibold text-lg mb-1">Pro Plan</h3>
              <div className="flex items-baseline gap-1 mb-5">
                <span className="text-3xl font-bold text-white">
                  ${billing === "monthly" ? "14.99" : "14.24"}
                </span>
                <span className="text-[#7a7a7a] text-sm">/month</span>
              </div>
              <ul className="space-y-2.5 mb-6">
                {["1,200 credits monthly", "Commercial use rights", "Standard + Pro features", "Priority queue"].map((f) => (
                  <li key={f} className="text-[#b3b3b3] text-[13px] flex items-start gap-2">
                    <span className="text-indigo-400 mt-0.5 flex-shrink-0 text-xs">&#10003;</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <a href="/upgrade" className="btn-primary w-full justify-center text-sm py-2.5 inline-flex">
              Subscribe
            </a>
          </div>

          {/* Premier Plan */}
          <div className="bg-[#1e1e1e] rounded-xl p-6 border border-purple-500/30 relative flex flex-col justify-between">
            <span className="absolute -top-3 left-6 bg-purple-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Best Value
            </span>
            <div>
              <h3 className="text-white font-semibold text-lg mb-1">Premier Plan</h3>
              <div className="flex items-baseline gap-1 mb-5">
                <span className="text-3xl font-bold text-white">
                  ${billing === "monthly" ? "49.99" : "44.99"}
                </span>
                <span className="text-[#7a7a7a] text-sm">/month</span>
              </div>
              <ul className="space-y-2.5 mb-6">
                {["Access to Chochori Studio", "4,000 credits monthly", "Commercial use rights", "All features unlocked", "Priority queue, 10 songs at once", "Record with your own voice"].map((f) => (
                  <li key={f} className="text-[#b3b3b3] text-[13px] flex items-start gap-2">
                    <span className="text-indigo-400 mt-0.5 flex-shrink-0 text-xs">&#10003;</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <a href="/upgrade" className="btn-secondary w-full justify-center text-sm py-2.5 inline-flex">
              Subscribe
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#2a2a2a] px-6 py-8 text-center">
        <p className="text-[#4a4a4a] text-xs">
          Chochori — AI Music Generator. Made with love for music creators.
        </p>
      </footer>
    </div>
  );
}
