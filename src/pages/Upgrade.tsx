import { useState } from "react";
import { ArrowRight } from "lucide-react";

export default function Upgrade() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  // Calculate pricing with discounts
  const proMonthly = 14.99;
  const proYearly = Math.round(proMonthly * 0.95 * 100) / 100; // 5% discount: 14.24

  const premierMonthly = 49.99;
  const premierYearly = Math.round(premierMonthly * 0.90 * 100) / 100; // 10% discount: 44.99

  return (
    <div className="min-h-screen bg-[#121212] px-6 py-12 flex flex-col items-center justify-center">
      <div className="max-w-5xl w-full mx-auto">
        <div className="text-center mb-12">
          <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-3 inline-block">
            Pricing Plans
          </span>
          <h1 className="text-4xl font-extrabold text-white mb-3 tracking-tight">
            Start Making Music Today
          </h1>
          <p className="text-[#7a7a7a] text-sm max-w-md mx-auto">
            Choose the plan that's right for you. Upgrade or cancel at any time.
          </p>
        </div>

        {/* Monthly/Yearly toggle */}
        <div className="flex items-center justify-center gap-1 bg-[#1e1e1e] rounded-full p-1 w-fit mx-auto mb-12 border border-white/5">
          <button
            onClick={() => setBilling("monthly")}
            className={`px-6 py-2 rounded-full text-xs font-semibold transition-all ${
              billing === "monthly"
                ? "bg-white text-black shadow-lg font-bold"
                : "text-[#7a7a7a] hover:text-white"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling("yearly")}
            className={`px-6 py-2 rounded-full text-xs font-semibold transition-all relative ${
              billing === "yearly"
                ? "bg-white text-black shadow-lg font-bold"
                : "text-[#7a7a7a] hover:text-white"
            }`}
          >
            Yearly
            <span className="absolute -top-3 -right-3 bg-indigo-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider scale-90">
              Save
            </span>
          </button>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* Free Plan */}
          <div className="bg-[#1e1e1e]/60 border border-white/5 rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 hover:border-white/10 hover:bg-[#1e1e1e]/80">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white/60 font-semibold text-sm uppercase tracking-wider">Free Plan</h3>
              </div>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-black text-white">$0</span>
                <span className="text-[#7a7a7a] text-xs font-medium">/month</span>
              </div>
              <p className="text-white/70 text-xs mb-6 select-none leading-relaxed">
                Perfect for trying out our platform and testing the generation features.
              </p>
              <div className="h-px bg-white/5 my-6" />
              <ul className="space-y-4 mb-8">
                {[
                  "50 credits a month",
                  "Generates 2 songs per run",
                  "No commercial use rights",
                  "Standard queue priority",
                ].map((f) => (
                  <li key={f} className="text-[#a3a3a3] text-xs flex items-start gap-2.5">
                    <span className="text-indigo-400 mt-0.5 flex-shrink-0 text-sm">&#10003;</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-4 text-center text-[#5a5a5a] text-xs select-none">
              Default Plan Active
            </div>
          </div>

          {/* Pro Plan */}
          <div className="bg-[#1e1e1e]/80 border-2 border-indigo-500 rounded-2xl p-6 flex flex-col justify-between relative transition-all duration-300 hover:bg-[#222222]">
            <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-[10px] font-black px-4 py-1 rounded-full uppercase tracking-widest shadow-md">
              Most Popular
            </span>
            <div>
              <div className="flex items-center justify-between mb-4 mt-2">
                <h3 className="text-indigo-400 font-bold text-sm uppercase tracking-wider">Pro Plan</h3>
              </div>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-black text-white">
                  ${billing === "monthly" ? proMonthly : proYearly}
                </span>
                <span className="text-[#7a7a7a] text-xs font-medium">/month</span>
              </div>
              <p className="text-white/70 text-xs mb-6 select-none leading-relaxed">
                For creators looking to publish commercial work with high generation speed.
              </p>
              <div className="h-px bg-white/5 my-6" />
              <ul className="space-y-4 mb-8">
                {[
                  "1,200 credits monthly",
                  "Generates 2 songs per run with cover art",
                  "Commercial use rights for all generations",
                  "Priority queue access",
                  "Access to advanced settings section",
                ].map((f) => (
                  <li key={f} className="text-[#a3a3a3] text-xs flex items-start gap-2.5">
                    <span className="text-indigo-400 mt-0.5 flex-shrink-0 text-sm">&#10003;</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button className="btn-primary w-full justify-center text-xs py-3 font-bold rounded-xl flex items-center gap-1.5 shadow-lg shadow-indigo-500/20 hover:scale-[1.02] transition-transform">
              Upgrade to Pro <ArrowRight size={14} />
            </button>
          </div>

          {/* Premier Plan */}
          <div className="bg-[#1e1e1e]/60 border border-white/5 rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 hover:border-white/10 hover:bg-[#1e1e1e]/80">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-purple-400 font-bold text-sm uppercase tracking-wider">Premier Plan</h3>
              </div>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-black text-white">
                  ${billing === "monthly" ? premierMonthly : premierYearly}
                </span>
                <span className="text-[#7a7a7a] text-xs font-medium">/month</span>
              </div>
              <p className="text-white/70 text-xs mb-6 select-none leading-relaxed">
                For power users, artists, and studios requiring maximum volume and speed.
              </p>
              <div className="h-px bg-white/5 my-6" />
              <ul className="space-y-4 mb-8">
                {[
                  "4,000 credits monthly",
                  "Generates 2 songs per run with cover art",
                  "Commercial use rights for all generations",
                  "Maximum priority queue access",
                  "Unlock premium features and voice models",
                  "Priority developer support",
                ].map((f) => (
                  <li key={f} className="text-[#a3a3a3] text-xs flex items-start gap-2.5">
                    <span className="text-indigo-400 mt-0.5 flex-shrink-0 text-sm">&#10003;</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button className="w-full justify-center text-xs py-3 font-semibold rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/5 hover:border-white/10 flex items-center gap-1.5 transition-all hover:scale-[1.02]">
              Subscribe Premier <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
