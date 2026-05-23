import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Music, Mail, Lock, User, AlertCircle, LogIn, UserPlus } from "lucide-react";

// Google sign-in uses Google Identity Services Popup flow.

// ── Google icon SVG ───────────────────────────────────────────────────────────
function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" fill="none">
      <path d="M47.532 24.552c0-1.636-.132-3.2-.378-4.704H24.48v8.904h13.008c-.564 2.988-2.244 5.52-4.788 7.224v6h7.74c4.536-4.188 7.092-10.356 7.092-17.424z" fill="#4285F4"/>
      <path d="M24.48 48c6.48 0 11.916-2.148 15.888-5.82l-7.74-6c-2.148 1.44-4.896 2.292-8.148 2.292-6.264 0-11.568-4.236-13.464-9.924H3.024v6.192C6.984 42.972 15.168 48 24.48 48z" fill="#34A853"/>
      <path d="M11.016 28.548A14.4 14.4 0 0 1 10.2 24c0-1.584.276-3.12.816-4.548v-6.192H3.024A23.94 23.94 0 0 0 .48 24c0 3.876.924 7.548 2.544 10.74l7.992-6.192z" fill="#FBBC05"/>
      <path d="M24.48 9.528c3.528 0 6.696 1.212 9.192 3.588l6.876-6.876C36.384 2.388 30.96 0 24.48 0 15.168 0 6.984 5.028 3.024 13.26l7.992 6.192c1.896-5.688 7.2-9.924 13.464-9.924z" fill="#EA4335"/>
    </svg>
  );
}

// ── Auth tabs: "login" | "register" ─────────────────────────────────────────
type AuthMode = "login" | "register";

export default function LoginPage() {
  const [mode, setMode] = useState<AuthMode>("login");

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Register state
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regError, setRegError] = useState("");

  const loginMutation = trpc.localAuth.login.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("local_auth_token", data.token);
      window.location.href = "/";
    },
    onError: (err) => setLoginError(err.message || "Invalid email or password"),
  });

  const registerMutation = trpc.localAuth.register.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("local_auth_token", data.token);
      window.location.href = "/";
    },
    onError: (err) => setRegError(err.message || "Registration failed"),
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!loginEmail.trim() || !loginPassword.trim()) return;
    loginMutation.mutate({ email: loginEmail.trim(), password: loginPassword });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");
    if (regPassword !== regConfirmPassword) { setRegError("Passwords do not match"); return; }
    if (regPassword.length < 6) { setRegError("Password must be at least 6 characters"); return; }
    registerMutation.mutate({
      username: regUsername.trim(),
      email: regEmail.trim(),
      password: regPassword,
      displayName: regUsername.trim(),
    });
  };

  const handleGoogleSignIn = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setLoginError("Google sign-in is not configured. Add VITE_GOOGLE_CLIENT_ID to your .env file.");
      return;
    }

    try {
      const google = (window as any).google;
      if (!google) {
        setLoginError("Google Identity Services script not loaded. Please refresh the page.");
        return;
      }

      const client = google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: "openid email profile",
        callback: async (response: any) => {
          if (response.error) {
            setLoginError(`Google sign-in error: ${response.error}`);
            return;
          }
          if (response.access_token) {
            try {
              const res = await fetch("/api/oauth/google/token-login", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ accessToken: response.access_token }),
              });
              if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                setLoginError(data.error || "Failed to log in with Google account.");
                return;
              }
              // Success! Clear any local auth token first so that oauth cookie takes precedence
              localStorage.removeItem("local_auth_token");
              window.location.href = "/";
            } catch (err) {
              setLoginError("Failed to connect to login server.");
            }
          }
        },
      });
      client.requestAccessToken();
    } catch (err: any) {
      setLoginError(err.message || "An unexpected error occurred during Google sign-in.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[50%] -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-purple-600/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[20%] w-[400px] h-[400px] rounded-full bg-indigo-600/8 blur-[100px]" />
      </div>

      <div className="w-full max-w-[400px] relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-white/10">
            <Music size={26} className="text-black" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            {mode === "login" ? "Welcome back" : "Create account"}
          </h1>
          <p className="text-[#6b6b6b] text-sm mt-1">
            {mode === "login" ? "Sign in to Chochori" : "Start creating music today"}
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#161616] border border-[#222] rounded-2xl p-6 shadow-2xl">

          {/* Option 1 — Google */}
          <button
            id="google-signin-btn"
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl bg-white text-[#1a1a1a] font-semibold text-sm hover:bg-[#f0f0f0] active:scale-[0.98] transition-all duration-150 shadow-sm mb-4"
          >
            <GoogleIcon />
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-[#242424]" />
            <span className="text-[#444] text-xs font-medium">or</span>
            <div className="flex-1 h-px bg-[#242424]" />
          </div>

          {/* Option 2 — Email/Password with Login/Register tabs */}
          <div className="flex bg-[#1e1e1e] rounded-xl p-1 mb-5 border border-[#252525]">
            <button
              id="tab-login"
              onClick={() => { setMode("login"); setLoginError(""); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                mode === "login"
                  ? "bg-[#2e2e2e] text-white shadow-sm"
                  : "text-[#555] hover:text-[#888]"
              }`}
            >
              <LogIn size={14} />
              Sign In
            </button>
            <button
              id="tab-register"
              onClick={() => { setMode("register"); setRegError(""); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                mode === "register"
                  ? "bg-[#2e2e2e] text-white shadow-sm"
                  : "text-[#555] hover:text-[#888]"
              }`}
            >
              <UserPlus size={14} />
              Register
            </button>
          </div>

          {/* Login Form */}
          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-3">
              {loginError && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                  <AlertCircle size={14} /> {loginError}
                </div>
              )}
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#444]" />
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Email address"
                  className="suno-input pl-10 text-sm py-3"
                  required
                />
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#444]" />
                <input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Password"
                  className="suno-input pl-10 text-sm py-3"
                  required
                />
              </div>
              <button
                id="login-submit"
                type="submit"
                disabled={loginMutation.isPending}
                className="w-full btn-primary justify-center disabled:opacity-50 py-3 mt-1"
              >
                {loginMutation.isPending
                  ? <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  : <LogIn size={16} />
                }
                Sign In
              </button>
            </form>
          )}

          {/* Register Form */}
          {mode === "register" && (
            <form onSubmit={handleRegister} className="space-y-3">
              {regError && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                  <AlertCircle size={14} /> {regError}
                </div>
              )}
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#444]" />
                <input
                  id="reg-username"
                  type="text"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="Username"
                  className="suno-input pl-10 text-sm py-3"
                  required
                  minLength={3}
                  maxLength={30}
                />
              </div>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#444]" />
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Email address"
                  className="suno-input pl-10 text-sm py-3"
                  required
                />
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#444]" />
                <input
                  id="reg-password"
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Password (min 6 chars)"
                  className="suno-input pl-10 text-sm py-3"
                  required
                  minLength={6}
                />
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#444]" />
                <input
                  id="reg-confirm-password"
                  type="password"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="suno-input pl-10 text-sm py-3"
                  required
                />
              </div>
              <button
                id="register-submit"
                type="submit"
                disabled={registerMutation.isPending}
                className="w-full btn-primary justify-center disabled:opacity-50 py-3 mt-1"
              >
                {registerMutation.isPending
                  ? <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  : <UserPlus size={16} />
                }
                Create Account
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-[#3a3a3a] text-xs mt-6">
          By continuing, you agree to Chochori's Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
