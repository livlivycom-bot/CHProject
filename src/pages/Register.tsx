import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { Music, Mail, Lock, User, UserPlus, AlertCircle } from "lucide-react";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const registerMutation = trpc.localAuth.register.useMutation({
    onSuccess: (data) => { localStorage.setItem("local_auth_token", data.token); window.location.href = "/"; },
    onError: (err) => setError(err.message || "Registration failed"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setError("");
    if (password !== confirmPassword) { setError("Passwords do not match"); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    registerMutation.mutate({ username: username.trim(), email: email.trim(), password, displayName: username.trim() });
  };

  return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-xl bg-white flex items-center justify-center mx-auto mb-4">
            <Music size={28} className="text-black" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Create account</h1>
          <p className="text-[#7a7a7a] text-sm mt-1">Start creating music with Chochori</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              <AlertCircle size={16} /> {error}
            </div>
          )}
          <div>
            <label className="block text-[#7a7a7a] text-xs font-medium mb-1.5 ml-1">Username</label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5a5a5a]" />
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username" className="suno-input pl-10" required minLength={3} maxLength={30} />
            </div>
          </div>
          <div>
            <label className="block text-[#7a7a7a] text-xs font-medium mb-1.5 ml-1">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5a5a5a]" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com" className="suno-input pl-10" required />
            </div>
          </div>
          <div>
            <label className="block text-[#7a7a7a] text-xs font-medium mb-1.5 ml-1">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5a5a5a]" />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters" className="suno-input pl-10" required minLength={6} />
            </div>
          </div>
          <div>
            <label className="block text-[#7a7a7a] text-xs font-medium mb-1.5 ml-1">Confirm Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5a5a5a]" />
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password" className="suno-input pl-10" required />
            </div>
          </div>
          <button type="submit" disabled={registerMutation.isPending}
            className="w-full btn-primary justify-center disabled:opacity-50">
            {registerMutation.isPending ? <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" /> : <UserPlus size={18} />}
            Create Account
          </button>
        </form>

        <p className="text-center text-[#7a7a7a] text-sm mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-white hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
