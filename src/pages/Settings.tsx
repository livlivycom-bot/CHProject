import { useAuth } from "@/hooks/useAuth";
import { User } from "lucide-react";

export default function SettingsPage() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center">
      <div className="text-center">
        <User size={48} className="text-[#2a2a2a] mx-auto mb-4" />
        <p className="text-[#7a7a7a]">Please log in to access settings.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#121212] px-6 py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-1">Settings</h1>
        <p className="text-[#7a7a7a] text-sm mb-8">Manage your account settings</p>

        <div className="bg-[#1e1e1e] rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">Account Information</h2>
          <div className="space-y-3">
            {[
              { label: "Name", value: user?.name || "User" },
              { label: "Email", value: user?.email || "No email" },
              { label: "Auth Method", value: user?.type === "local" ? "Email & Password" : "Google Account" }
            ].map((item, i, arr) => (
              <div key={item.label}>
                <div className="flex justify-between items-center py-2">
                  <span className="text-[#7a7a7a] text-sm">{item.label}</span>
                  <span className={`text-sm ${item.label === "Auth Method" ? "text-indigo-300 capitalize" : "text-white"}`}>
                    {item.value}
                  </span>
                </div>
                {i < arr.length - 1 && <div className="h-px bg-[#2a2a2a]" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
