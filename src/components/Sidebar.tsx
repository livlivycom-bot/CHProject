import { Link, useLocation } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import {
  Home,
  Compass,
  PlusCircle,
  Music,
  Settings,
  LogIn,
  LogOut,
  User,
  FileText,
} from "lucide-react";

const mainNav = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/explore", icon: Compass, label: "Explore" },
  { path: "/create", icon: PlusCircle, label: "Create" },
  { path: "/library", icon: Music, label: "Library" },
];

const footerNav = [
  { path: "/terms", icon: FileText, label: "Terms & Policies" },
];

export default function Sidebar() {
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="px-4 pt-4 pb-2">
        <Link to="/" className="block">
          <span className="text-white font-bold text-xl tracking-tight select-none">
            CHOCHORI
          </span>
        </Link>
      </div>

      {/* Main navigation */}
      <nav className="flex-1 px-2 pt-2">
        {mainNav.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-item ${isActive(item.path) ? "active" : ""}`}
            >
              <Icon size={20} strokeWidth={isActive(item.path) ? 2.5 : 2} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {/* Create button */}
        <div className="mt-4 px-4">
          <Link
            to="/create"
            className="btn-secondary w-full justify-center text-sm py-2.5"
          >
            + Create
          </Link>
        </div>
      </nav>

      {/* Footer navigation */}
      <div className="px-2 pb-3">
        {footerNav.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-item ${isActive(item.path) ? "active" : ""}`}
            >
              <Icon size={18} strokeWidth={1.5} />
              <span className="text-[13px]">{item.label}</span>
            </Link>
          );
        })}

        {/* Divider */}
        <div className="mx-4 my-2 h-px bg-[#2a2a2a]" />

        {/* Auth section */}
        {isAuthenticated ? (
          <>
            <Link
              to="/settings"
              className={`sidebar-item ${isActive("/settings") ? "active" : ""}`}
            >
              <Settings size={18} strokeWidth={1.5} />
              <span className="text-[13px]">Settings</span>
            </Link>
            <div className="sidebar-item cursor-default hover:bg-transparent hover:text-inherit">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  className="w-5 h-5 rounded-full object-cover"
                />
              ) : (
                <User size={18} strokeWidth={1.5} />
              )}
              <span className="text-[13px] truncate">{user?.name || "Profile"}</span>
              <Link
                to="/upgrade"
                className="ml-auto text-[11px] bg-white/10 hover:bg-indigo-650 hover:bg-indigo-600 text-white/90 hover:text-white px-2 py-0.5 rounded-full font-semibold transition-colors cursor-pointer"
              >
                {user?.credits ?? 0} credits
              </Link>
            </div>
            <button onClick={logout} className="sidebar-item w-full text-left">
              <LogOut size={18} strokeWidth={1.5} />
              <span className="text-[13px]">Logout</span>
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className={`sidebar-item ${isActive("/login") ? "active" : ""}`}
          >
            <LogIn size={18} strokeWidth={1.5} />
            <span className="text-[13px]">Log in</span>
          </Link>
        )}
      </div>
    </aside>
  );
}
